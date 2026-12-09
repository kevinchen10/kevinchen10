// "Sectors and Arcs": the opening quote, then the beats, written for someone meeting the topic for the first time: every
// figure is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (pizza) resets it, and every new picture starts from a cleared stage, so replaying the
// beats up to any step rebuilds the same picture. The explores keep what the learner did in ctx.store.
// Colors (figures.js): the pizza, the shed, the dog, points and π white; a radius r and the rope gold; a central angle and an
// arc's measure m lavender; the crust, the circumference c and an arc's length ℓ pink; an area α and a sector violet. The
// learner's guess is yellow and the truth blue; green and red only mean right and wrong. Captions take the colors of what
// they name (tint), never more than three tinted symbols.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K;
  const { PIZZA: P, CRUST, LIVE, DOG, TEASER } = FIG;
  const O = [0, 0];
  const pbox = (ctx) => (ctx.narrow ? P.boxNarrow : P.box);
  // the live figures reach lower: their counter sits under the circle, clear of B's name at the bottom
  const lbox = (ctx) => (ctx.narrow ? LIVE.boxNarrow : LIVE.box);
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (m) => m && m.scene;
  const flat = (ms) => [ms].flat(Infinity).filter(live);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
    reset();
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = [...new Set(flat(ms))]; return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 0.8) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const merge = (...ins) => { const o = {}; for (const i of ins) for (const k in (i || {})) o[k] = (o[k] || 0) + i[k]; return o; };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const since = (ctx, before) => ctx.scene.mobs.filter((m) => !before.has(m));
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const lw = (ctx) => (ctx.narrow ? 1.6 : 2);
  const seg = (p, q, o = {}) => new PathMob([p, q], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
  const poly = (pts, o = {}) => new PathMob(pts, Object.assign({ closed: true, stroke: K.white, width: 2, z: 6, join: 'miter' }, o));
  const open = (pts, o = {}) => new PathMob(pts, Object.assign({ stroke: K.white, width: 2, z: 6, join: 'round', cap: 'round' }, o));
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || (ctx.narrow ? 15 : 18), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const tc = (color, tex) => `\\textcolor{${color}}{${tex}}`;
  const fill = (pts, o = {}) => poly(pts, Object.assign({ stroke: 'none', width: 0, fill: K.peri, fillOpacity: 0.35, z: 3 }, o));
  const circle = (c, r, o = {}) => poly(FIG.arcPts(c, r, 0, 360, 128).slice(0, -1), Object.assign({ join: 'round', z: 5 }, o));
  // tweens a number held in obj[key]; the end value is set exactly by finish (instant replays land there too)
  const tween = (obj, key, to, runTime = 0.8, rateFunc) => {
    let from;
    return new E.Anim(Object.assign({ runTime }, rateFunc ? { rateFunc } : {}), {
      begin: () => { from = obj[key]; }, update: (a) => { obj[key] = from + (to - from) * a; }, finish: () => { obj[key] = to; },
    });
  };
  // an instant step inside a Succession
  const step = (fn) => new E.Anim({ runTime: 0.01 }, { begin: fn, finish: fn });
  // after an explore, Continue moves on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---------------------------------------------------------------- caption colors (on top of LESSON.tint)
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const off = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...off, ...list]);
  }

  // ---------------------------------------------------------------- equations, cards
  // the equation stack: beside the figure on a wide stage, on top on a narrow one
  const eqsAt = (ctx, o = {}) => CH8.eqs(ctx.scene, {
    place: ctx.narrow ? 'top' : (o.place || 'right'),
    width: ctx.narrow ? Math.min(330, (ctx.size.w - 100) / ctx.uiScale) : (o.width || 300), size: ctx.narrow ? 16 : 19,
  });
  // a card: left of the figure on a wide stage (the equations are on the right), at the bottom on a narrow one
  const cardAt = (ctx, title, text, o = {}) => CH8.card(ctx.scene, {
    title, text, place: ctx.narrow ? 'bottom' : (o.place || 'left'), width: ctx.narrow ? undefined : (o.width || 280),
  });
  // morph a line of the stack, with symbols that may fly in from other lines (ids) or from figure labels
  function morphX(q, id, tex, o = {}) {
    const from = q.line(id);
    q.morph(id, tex);
    const to = q.line(id);
    const extra = [...(o.ids || []).map((i) => q.line(i)), ...(o.labels || [])];
    return TransformMatchingTex(from, to, { extra, key: o.key || [], runTime: o.runTime ?? 1.2 });
  }
  const G12 = tc(K.gold, '12');
  const SIXTH = '\\tfrac{1}{6}';
  const SHARE = '\\tfrac{60}{360}';

  // ---------------------------------------------------------- a draggable white dot (the live sector and the live arc)
  // at() is where the dot is; move(p) takes the pointer's world point; nudge(s) steps it by s for the arrow keys.
  function handle(ctx, { at, move, nudge, label: aria, id }) {
    const sc = ctx.scene, w = W.base();
    const ring = new Dot(at(), { r: 14, style: { fill: 'none', stroke: K.white, width: 1.5, opacity: 0 }, z: 41 });
    const dot = new Dot(at(), { r: 8, style: { fill: K.white, stroke: 'none' }, z: 42 });
    const hit = new Dot(at(), { r: 26, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 43,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': aria, 'data-handle': id } });
    for (const m of [ring, dot, hit]) m.addUpdater((mm) => { mm.p = at(); });
    w.mobs = [ring, dot, hit];
    sc.add(...w.mobs);
    const changed = () => { w.draft = true; sc.requestRender(); w.emit(); };
    W.draggable(hit.el, { move: (e) => { if (w.locked) return; move(sc.cam.toWorld(W.local(sc, e))); changed(); } });
    hit.el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      let s = 0;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') s = 1; else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') s = -1; else return;
      e.preventDefault(); e.stopPropagation();
      nudge(s * (e.shiftKey ? 5 : 1));
      changed();
    });
    hit.el.addEventListener('focus', () => ring.set({ opacity: 1 }));
    hit.el.addEventListener('blur', () => ring.set({ opacity: 0 }));
    w.lock = () => { w.locked = true; hit.set({ hit: false }); hit.el.setAttribute('tabindex', -1); ring.set({ opacity: 0 }); };
    w.show = () => FadeIn([dot], { runTime: 0.4 });
    return w;
  }

  // ================================================================== the pizza
  // The whole pizza (rim and crust ring) until it is cut; then two pieces, the slice (A at 60° to B at 120°) and the rest.
  // st.off lifts the slice straight up; everything on the slice (its radii, its angle mark, A and B) rides with it.
  function pizzaFig(ctx) {
    const st = (S.pst = { off: 0 });
    const k = ctx.uiScale, w = lw(ctx);
    const up = (p) => [p[0], p[1] + st.off];
    const ride = (m, pts) => { m.addUpdater((mm) => { mm.pts = pts.map(up); }); return m; };
    const f = { st };
    f.rim = circle(O, P.R, { width: w, z: 5 });
    f.ring = circle(O, P.crust, { width: 1.3, z: 5 });
    const sPts = FIG.sectorPts(O, P.R, P.a0, P.a1), rPts = FIG.sectorPts(O, P.R, P.a1, P.a0 + 360);
    const sRing = FIG.arcPts(O, P.crust, P.a0, P.a1, 24), rRing = FIG.arcPts(O, P.crust, P.a1, P.a0 + 360, 120);
    f.sliceOut = ride(poly(sPts, { width: w, z: 6, join: 'round' }), sPts);
    f.sliceRing = ride(open(sRing, { width: 1.3, z: 6 }), sRing);
    f.restOut = poly(rPts, { width: w, z: 6, join: 'round' });
    f.restRing = open(rRing, { width: 1.3, z: 6 });
    const A = FIG.polar(O, P.R, P.a0), B = FIG.polar(O, P.R, P.a1);
    f.oa = ride(seg(O, A, { stroke: K.gold, width: 2.5, z: 8 }), [O, A]);
    f.ob = ride(seg(O, B, { stroke: K.gold, width: 2.5, z: 8 }), [O, B]);
    const angPts = FIG.arcPts(O, 0.7, P.a0, P.a1, 24);
    f.ang = ride(open(angPts, { stroke: K.lav, width: 2.5, z: 8 }), angPts);
    f.angLab = label(ctx, '60^\\circ', () => up(FIG.polar(O, 1.75, 90)), K.lav, { size: ctx.narrow ? 14 : 16 });
    // the radius of the hook, along 0°, inside the rest of the pizza
    f.rad = seg(O, [P.R, 0], { stroke: K.gold, width: 2.5, z: 9 });
    f.radLab = label(ctx, '12\\text{ in}', [2.45, 0], K.gold, { size: ctx.narrow ? 14 : 17, dy: -13 * k });
    f.center = new Dot(O, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 10 });
    f.nameO = label(ctx, 'O', O, K.white, { size: ctx.narrow ? 16 : 19, dx: -13 * k, dy: 14 * k });
    f.nameA = label(ctx, 'A', () => up(FIG.polar(O, P.R + 0.42, P.a0)), K.white, { size: ctx.narrow ? 16 : 19 });
    f.nameB = label(ctx, 'B', () => up(FIG.polar(O, P.R + 0.42, P.a1)), K.white, { size: ctx.narrow ? 16 : 19 });
    f.names = [f.nameO, f.nameA, f.nameB];
    // areas, violet; the slice's arc as a measure (lavender) and as a length (pink); the whole crust pink
    f.sliceFill = ride(fill(sPts), sPts);
    f.restFill = fill(rPts);
    const arcAB = FIG.arcPts(O, P.R, P.a0, P.a1, 32);
    // the measure's arc runs just inside the rim, so the pink crust on the rim stays visible beside it
    const arcIn = FIG.arcPts(O, P.R - 0.14, P.a0, P.a1, 32);
    f.arcM = ride(open(arcIn, { stroke: K.lav, width: 3.5, z: 9 }), arcIn);
    f.mLab = label(ctx, 'm\\overgroup{AB} = 60^\\circ', () => up([0, P.R + 0.78]), K.lav, { size: ctx.narrow ? 15 : 18 });
    f.crust = ride(open(arcAB, { stroke: K.pink, width: 4.5, z: 9 }), arcAB);
    f.rimPink = circle(O, P.R, { stroke: K.pink, width: 4, z: 8 });
    const major = FIG.arcPts(O, P.R, P.a1, P.a0 + 360, 120);
    f.arcRest = open(major, { stroke: K.lav, width: 4.5, z: 9 });
    // wide enough that O's name sits inside it and the lifted slice's own 60° mark stays apart from it
    f.angRest = open(FIG.arcPts(O, 1.4, P.a1, P.a0 + 360, 96), { stroke: K.lav, width: 2.5, z: 8 });
    f.restLab = label(ctx, '300^\\circ', FIG.polar(O, 2.15, 300), K.lav, { size: ctx.narrow ? 14 : 16 });
    // the whole pizza becomes its two pieces at once (no visible change), so the slice can move
    f.cut = () => step(() => {
      const sc = ctx.scene;
      for (const m of [f.rim, f.ring]) if (m.scene) sc.remove(m);
      for (const m of [f.restOut, f.restRing, f.sliceOut, f.sliceRing]) if (!m.scene) sc.add(m);
    });
    f.lift = (to = P.pull, rt = 0.9) => tween(st, 'off', to, rt);
    return f;
  }
  // a new picture of the pizza, already cut, with its radii, angle mark and names (rest, crust and resolve start here)
  function cutPizza(ctx) {
    const f = (S.pz = pizzaFig(ctx));
    return Succession([
      AnimGroup([Create(f.restOut, { runTime: 1 }), Create(f.sliceOut, { runTime: 1 }), Create(f.restRing, { runTime: 1 }), Create(f.sliceRing, { runTime: 1 })]),
      AnimGroup([Create(f.oa, { runTime: 0.4 }), Create(f.ob, { runTime: 0.4 }), Create(f.ang, { runTime: 0.4 }), Write(f.angLab, { runTime: 0.4 }),
        Create(f.rad, { runTime: 0.4 }), Write(f.radLab, { runTime: 0.4 }), FadeIn(f.center, { runTime: 0.3 }), Write(f.names, { runTime: 0.5 })]),
    ]);
  }

  beat('pizza', {
    learn: 'Here is a large round pizza. Its radius, from the center to the edge of the crust, is 12 inches.',
    teach: 'A round pizza with a radius of 12 inches.',
    ask: 'What do we know about the pizza?',
    answer: 'It is round, so its edge is a circle, and its radius, from the center to the edge, is 12 inches.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    tints(ctx, [['12 inches', K.gold, 'text']]);
    ctx.say();
    frameNow(ctx, pbox(ctx));
    const f = (S.pz = pizzaFig(ctx));
    await ctx.play(Create(f.rim, { runTime: 1.2 }));
    await ctx.play(Create(f.ring, { runTime: 0.9 }));
    await ctx.play(AnimGroup([FadeIn(f.center, { runTime: 0.3 }), Create(f.rad, { runTime: 0.6 })]));
    await ctx.play(Write(f.radLab, { runTime: 0.5 }));
  });

  beat('slice', {
    learn: 'A slice is cut out. The angle at its tip sits at the pizza’s center, so it is a central angle, and it measures 60°.',
    teach: 'One slice, with a central angle of 60°.',
    ask: 'What is the angle at the tip of the slice?',
    answer: 'A central angle of 60°: its vertex is the center of the pizza, and its sides are the two cuts, which are radii.',
  }, async (ctx) => {
    tints(ctx, [['60°', K.lav, 'text']]);
    ctx.say();
    const f = S.pz;
    // the two cuts are radii, gold like the radius of the hook
    await ctx.play(LaggedStart([Create(f.oa, { runTime: 0.6 }), Create(f.ob, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(f.cut());
    await ctx.play(AnimGroup([Create(f.ang, { runTime: 0.6 }), Write(f.angLab, { runTime: 0.6 })]));
    await ctx.play(f.lift());
  });

  // six slices like it fill the pizza: five copies turn into place around the center, each with its 60°
  function copies(ctx) {
    const k = [1, 2, 3, 4, 5];
    return k.map((i) => {
      const a = P.a0 + 60 * i, b = P.a1 + 60 * i;
      return {
        out: poly(FIG.sectorPts(O, P.R, a, b), { width: lw(ctx), z: 7, join: 'round' }),
        ang: open(FIG.arcPts(O, 0.7, a, b, 24), { stroke: K.lav, width: 2.5, z: 8 }),
        lab: label(ctx, '60^\\circ', FIG.polar(O, 1.75, (a + b) / 2), K.lav, { size: ctx.narrow ? 14 : 16 }),
      };
    });
  }
  const SLICE_SAY = {
    sixth: 'Yes, $\\tfrac{1}{6}$. Six slices like it fill the pizza, since ${6 \\cdot 60^\\circ = 360^\\circ}$: the slice takes 60 of the 360 degrees around the center.',
    sixtieth: '60 is the slice’s angle, but the pizza has 360°, not 60 equal parts. Six slices like it fill the pizza, so the slice is $\\tfrac{1}{6}$.',
    third: 'Three such slices make only 180°, half the pizza. It takes six of them to fill all 360°, so the slice is $\\tfrac{1}{6}$.',
  };
  beat('slice-q', {
    learn: 'How does the slice compare in size with the whole pizza? Tap a box below.',
    teach: 'Tap the box with the slice’s share.',
    ask: 'What part of the whole pizza is a slice whose central angle is 60°?',
    answer: 'One sixth: six such slices fill the pizza, since 6 · 60° = 360°. The slice takes 60 of the 360 degrees around the center.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const f = S.pz;
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'sixtieth', text: '\\tfrac{1}{60}\\text{ of the pizza}', tex: true },
      { id: 'sixth', text: '\\tfrac{1}{6}\\text{ of the pizza}', tex: true }, { id: 'third', text: '\\tfrac{1}{3}\\text{ of the pizza}', tex: true }], {});
    await ctx.play(frame(ctx, pbox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([w.show(), Indicate([f.sliceOut], { scale: 1.05, runTime: 1 })]));
    const g = await ctx.ask(w, { default: 'sixth' });
    say(ctx, SLICE_SAY[g] || SLICE_SAY.sixth, '60° of 360°: one sixth.');
    await ctx.play(w.reveal('sixth'));
    S.opts = since(ctx, before);
    // the slice goes back in, and five more like it fill the pizza
    await ctx.play(f.lift(0, 0.7));
    const c = (S.copies = copies(ctx));
    await ctx.play(LaggedStart(c.map((x) => AnimGroup([Create(x.out, { runTime: 0.5 }), Create(x.ang, { runTime: 0.5 }), Write(x.lab, { runTime: 0.5 })])), { lagRatio: 0.6 }));
    const q = (S.eq = eqsAt(ctx));
    q.add('six', `6 \\cdot 60^\\circ = 360^\\circ`, { color: K.muted });
    await ctx.play(frame(ctx, pbox(ctx), merge(q.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(q.show(['six']));
    await ctx.wait(1);
  });

  beat('sector', {
    learn: 'A piece like the slice is a *sector*: the region cut off by one arc of a circle, here arc AB, and the radii to its two ends, OA and OB.',
    teach: 'Sector: one arc and the radii to its ends.',
    ask: 'What is a sector of a circle?',
    answer: 'The region cut off by one arc of a circle and the radii to that arc’s two ends: the slice is cut off by the arc AB and the radii OA and OB.',
  }, async (ctx) => {
    tints(ctx, [['sector', K.peri, 'text']]);
    ctx.say();
    const f = S.pz;
    await ctx.play(fadeAll([...S.opts, ...S.copies.flatMap((x) => [x.out, x.ang, x.lab])], 0.5));
    S.opts = S.copies = null;
    const card = (S.card = cardAt(ctx, 'Sector', 'A *sector* is the region cut off by one arc of a circle and the radii to that arc’s two ends.'));
    await ctx.play(frame(ctx, pbox(ctx), merge(S.eq.inset(), card.inset()), 0.6));
    await ctx.play(AnimGroup([FadeIn(f.sliceFill, { runTime: 0.8 }), Write(f.names, { runTime: 0.6 })]));
    await ctx.play(card.show());
  });

  beat('arc-m', {
    learn: 'The slice’s arc AB measures 60° too: an arc’s degree measure is the measure of its central angle. We write $m\\overgroup{AB} = 60^\\circ$.',
    teach: 'The arc’s measure: $m\\overgroup{AB} = 60^\\circ$.',
    ask: 'What is the degree measure of the slice’s arc AB, and why?',
    answer: '60°: an arc’s degree measure is the measure of its central angle, here ∠AOB = 60°. We write m⌒AB = 60°.',
  }, async (ctx) => {
    tints(ctx, [['60°', K.lav, 'text']]);
    ctx.say();
    const f = S.pz;
    await ctx.play(fadeAll(S.card.mobs, 0.4));
    S.card = null;
    await ctx.play(frame(ctx, pbox(ctx), S.eq.inset(), 0.5));
    await ctx.play(Create(f.arcM, { runTime: 0.8 }));
    await ctx.play(Write(f.mLab, { runTime: 0.7 }));
  });

  beat('pizza-area', {
    learn: 'Now areas, shown in violet. By the Circle Area Theorem, the whole pizza has area ${\\pi r^2 = \\pi(12)^2 = 144\\pi}$ square inches.',
    teach: 'The whole pizza: $144\\pi$ square inches.',
    ask: 'What is the area of the whole pizza?',
    answer: 'By the Circle Area Theorem, α = πr² = π(12)² = 144π square inches (about 452.4).',
  }, async (ctx) => {
    tints(ctx, [['12', K.gold, 'tex']]);
    ctx.say();
    const f = S.pz, q = S.eq;
    await ctx.play(FadeIn(f.restFill, { runTime: 0.8 }));
    q.add('pizza', '\\alpha = \\pi r^2');
    await ctx.play(frame(ctx, pbox(ctx), q.inset(), 0.4));
    await ctx.play(q.show(['pizza']));
    await ctx.wait(0.3);
    // r fades, and the gold 12 flies in from the radius
    await ctx.play(morphX(q, 'pizza', `\\alpha = \\pi(${G12})^2 = 144\\pi`, { labels: [f.radLab], key: [['r', null]] }));
  });

  beat('slice-area', {
    learn: 'The slice is $\\tfrac{1}{6}$ of the pizza, so its area is $\\tfrac{1}{6}$ of $144\\pi$: $24\\pi$ square inches, about 75.4.',
    teach: 'The slice: $24\\pi$ square inches.',
    ask: 'What is the area of the slice?',
    answer: 'One sixth of the pizza’s 144π square inches: 24π square inches, about 75.4.',
  }, async (ctx) => {
    ctx.say();
    const f = S.pz, q = S.eq;
    await ctx.play(FadeOut(f.restFill, { runTime: 0.6 }));
    q.add('slice', `\\alpha = ${SIXTH} \\cdot`);
    q.add('sliceV', '= 24\\pi \\approx 75.4');
    await ctx.play(frame(ctx, pbox(ctx), q.inset(), 0.4));
    await ctx.play(q.show(['slice']));
    await ctx.wait(0.3);
    // 144π flies down from the line of the whole pizza; the product is worked out on the next line
    await ctx.play(morphX(q, 'slice', `\\alpha = ${SIXTH} \\cdot 144\\pi`, { ids: ['pizza'] }));
    await ctx.play(q.show(['sliceV']));
  });

  beat('fraction', {
    learn: 'Where did $\\tfrac{1}{6}$ come from? From the arc: 60 of the 360 degrees around the center. So $\\tfrac{1}{6}$ is $\\tfrac{60}{360}$, the arc’s share.',
    teach: '$\\tfrac{1}{6} = \\tfrac{60}{360}$: the arc’s share of 360°.',
    ask: 'Why is the slice one sixth of the pizza?',
    answer: 'Its arc measures 60 of the 360 degrees around the center, and 60/360 = 1/6. So the slice’s area is (60/360) · 144π.',
  }, async (ctx) => {
    ctx.say();
    const f = S.pz, q = S.eq;
    await ctx.play(AnimGroup([Indicate(f.mLab, { scale: 1.15, runTime: 0.9 }), Indicate(q.line('six'), { scale: 1.1, runTime: 0.9 })]));
    // ⅙ fades; 60 flies in from the arc's label and 360 from the line above
    await ctx.play(morphX(q, 'slice', `\\alpha = ${SHARE} \\cdot 144\\pi`,
      { ids: ['six'], labels: [f.mLab], key: [[SIXTH, null], [null, SHARE]], runTime: 1.3 }));
  });

  // ================================================================== the live sector
  function liveSector(ctx) {
    const L = (S.live = { m: P.m });
    const k = ctx.uiScale, w = lw(ctx);
    const head = () => LIVE.a0 + L.m;
    const f = { L };
    f.rim = circle(O, P.R, { width: w, z: 5 });
    f.ring = circle(O, P.crust, { width: 1.3, z: 5 });
    f.fill = fill(FIG.sectorPts(O, P.R, LIVE.a0, head()));
    f.fill.addUpdater((m) => { m.pts = FIG.sectorPts(O, P.R, LIVE.a0, head()); });
    const A = FIG.polar(O, P.R, LIVE.a0);
    f.oa = seg(O, A, { stroke: K.gold, width: 2.5, z: 8 });
    f.ob = seg(O, FIG.polar(O, P.R, head()), { stroke: K.gold, width: 2.5, z: 8 });
    f.ob.addUpdater((m) => { m.pts = [O, FIG.polar(O, P.R, head())]; });
    f.ang = open(FIG.arcPts(O, 0.7, LIVE.a0, head(), 48), { stroke: K.lav, width: 2.5, z: 8 });
    f.ang.addUpdater((m) => { m.pts = FIG.arcPts(O, 0.7, LIVE.a0, head(), 48); });
    f.angLab = label(ctx, `${L.m}^\\circ`, () => FIG.polar(O, L.m < 40 ? 2.2 : 1.75, LIVE.a0 + L.m / 2), K.lav, { size: ctx.narrow ? 14 : 16 });
    f.angLab.addUpdater((m) => { const s = `${Math.round(L.m)}^\\circ`; if (m.content !== s && m.setContent) m.setContent(s); });
    f.center = new Dot(O, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 10 });
    const big = ctx.narrow ? 16 : 19;
    // O's name sits opposite the middle of the sector, so a wide angle mark never runs through it
    f.nameO = label(ctx, 'O', () => FIG.polar(O, 0.5, LIVE.a0 + L.m / 2 + 180), K.white, { size: big });
    f.nameA = label(ctx, 'A', FIG.polar(O, P.R + 0.5, LIVE.a0), K.white, { size: big });
    f.nameB = label(ctx, 'B', () => FIG.polar(O, P.R + 0.6, head()), K.white, { size: big });
    f.mobs = () => [f.rim, f.ring, f.fill, f.oa, f.ob, f.ang, f.angLab, f.center, f.nameO, f.nameA, f.nameB];
    f.show = () => Succession([
      AnimGroup([Create(f.rim, { runTime: 0.8 }), Create(f.ring, { runTime: 0.8 })]),
      AnimGroup([FadeIn(f.center, { runTime: 0.3 }), Create(f.oa, { runTime: 0.5 }), Create(f.ob, { runTime: 0.5 }), Write([f.nameO, f.nameA, f.nameB], { runTime: 0.5 })]),
      AnimGroup([FadeIn(f.fill, { runTime: 0.6 }), Create(f.ang, { runTime: 0.5 }), Write(f.angLab, { runTime: 0.5 })]),
    ]);
    return f;
  }
  const sectorRows = (L) => [
    { id: 'm', label: 'm', value: () => L.m, unit: '°', color: K.lav },
    { id: 'share', label: `\\tfrac{${tc(K.lav, 'm')}}{360}`, value: () => L.m / 360, dp: 3, color: K.white },
    { id: 'area', text: () => `area $= ${FIG.num(FIG.sectorPi(L.m, P.inches))}\\pi$ in²`, color: K.peri },
  ];
  const ANY_DONE = 'Whatever its arc measures, the sector is $\\tfrac{m}{360}$ of the pizza, so its area is $\\tfrac{m}{360}$ of $144\\pi$.';
  const ANY_DONE_T = 'A sector takes $\\tfrac{m}{360}$ of the area.';
  beat('any-angle', {
    learn: 'Drag the white dot B around the pizza to change the slice. Make it thinner, then bigger than half. Watch $m$, its arc’s measure.',
    teach: 'Drag the white dot B around the pizza.',
    ask: 'What share of the pizza does a sector take when its arc measures m°?',
    answer: 'm/360: a thinner slice takes less, one past half more than 1/2. Its area is m/360 of the pizza’s 144π square inches (24π at 60°, 40π at 100°).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const st = ctx.store;
    const f = (S.sec = liveSector(ctx)), L = f.L;
    const rd = (S.read = CH7.readout(ctx.scene, sectorRows(L)));
    S.count = words(ctx, 'slices tried: 0 of 2', [0, LIVE.countY], K.muted, { size: ctx.narrow ? 13 : 15 });
    frameNow(ctx, lbox(ctx), rd.inset());
    await ctx.play(f.show());
    const hd = (S.hd = handle(ctx, {
      id: 'B', label: 'Point B: drag it around the pizza to change the slice',
      at: () => FIG.polar(O, P.R, LIVE.a0 + L.m),
      move: (p) => { if (Math.hypot(p[0], p[1]) < 0.3) return; L.m = LIVE.mFrom(Math.atan2(p[1], p[0]) / FIG.RAD, L.m); },
      nudge: (s) => { L.m = Math.min(LIVE.mMax, Math.max(LIVE.mMin, L.m + s * LIVE.snap)); },
    }));
    await ctx.play(AnimGroup([rd.show(), hd.show(), Write(S.count, { runTime: 0.5 })]));
    const count = () => S.count.setContent(`slices tried: ${(st.thin ? 1 : 0) + (st.wide ? 1 : 0)} of 2`);
    if (ctx.rebuilding) {
      st.thin = st.wide = true;
      L.m = st.m ?? 240;
      count();
      hd.lock();
      say(ctx, ANY_DONE, ANY_DONE_T);
      return;
    }
    hd.on(() => {
      st.m = L.m;
      if (L.m < P.m) st.thin = true;
      if (L.m > 180) st.wide = true;
      const before = S.count.content;
      count();
      if (st.thin && st.wide && before !== S.count.content) say(ctx, ANY_DONE, ANY_DONE_T);
      ctx.poke();
    });
    await ctx.explore({ done: () => !!(st.thin && st.wide) });
    hd.lock();
    await leave(ctx);
  });

  beat('sector-theorem', {
    learn: 'The *Sector Area Theorem*: a sector whose arc measures $m^\\circ$ has area $\\tfrac{m}{360}\\pi r^2$. The slice showed why: its share of 360° is its share of the area.',
    teach: 'Sector Area Theorem: $\\tfrac{m}{360}\\pi r^2$.',
    ask: 'What does the Sector Area Theorem say?',
    answer: 'A sector whose arc measures m° has area (m/360)πr²: its arc is m/360 of the 360° around the center, so the sector is m/360 of the circle’s area πr².',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.count, ...S.hd.mobs], 0.4));
    S.count = S.hd = null;
    const card = (S.card = cardAt(ctx, 'Sector Area Theorem', 'A sector whose arc measures $m^\\circ$ has area $\\tfrac{m}{360}\\pi r^2$.'));
    await ctx.play(frame(ctx, pbox(ctx), merge(S.read.inset(), card.inset()), 0.6));
    await ctx.play(AnimGroup([card.show(), tween(S.sec.L, 'm', P.m, 1)]));
  });

  // ================================================================== the rest of the pizza
  beat('rest', {
    learn: 'The rest is a sector too: the same radii OA and OB, with the major arc between them, ${360^\\circ - 60^\\circ = 300^\\circ}$.',
    teach: 'The rest: a sector with a 300° arc.',
    ask: 'Why is the rest of the pizza a sector, and what does its arc measure?',
    answer: 'It is cut off by one arc, the major arc from B around to A, and the radii OA and OB to that arc’s ends. A major arc measures 360° minus its minor arc: 360° − 60° = 300°.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['300^\\circ', K.lav, 'tex']]);
    ctx.say();
    frameNow(ctx, pbox(ctx));
    await ctx.play(cutPizza(ctx));
    const f = S.pz;
    await ctx.play(f.lift());
    await ctx.play(FadeIn(f.restFill, { runTime: 0.7 }));
    await ctx.play(AnimGroup([Create(f.arcRest, { runTime: 1.2 }), Create(f.angRest, { runTime: 1.2 })]));
    await ctx.play(Write(f.restLab, { runTime: 0.5 }));
  });

  const REST_SAY = {
    a120: 'Yes, $120\\pi$. The rest takes 300 of the 360 degrees, $\\tfrac{300}{360} = \\tfrac{5}{6}$ of $144\\pi$. It checks: ${144\\pi - 24\\pi = 120\\pi}$.',
    a300: '300 is the arc’s measure in degrees, not an area. The rest is $\\tfrac{300}{360} = \\tfrac{5}{6}$ of the pizza: $\\tfrac{5}{6}(144\\pi) = 120\\pi$.',
    a144: '$144\\pi$ is the whole pizza. Take the slice away: ${144\\pi - 24\\pi = 120\\pi}$, which is $\\tfrac{300}{360}$ of $144\\pi$.',
  };
  beat('rest-q', {
    learn: 'How large is the rest of the pizza, in square inches? Tap a box below.',
    teach: 'Tap the box with the area of the rest.',
    ask: 'How large is the rest of the pizza, the sector whose arc measures 300°?',
    answer: '120π square inches: (300/360)π(12)² = (5/6)(144π) = 120π. It checks: the whole pizza minus the slice, 144π − 24π = 120π.',
  }, async (ctx) => {
    ctx.say();
    const f = S.pz;
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'a300', text: '300\\pi\\text{ in}^2', tex: true }, { id: 'a120', text: '120\\pi\\text{ in}^2', tex: true },
      { id: 'a144', text: '144\\pi\\text{ in}^2', tex: true }], {});
    await ctx.play(frame(ctx, pbox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([w.show(), Indicate(f.restFill, { scale: 1.03, runTime: 1 })]));
    const g = await ctx.ask(w, { default: 'a120' });
    say(ctx, REST_SAY[g] || REST_SAY.a120, 'The rest: $120\\pi$ square inches.');
    await ctx.play(w.reveal('a120'));
    S.opts = since(ctx, before);
    const q = (S.eq = eqsAt(ctx));
    q.add('rest', '\\alpha = \\tfrac{m}{360}\\pi r^2');
    q.add('restV', '= \\tfrac{5}{6}(144\\pi) = 120\\pi');
    q.add('check', '144\\pi - 24\\pi = 120\\pi', { color: K.muted });
    await ctx.play(frame(ctx, pbox(ctx), merge(q.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(q.show(['rest']));
    await ctx.wait(0.3);
    // m and r fade; 300 flies in from the arc's label, and 12 comes in gold
    await ctx.play(morphX(q, 'rest', `\\alpha = \\tfrac{${tc(K.lav, '300')}}{360}\\pi(${G12})^2`, { labels: [f.restLab], key: [['m', null], ['r', null]] }));
    await ctx.play(q.show(['restV']));
    await ctx.play(q.show(['check']));
  });

  // ================================================================== the crust
  beat('crust', {
    learn: 'Now the slice’s crust: its arc AB. We already know the arc’s measure, 60°. But how long is the crust, in inches?',
    teach: 'The crust: arc AB, which measures 60°.',
    ask: 'What do we know about the slice’s crust, and what do we not know yet?',
    answer: 'It is the arc AB, and its degree measure is 60°, like its central angle. Its length in inches is not known yet.',
  }, async (ctx) => {
    ctx.say();
    const f = S.pz;
    await ctx.play(fadeAll([...S.opts, ...S.eq.mobs, f.restFill, f.arcRest, f.angRest, f.restLab], 0.5));
    S.opts = S.eq = null;
    await ctx.play(AnimGroup([f.lift(0, 0.8), frame(ctx, pbox(ctx), {}, 0.6)]));
    await ctx.play(AnimGroup([Create(f.arcM, { runTime: 0.6 }), Write(f.mLab, { runTime: 0.6 })]));
    await ctx.wait(0.3);
    await ctx.play(Create(f.crust, { runTime: 1 }));
  });

  // the number line of inches, under the pizza
  function inchLine(ctx) {
    const before = new Set(ctx.scene.mobs);
    const nl = NL.line(ctx.scene, { y: CRUST.line.y, at: CRUST.line.at, unit: CRUST.line.unit, span: CRUST.span, arrows: false,
      ticks: { every: 10, label: 20 }, id: 'in' });
    // the unit: past the line's end on a wide stage; on a phone that spot is under the Continue zone, so it goes under the numbers
    const unit = ctx.narrow
      ? words(ctx, 'inches', [CRUST.x(40)[0], CRUST.line.y], K.muted, { size: small(ctx), dy: 34 * ctx.uiScale })
      : words(ctx, 'inches', CRUST.x(CRUST.span[1]), K.muted, { size: small(ctx), align: 'left', dx: 12 * ctx.uiScale });
    return { nl, unit, show: () => AnimGroup([nl.show(), Write(unit, { runTime: 0.5 })]), mobs: () => [...since(ctx, before), unit] };
  }
  const CRUST_SAY = {
    right: 'Close: about 12.57 inches. The crust is $\\tfrac{1}{6}$ of the way around the pizza; the next steps show the numbers.',
    near: '60 is the arc’s measure in degrees, not its length in inches. The crust is $\\tfrac{1}{6}$ of the way around: about 12.57 inches.',
    other: 'The crust is about 12.57 inches: $\\tfrac{1}{6}$ of the way around the pizza. The next steps show where that comes from.',
  };
  beat('crust-q', {
    learn: 'Guess how many inches of crust the slice gets: slide the gray dot along the number line below the pizza.',
    teach: 'Slide the gray dot to your guess in inches.',
    ask: 'About how many inches of crust does the slice get?',
    answer: 'About 12.57 inches: the crust is one sixth of the way around the pizza (the next steps work it out: 4π inches).',
  }, async (ctx) => {
    ctx.say();
    const f = S.pz;
    S.line = inchLine(ctx);
    await ctx.play(frame(ctx, CRUST.boxLine, {}, 0.8));
    await ctx.play(S.line.show());
    const w = (S.mark = S.line.nl.marker({ id: 'crust', range: CRUST.span, snap: 0.5, start: 0, label: 'Your guess in inches: slide along the line' }));
    const g = await ctx.ask(w, { default: 12.5 });
    const d = Math.abs(g - CRUST.truth);
    const key = d <= CRUST.tol ? 'right' : Math.abs(g - CRUST.tempting) <= CRUST.near ? 'near' : 'other';
    say(ctx, CRUST_SAY[key], 'The crust: about 12.57 inches.');
    await ctx.play(Indicate(f.crust, { scale: 1.05, runTime: 0.9 }));
    await ctx.play(w.reveal(CRUST.truth, { tol: CRUST.tol, label: '12.57' }));
    await ctx.wait(1);
  });

  beat('circumference', {
    learn: 'All the way around, the crust is the pizza’s circumference. By the Circumference Theorem, $c = 2\\pi r = 2\\pi(12) = 24\\pi$ inches.',
    teach: 'Around the pizza: $c = 24\\pi$ inches.',
    ask: 'How long is the crust all the way around the pizza?',
    answer: 'It is the circumference: c = 2πr = 2π(12) = 24π inches (about 75.4), by the Circumference Theorem.',
  }, async (ctx) => {
    ctx.say();
    const f = S.pz;
    await ctx.play(fadeAll([...S.line.mobs(), ...S.mark.mobs, f.mLab, f.arcM], 0.5));
    S.line = S.mark = null;
    const q = (S.eq = eqsAt(ctx));
    q.add('c', 'c = 2\\pi r');
    await ctx.play(frame(ctx, pbox(ctx), q.inset(), 0.7));
    await ctx.play(Create(f.rimPink, { runTime: 1.4 }));
    await ctx.play(q.show(['c']));
    await ctx.wait(0.3);
    // r fades, and the gold 12 flies in from the radius
    await ctx.play(morphX(q, 'c', `c = 2\\pi(${G12}) = 24\\pi`, { labels: [f.radLab], key: [['r', null]] }));
  });

  beat('crust-a', {
    learn: 'The slice’s arc is $\\tfrac{60}{360}$ of the circle, so its crust is $\\tfrac{60}{360}$ of $24\\pi$: $4\\pi$ inches, about 12.57.',
    teach: 'The slice’s crust: $4\\pi$ inches.',
    ask: 'How long is the slice’s crust?',
    answer: 'Its arc is 60/360 = 1/6 of the circle, so the crust is 1/6 of the circumference 24π: 4π inches, about 12.57.',
  }, async (ctx) => {
    ctx.say();
    const f = S.pz, q = S.eq;
    await ctx.play(FadeOut(f.rimPink, { runTime: 0.6 }));
    q.add('crust', `\\text{crust} = ${SHARE} \\cdot`);
    q.add('crustV', '= 4\\pi \\approx 12.57\\text{ in}');
    await ctx.play(frame(ctx, pbox(ctx), q.inset(), 0.4));
    await ctx.play(q.show(['crust']));
    await ctx.wait(0.3);
    // 24π flies down from the circumference; the product is worked out on the next line
    await ctx.play(morphX(q, 'crust', `\\text{crust} = ${SHARE} \\cdot 24\\pi`, { ids: ['c'] }));
    await ctx.play(q.show(['crustV']));
  });

  beat('m-vs-l', {
    learn: 'So arc AB has two numbers: its measure, $m\\overgroup{AB} = 60^\\circ$, and its length, $\\ell\\overgroup{AB} = 4\\pi$ inches. $\\ell$ stands for length.',
    teach: 'Measure $m$: degrees. Length $\\ell$: inches.',
    ask: 'What are the two numbers of arc AB, and how are they written?',
    answer: 'Its degree measure, m⌒AB = 60°, and its length, ℓ⌒AB = 4π inches. ℓ names an arc’s length the way m names its measure.',
  }, async (ctx) => {
    ctx.say();
    const f = S.pz;
    await ctx.play(fadeAll(S.eq.mobs, 0.5));
    const q = (S.eq = eqsAt(ctx));
    q.add('m', 'm\\overgroup{AB} = 60^\\circ');
    q.add('l', '\\ell\\overgroup{AB} = 4\\pi\\text{ in}');
    await ctx.play(frame(ctx, pbox(ctx), q.inset(), 0.5));
    await ctx.play(AnimGroup([Create(f.arcM, { runTime: 0.7 }), q.show(['m'])]));
    await ctx.play(AnimGroup([Indicate(f.crust, { scale: 1.05, runTime: 0.8 }), q.show(['l'])]));
  });

  // ================================================================== the live arc: its angle and its radius
  function liveArc(ctx) {
    const L = (S.arcL = { m: P.m, r: P.inches });
    const k = ctx.uiScale, w = lw(ctx);
    const R = () => L.r * P.scale, head = () => LIVE.a0 + L.m;
    const f = { L, R, head };
    f.circ = circle(O, R(), { stroke: K.muted, width: 1.3, dash: '5 6', z: 4 });
    f.circ.addUpdater((m) => { m.pts = FIG.arcPts(O, R(), 0, 360, 128).slice(0, -1); });
    f.arc = open(FIG.arcPts(O, R(), LIVE.a0, head(), 64), { stroke: K.pink, width: 4.5, z: 9 });
    f.arc.addUpdater((m) => { m.pts = FIG.arcPts(O, R(), LIVE.a0, head(), 64); });
    f.oa = seg(O, FIG.polar(O, R(), LIVE.a0), { stroke: K.gold, width: 2.5, z: 8 });
    f.oa.addUpdater((m) => { m.pts = [O, FIG.polar(O, R(), LIVE.a0)]; });
    f.ob = seg(O, FIG.polar(O, R(), head()), { stroke: K.gold, width: 2.5, z: 8 });
    f.ob.addUpdater((m) => { m.pts = [O, FIG.polar(O, R(), head())]; });
    f.ang = open(FIG.arcPts(O, 0.55, LIVE.a0, head(), 48), { stroke: K.lav, width: 2.5, z: 8 });
    f.ang.addUpdater((m) => { m.pts = FIG.arcPts(O, 0.55, LIVE.a0, head(), 48); });
    f.center = new Dot(O, { r: 4, style: { fill: K.white, stroke: 'none' }, z: 10 });
    const big = ctx.narrow ? 16 : 19;
    f.nameO = label(ctx, 'O', () => FIG.polar(O, 0.5, LIVE.a0 + L.m / 2 + 180), K.white, { size: big });
    f.nameA = label(ctx, 'A', () => FIG.polar(O, R() + 0.6, LIVE.a0), K.white, { size: big });
    f.nameB = label(ctx, 'B', () => FIG.polar(O, R() + 0.65, head()), K.white, { size: big });
    f.mobs = () => [f.circ, f.arc, f.oa, f.ob, f.ang, f.center, f.nameO, f.nameA, f.nameB];
    f.show = () => Succession([
      Create(f.circ, { runTime: 0.8 }),
      AnimGroup([FadeIn(f.center, { runTime: 0.3 }), Create(f.oa, { runTime: 0.5 }), Create(f.ob, { runTime: 0.5 }), Create(f.ang, { runTime: 0.5 }),
        Write([f.nameO, f.nameA, f.nameB], { runTime: 0.5 })]),
      Create(f.arc, { runTime: 0.8 }),
    ]);
    return f;
  }
  const arcRows = (L) => [
    { id: 'm', label: 'm', value: () => L.m, unit: '°', color: K.lav },
    { id: 'r', label: 'r', value: () => L.r, unit: 'in', dp: 1, color: K.gold },
    { id: 'l', label: '\\ell', value: () => FIG.arcLength(L.m, L.r), unit: 'in', dp: 2, color: K.pink },
  ];
  const ARC_DONE = 'A wider angle or a bigger radius makes the arc longer. But its measure $m$ depends on the angle alone.';
  const ARC_DONE_T = '$\\ell$ grows with both; $m$ with the angle only.';
  beat('arc-drag', {
    learn: 'Two white dots: B turns the central angle, A changes the radius. Drag both. Which numbers change, $m$ or $\\ell$?',
    teach: 'Drag the white dots A and B.',
    ask: 'When the angle or the radius of an arc changes, which change: its measure m, its length ℓ, or both?',
    answer: 'Turning B changes both m and ℓ; sliding A (the radius) changes only ℓ. The length depends on the angle and the radius; the measure on the angle alone.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const st = ctx.store;
    const f = (S.arc = liveArc(ctx)), L = f.L;
    const rd = (S.read = CH7.readout(ctx.scene, arcRows(L)));
    S.count = words(ctx, 'dots moved: 0 of 2', [0, LIVE.countY], K.muted, { size: ctx.narrow ? 13 : 15 });
    frameNow(ctx, lbox(ctx), rd.inset());
    await ctx.play(f.show());
    const hb = (S.hb = handle(ctx, {
      id: 'B', label: 'Point B: drag it around to change the arc’s angle',
      at: () => FIG.polar(O, f.R(), f.head()),
      move: (p) => { if (Math.hypot(p[0], p[1]) < 0.3) return; L.m = LIVE.mFrom(Math.atan2(p[1], p[0]) / FIG.RAD, L.m); },
      nudge: (s) => { L.m = Math.min(LIVE.mMax, Math.max(LIVE.mMin, L.m + s * LIVE.snap)); },
    }));
    const ha = (S.ha = handle(ctx, {
      id: 'A', label: 'Point A: drag it along its radius to change the radius',
      at: () => FIG.polar(O, f.R(), LIVE.a0),
      // the pointer's distance along the 60° radius
      move: (p) => { const u = FIG.polar(O, 1, LIVE.a0); L.r = LIVE.rFrom(p[0] * u[0] + p[1] * u[1]); },
      nudge: (s) => { L.r = Math.min(LIVE.rMax, Math.max(LIVE.rMin, L.r + s * LIVE.rSnap)); },
    }));
    await ctx.play(AnimGroup([rd.show(), hb.show(), ha.show(), Write(S.count, { runTime: 0.5 })]));
    const count = () => S.count.setContent(`dots moved: ${(st.movedB ? 1 : 0) + (st.movedA ? 1 : 0)} of 2`);
    if (ctx.rebuilding) {
      st.movedA = st.movedB = true;
      L.m = st.m ?? 150;
      L.r = st.r ?? 6;
      count();
      hb.lock(); ha.lock();
      say(ctx, ARC_DONE, ARC_DONE_T);
      return;
    }
    const moved = () => {
      st.m = L.m; st.r = L.r;
      if (L.m !== P.m) st.movedB = true;
      if (L.r !== P.inches) st.movedA = true;
      const before = S.count.content;
      count();
      if (st.movedA && st.movedB && before !== S.count.content) say(ctx, ARC_DONE, ARC_DONE_T);
      ctx.poke();
    };
    hb.on(moved);
    ha.on(moved);
    await ctx.explore({ done: () => !!(st.movedA && st.movedB) });
    hb.lock(); ha.lock();
    await leave(ctx);
  });

  beat('arc-theorem', {
    learn: 'This is the *Arc Length Theorem*: an arc’s length is its share of the circumference, $\\ell = \\tfrac{m}{360} \\cdot 2\\pi r$.',
    teach: 'Arc Length Theorem: $\\ell = \\tfrac{m}{360} \\cdot 2\\pi r$.',
    ask: 'What does the Arc Length Theorem say?',
    answer: 'An arc that measures m° has length ℓ = (m/360) · 2πr: it is m/360 of the circle, so its length is m/360 of the circumference 2πr.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.count, ...S.hb.mobs, ...S.ha.mobs], 0.4));
    S.count = S.hb = S.ha = null;
    const card = (S.card = cardAt(ctx, 'Arc Length Theorem', 'An arc that measures $m^\\circ$ has length $\\ell = \\tfrac{m}{360} \\cdot 2\\pi r$.'));
    await ctx.play(frame(ctx, pbox(ctx), merge(S.read.inset(), card.inset()), 0.6));
    await ctx.play(AnimGroup([card.show(), tween(S.arc.L, 'm', P.m, 1), tween(S.arc.L, 'r', P.inches, 1)]));
  });

  // ================================================================== the bulldog (your turn)
  // our own small line-art bulldog, facing left, its collar at the rope's end; `at` is a function (it follows the rope), and
  // `shift` the dog's offset from that end
  function dogArt(ctx, at, shift) {
    const s = 1.9;
    const shape = [
      { pts: FIG.arcPts([0.55, -0.15], 1, 0, 360, 40).map(([x, y]) => [0.55 + (x - 0.55) * 0.95, -0.15 + (y + 0.15) * 0.5]), closed: true }, // body
      { pts: FIG.arcPts([-0.55, 0.35], 0.48, 0, 360, 32), closed: true },                                                                   // head
      { pts: [[-0.82, 0.72], [-0.7, 1.0], [-0.52, 0.8]] },                                                                                   // ear
      { pts: [[-1.0, 0.18], [-0.7, 0.1]] },                                                                                                  // jaw
      { pts: [[-0.1, -0.5], [-0.1, -0.95]] }, { pts: [[0.25, -0.62], [0.25, -1.0]] },                                                       // legs
      { pts: [[0.85, -0.62], [0.85, -1.0]] }, { pts: [[1.2, -0.5], [1.2, -0.95]] },
      { pts: [[1.48, 0.0], [1.75, 0.3]] },                                                                                                   // tail
    ];
    return shape.map((p) => {
      const local = p.pts.map(([x, y]) => [x * s, y * s]);
      const m = new PathMob(local, { closed: !!p.closed, stroke: K.white, width: 1.5, z: 11, join: 'round', cap: 'round' });
      m.addUpdater((mm) => { const c = at(), d = shift(); mm.pts = local.map(([x, y]) => [c[0] + x + d[0], c[1] + y + d[1]]); });
      return m;
    });
  }
  // where the rope runs: straight from the corner T, or bent around the shed's far corner (long) or top corner (wide)
  function ropePts(R) {
    const T = DOG.T, h = R.h;
    if (R.mode === 'long') { const c = DOG.parts[1].c; return [T, c, FIG.polar(c, DOG.parts[1].r, h)]; }
    if (R.mode === 'wide') { const c = DOG.parts[2].c; return [T, c, FIG.polar(c, DOG.parts[2].r, h)]; }
    return [T, FIG.polar(T, DOG.rope, h)];
  }
  // where the dog sits beside the rope's end: as the rope comes round onto a wall of the shed, the dog stays outside it
  // (right of the 12-foot wall's far end, above the 10-foot wall's top) instead of being drawn on the roof
  function dogShift(R) {
    const c01 = (x) => Math.min(1, Math.max(0, x));
    if (R.mode === 'long') return [0.3 + 1.9 * c01(R.h / 90), -0.45];
    if (R.mode === 'wide') { const t = 1 - c01(R.h / 30); return [0.3 + 0.6 * t, -0.45 + 2.4 * t]; }
    return [0.3, -0.45];
  }
  function dogFig(ctx) {
    const R = (S.rope = { mode: 'big', h: DOG.rest });
    const cur = (S.cur = { big: 90, long: 0, wide: 90 });
    const k = ctx.uiScale, w = lw(ctx);
    const [sw, sh] = DOG.shed;
    const f = { R, cur };
    f.shedFill = poly([[0, 0], [sw, 0], [sw, sh], [0, sh]], { stroke: 'none', width: 0, fill: K.muted, fillOpacity: 0.2, z: 2 });
    f.shed = poly([[0, 0], [sw, 0], [sw, sh], [0, sh]], { width: w, z: 6 });
    f.shedLab = words(ctx, 'shed', [sw / 2, sh / 2], K.white, { size: ctx.narrow ? 13 : 16 });
    f.lab12 = label(ctx, '12\\text{ ft}', [sw / 2, 0], K.white, { size: ctx.narrow ? 13 : 16, dy: 14 * k });
    f.lab10 = label(ctx, '10\\text{ ft}', [0, sh / 2], K.white, { size: ctx.narrow ? 13 : 16, dx: -26 * k });
    f.rope = open(ropePts(R), { stroke: K.gold, width: 2.5, z: 9 });
    f.rope.addUpdater((m) => { m.pts = ropePts(R); });
    f.knot = new Dot(DOG.T, { r: 4, style: { fill: K.gold, stroke: 'none' }, z: 10 });
    // the gold "15 ft" stays where the rope first lay, inside the big sector, beside that radius, through the sum: the 15 in
    // the equations links to it (beside the walls it would read as a length of the shed)
    f.ropeLab = label(ctx, '15\\text{ ft}', FIG.polar(DOG.T, 8.2, DOG.rest + 16), K.gold, { size: ctx.narrow ? 13 : 16 });
    f.dog = dogArt(ctx, () => { const p = ropePts(R); return p[p.length - 1]; }, () => dogShift(R));
    // what the dog can reach, violet: each sector grows from its first edge as the rope sweeps it
    const between = (p, a, b) => (Math.abs(b - a) < 0.01 ? [p.c, p.c, p.c] : FIG.sectorPts(p.c, p.r, Math.min(a, b), Math.max(a, b), 60));
    f.fills = DOG.parts.map((p) => {
      const first = p.id === 'wide' ? 90 : p.d0;
      const m = fill(between(p, first, cur[p.id]), { fillOpacity: 0.3 });
      m.addUpdater((mm) => { mm.pts = between(p, first, cur[p.id]); });
      return m;
    });
    // their angles, lavender: 270° at T, the two 90° corners
    f.angs = DOG.parts.map((p) => open(FIG.arcPts(p.c, p.id === 'big' ? 2.2 : 1.1, p.d0, p.d1, 48), { stroke: K.lav, width: 2.5, z: 8 }));
    f.ang270 = label(ctx, '270^\\circ', FIG.polar(DOG.T, 4.4, 210), K.lav, { size: ctx.narrow ? 13 : 16 });
    // the two 90° corners: each label up and to the right of its mark, inside its small sector
    f.ang90 = [DOG.parts[1], DOG.parts[2]].map((p) => label(ctx, '90^\\circ', p.c, K.lav, { size: ctx.narrow ? 13 : 16, dx: 22 * k, dy: -22 * k }));
    // 3 ft under the radius it labels (past the 12-foot wall, like "12 ft"), 5 ft past the arc above the top corner
    f.lab3 = label(ctx, '3\\text{ ft}', [DOG.parts[1].c[0] + DOG.parts[1].r / 2, 0], K.gold, { size: ctx.narrow ? 13 : 16, dy: 14 * k });
    f.lab5 = label(ctx, '5\\text{ ft}', FIG.polar(DOG.parts[2].c, 6.2, 55), K.gold, { size: ctx.narrow ? 13 : 16 });
    f.show = () => Succession([
      AnimGroup([FadeIn(f.shedFill, { runTime: 0.6 }), Create(f.shed, { runTime: 1 }), FadeIn(f.fills, { runTime: 0.1 })]),
      AnimGroup([Write(f.shedLab, { runTime: 0.4 }), Write(f.lab12, { runTime: 0.5 }), Write(f.lab10, { runTime: 0.5 })]),
      AnimGroup([FadeIn(f.knot, { runTime: 0.3 }), Create(f.rope, { runTime: 0.8 })]),
      AnimGroup([LaggedStart(f.dog.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.15 }), Write(f.ropeLab, { runTime: 0.5 })]),
    ]);
    return f;
  }
  // the rope swings (mode, from heading h0 to h1); a sweep also grows that part's violet sector
  const swing = (mode, h1, rt) => {
    const R = S.rope;
    let h0;
    return new E.Anim({ runTime: rt }, { begin: () => { R.mode = mode; h0 = R.h; }, update: (a) => { R.mode = mode; R.h = h0 + (h1 - h0) * a; }, finish: () => { R.mode = mode; R.h = h1; } });
  };
  const sweep = (id, from, to, rt) => {
    const R = S.rope, cur = S.cur;
    return new E.Anim({ runTime: rt, rateFunc: E.rate.linear }, {
      begin: () => { R.mode = id; cur[id] = from; R.h = from; },
      update: (a) => { R.mode = id; cur[id] = from + (to - from) * a; R.h = cur[id]; },
      finish: () => { R.mode = id; cur[id] = to; R.h = to; },
    });
  };
  // the whole reach once the rope sweeps; before that, the shed, the rope and the dog
  // the rope and the dog fade out, move (at the halfway point) and fade back in; ends in the moved state, also on a replay
  const blink = (mobs, move, rt) => {
    let moved = false;
    const op = (v) => mobs.forEach((m) => m.set({ opacity: v }));
    return new E.Anim({ runTime: rt }, {
      begin: () => { moved = false; },
      update: (a) => { if (a >= 0.5 && !moved) { moved = true; move(); } op(Math.abs(1 - 2 * a)); },
      finish: () => { move(); op(1); },
    });
  };
  const DOG_BOX = (ctx) => DOG.box;
  const DOG_NEAR = DOG.near;

  beat('bulldog', {
    learn: 'Seen from above: Dilcue’s bulldog is tied by a 15-foot rope to a corner of a shed 12 feet by 10 feet.',
    teach: 'A 15-foot rope tied at a shed’s corner.',
    ask: 'What does the picture show?',
    answer: 'A shed seen from above, 12 feet by 10 feet, and a bulldog on a 15-foot rope tied at one of its corners.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['15-foot', K.gold, 'text']]);
    ctx.say();
    frameNow(ctx, DOG_NEAR);
    const f = (S.dog = dogFig(ctx));
    await ctx.play(f.show());
  });

  const YT_SAY = {
    a557: 'Yes, about 557 square feet. The big sector is only part of it: the rope can also bend around two corners of the shed.',
    a530: '530 counts only three quarters of the circle with radius 15. But the rope can also bend around two corners of the shed.',
    a707: '707 is the whole circle with radius 15, but the shed blocks a quarter of it. And the rope can bend around its corners.',
  };
  beat('your-turn', {
    learn: 'Your turn. About how many square feet of ground can the dog reach, to the nearest square foot? Tap a box below.',
    teach: 'Tap the box with the area in reach.',
    ask: 'A bulldog on a 15-foot rope is tied at a corner of a 12-by-10-foot shed. About how much ground can it reach, to the nearest square foot?',
    answer: 'About 557 square feet: a 270° sector of radius 15 (168.75π), plus two 90° sectors where the rope bends around the shed’s corners, radius 3 (2.25π) and radius 5 (6.25π); 177.25π ≈ 557.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const f = S.dog;
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'a530', text: 'About 530 ft²' }, { id: 'a557', text: 'About 557 ft²' }, { id: 'a707', text: 'About 707 ft²' }],
      { markWrong: true });
    await ctx.play(frame(ctx, DOG_NEAR, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([w.show(), Indicate(f.dog, { scale: 1.2, runTime: 1 })]));
    const g = await ctx.ask(w, { default: 'a557' });
    say(ctx, YT_SAY[g] || YT_SAY.a557, 'About 557 square feet.');
    await ctx.play(w.reveal('a557'));
    S.opts = since(ctx, before);
    await ctx.wait(1.5); // time to read the reason; a quick second tap on Continue would count as a double click and be dropped
  });

  const big = DOG.parts[0], long = DOG.parts[1], wide = DOG.parts[2];
  const partTex = (p) => `\\tfrac{${tc(K.lav, String(p.m))}}{360}\\pi(${tc(K.gold, String(p.r))})^2 = ${FIG.num(p.pi)}\\pi`;
  beat('reach-big', {
    learn: 'With the rope pulled straight, the dog sweeps three quarters of a circle with radius 15: a 270° sector. The shed blocks the rest.',
    teach: 'Rope straight: a 270° sector, radius 15 feet.',
    ask: 'What can the dog reach with the rope pulled straight from the corner?',
    answer: 'A sector of radius 15 whose arc measures 270°: three quarters of the circle, since the shed fills the last quarter. Its area is (270/360)π(15)² = 168.75π.',
  }, async (ctx) => {
    tints(ctx, [['270°', K.lav, 'text'], ['15', K.gold, 'text']]);
    ctx.say();
    const f = S.dog;
    await ctx.play(fadeAll(S.opts, 0.4));
    S.opts = null;
    const q = (S.eq = eqsAt(ctx));
    q.add('big', partTex(big));
    await ctx.play(frame(ctx, DOG_BOX(ctx), q.inset(), 0.6));
    await ctx.play(swing('big', 90, 0.9));
    await ctx.play(sweep('big', big.d0, big.d1, 2.6));
    await ctx.play(AnimGroup([Create(f.angs[0], { runTime: 0.8 }), Write(f.ang270, { runTime: 0.6 })]));
    await ctx.play(q.show(['big']));
  });

  beat('reach-corners', {
    learn: 'Past the 12-foot wall, ${15 - 12 = 3}$ feet of rope swings a 90° sector; past the 10-foot wall, ${15 - 10 = 5}$ feet.',
    teach: 'Two 90° sectors, radii 3 and 5 feet.',
    ask: 'Where else can the dog reach, once the rope bends around a corner of the shed?',
    answer: 'Past the far corner of the 12-foot wall, 15 − 12 = 3 feet of rope sweeps a 90° sector; past the corner of the 10-foot wall, 15 − 10 = 5 feet sweeps another. Areas (90/360)π(3)² = 2.25π and (90/360)π(5)² = 6.25π.',
  }, async (ctx) => {
    tints(ctx, [['3', K.gold, 'tex'], ['5', K.gold, 'tex'], ['90°', K.lav, 'text']]);
    ctx.say();
    const f = S.dog, q = S.eq;
    q.add('long', partTex(long));
    q.add('wide', partTex(wide));
    await ctx.play(frame(ctx, DOG_BOX(ctx), q.inset(), 0.5));
    // past the corner at the end of the 12-foot wall
    await ctx.play(sweep('long', long.d0, long.d1, 1.3));
    await ctx.play(AnimGroup([Create(f.angs[1], { runTime: 0.5 }), Write(f.ang90[0], { runTime: 0.5 }), Write(f.lab3, { runTime: 0.5 }), q.show(['long'])]));
    // and past the corner at the end of the 10-foot wall
    await ctx.play(blink([f.rope, ...f.dog], () => { S.rope.mode = 'wide'; S.rope.h = 90; }, 0.6));
    await ctx.play(sweep('wide', 90, 0, 1.3));
    await ctx.play(AnimGroup([Create(f.angs[2], { runTime: 0.5 }), Write(f.ang90[1], { runTime: 0.5 }), Write(f.lab5, { runTime: 0.5 }), q.show(['wide'])]));
  });

  beat('your-turn-sum', {
    learn: 'Add the three sectors: $168.75\\pi + 2.25\\pi + 6.25\\pi = 177.25\\pi$, about 557 square feet.',
    teach: 'Three sectors: about 557 square feet.',
    ask: 'What is the total area the dog can reach?',
    answer: '168.75π + 2.25π + 6.25π = 177.25π ≈ 556.8, about 557 square feet.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const f = S.dog, q = S.eq;
    q.add('sum', '\\alpha =');
    q.add('total', `= ${FIG.num(DOG.totalPi)}\\pi \\approx ${DOG.answer}\\text{ ft}^2`);
    await ctx.play(frame(ctx, DOG_BOX(ctx), q.inset(), 0.5));
    // the rope and the dog have done their sweeping; the three regions are what count now
    await ctx.play(fadeAll([f.rope, ...f.dog], 0.4));
    await ctx.play(AnimGroup([q.show(['sum']), Indicate(f.fills, { scale: 1.02, runTime: 0.9 })]));
    // the three areas fly down from their lines into one sum
    await ctx.play(morphX(q, 'sum', `\\alpha = ${big.pi}\\pi + ${long.pi}\\pi + ${wide.pi}\\pi`, { ids: ['big', 'long', 'wide'], runTime: 1.4 }));
    await ctx.play(q.show(['total']));
  });

  // ================================================================== the pizza again (hook resolved)
  beat('resolve', {
    learn: 'So the slice gets $\\tfrac{1}{6}$ of everything: $\\tfrac{1}{6}$ of the pizza’s area, $24\\pi$ square inches, and $\\tfrac{1}{6}$ of its crust, $4\\pi$ inches.',
    teach: 'The slice: $\\tfrac{1}{6}$ of the area and of the crust.',
    ask: 'How does the 60° slice compare with the whole pizza?',
    answer: 'It is one sixth of it in every way: 24π ≈ 75.4 square inches of the 144π, and 4π ≈ 12.57 inches of the 24π inches of crust, because its arc is 60/360 = 1/6 of the circle.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('a', '\\alpha = 24\\pi \\approx 75.4\\text{ in}^2');
    q.add('l', '\\ell\\overgroup{AB} = 4\\pi \\approx 12.57\\text{ in}');
    q.add('note', '\\text{each } \\tfrac{1}{6} \\text{ of the whole pizza}', { color: K.muted });
    frameNow(ctx, pbox(ctx), q.inset());
    await ctx.play(cutPizza(ctx));
    const f = S.pz;
    await ctx.play(AnimGroup([FadeIn(f.sliceFill, { runTime: 0.7 }), q.show(['a'])]));
    await ctx.play(AnimGroup([Create(f.crust, { runTime: 0.9 }), q.show(['l'])]));
    await ctx.play(q.show(['note']));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A *sector* is the region cut off by one arc of a circle and the radii to that arc’s two ends.',
    'Sector Area Theorem: a sector whose arc measures $m^\\circ$ has area $\\tfrac{m}{360}\\pi r^2$.',
    'Arc Length Theorem: that arc has length $\\ell = \\tfrac{m}{360} \\cdot 2\\pi r$. Its measure $m$ is in degrees; its length $\\ell$ in inches, feet or other units.',
  ];
  beat('takeaway', {
    learn: 'Keep these: a sector or an arc of $m^\\circ$ is $\\tfrac{m}{360}$ of the whole circle, of its area or of its circumference.',
    teach: 'Takeaway: the share $\\tfrac{m}{360}$.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A sector is cut off by one arc of a circle and the radii to that arc’s two ends; a sector whose arc measures m° has area (m/360)πr²; the arc has length ℓ = (m/360) · 2πr; m is in degrees, ℓ in units of length.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    // on a wide stage the list is larger and lower, so it fills the stage instead of sitting small at the top
    S.keep = CH8.list(ctx.scene, KEEP, ctx.narrow ? { numbered: true, width: (ctx.size.w - 112) / ctx.uiScale }
      : { numbered: true, width: 640, size: 21, top: 0.2 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // a line with an arrowhead at each end
  function arrowLine(ctx, p, q, o = {}) {
    const d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]), u = [d[0] / L, d[1] / L], n = [-u[1], u[0]], s = 0.32;
    const head = (tip, dir) => open([[tip[0] - dir[0] * s + n[0] * s * 0.6, tip[1] - dir[1] * s + n[1] * s * 0.6], tip,
      [tip[0] - dir[0] * s - n[0] * s * 0.6, tip[1] - dir[1] * s - n[1] * s * 0.6]], { width: lw(ctx), z: 8 });
    return { line: seg(p, q, { width: lw(ctx), z: 8 }), heads: [head(q, u), head(p, [-u[0], -u[1]])], ...o };
  }
  beat('teaser', {
    learn: 'Next: geometry leaves the flat page. The flat shape is a plane, like the ground, and the line above never meets it. How else can they sit?',
    teach: 'Next: lines and planes in space.',
    ask: 'How can a line and a plane sit in space?',
    answer: 'The next chapter answers it: a line can run above a plane and never meet it (like a railing above the ground), cross it, or stand perpendicular to it.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    // on a phone the note wraps to two lines and hangs lower, so the box reaches further down
    frameNow(ctx, ctx.narrow ? [TEASER.box[0], TEASER.box[1] - 0.8, TEASER.box[2], TEASER.box[3]] : TEASER.box);
    const plane = poly(TEASER.plane, { width: lw(ctx), z: 6 });
    const a = arrowLine(ctx, TEASER.line[0], TEASER.line[1]);
    const note = words(ctx, TEASER.note_text, TEASER.note, K.muted, { width: ctx.narrow ? 260 : null, size: ctx.narrow ? 12 : 14, valign: 'top' });
    S.teaser = [plane, a.line, ...a.heads, note];
    await ctx.play(Create(plane, { runTime: 1 }));
    await ctx.play(AnimGroup([Create(a.line, { runTime: 0.9 }), ...a.heads.map((m) => Create(m, { runTime: 0.4 }))]));
    await ctx.play(Write(note, { runTime: 0.8 }));
  });

  root.LESSON = {
    title: 'Sectors and Arcs', beats,
    tint: [['\\alpha', K.peri], ['α', K.peri, 'text'], ['r', K.gold, 'tex'], ['m', K.lav, 'tex'], ['\\ell', K.pink], ['ℓ', K.pink, 'text'],
      ['c', K.pink, 'tex']],
  };
})(window);
