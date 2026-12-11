// "The Circumference and Area of a Circle": the opening quote, then the beats, written for someone meeting the topic for the
// first time: every figure is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (orbit) resets it, and every new picture starts from a cleared stage, so replaying the
// beats up to any step rebuilds the same picture. S.orbitGuess keeps the held guess (orbit-q), judged in resolve.
// Colors (figures.js): circles, polygons, points, N, M and π white; a radius r, a diameter d and lengths given as radii gold;
// a perimeter ρ and a circumference c pink; an area α violet. The learner's guess is yellow and the truth blue; green and red
// only mean right and wrong. Captions take the colors of what they name (tint), never more than three tinted symbols.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K;
  const { ORBIT, POLYS, TC, POOL, R3, YTFIG, PIZZA, STOPS } = FIG;
  const RAD = Math.PI / 180;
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
    const g = S.orbitGuess;
    reset();
    S.orbitGuess = g;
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
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || (ctx.narrow ? 15 : 18), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const tc = (color, tex) => `\\textcolor{${color}}{${tex}}`;
  const HALF = '\\tfrac{180^\\circ}{n}';
  // a circle (a closed path, drawn on counterclockwise from angle 0); r may be a function, followed live
  const circle = (c, r, o = {}) => {
    const R = typeof r === 'function' ? r : () => r;
    const m = poly(FIG.arcPts(c, R(), 0, 360, 128).slice(0, -1), Object.assign({ join: 'round', z: 5 }, o));
    if (typeof r === 'function') m.addUpdater(() => { m.pts = FIG.arcPts(c, R(), 0, 360, 128).slice(0, -1); });
    return m;
  };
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

  // ================================================================== the sun and the earth (hook)
  const OL = (ctx) => (ctx.narrow ? ORBIT.narrow : ORBIT.wide);
  const RADIUS_TEX = () => '\\begin{matrix}\\text{93 million}\\\\[-2pt]\\text{miles}\\end{matrix}';
  function orbitFig(ctx) {
    const L = OL(ctx), k = ctx.uiScale;
    const O = (S.orb = { a: 0 });
    const f = {};
    f.sun = circle([0, 0], L.sun, { width: lw(ctx), z: 6 });
    f.rays = Array.from({ length: 12 }, (_, i) => {
      const a = (15 + 30 * i) * RAD;
      return seg([L.ray[0] * Math.cos(a), L.ray[0] * Math.sin(a)], [L.ray[1] * Math.cos(a), L.ray[1] * Math.sin(a)], { width: 1.6, z: 6 });
    });
    f.sunLab = words(ctx, 'sun', [0, 0], K.white, { size: ctx.narrow ? 13 : 15 });
    f.path = circle([0, 0], L.R, { width: 1.6, dash: '7 7', z: 4 });
    f.rad = seg([0, 0], [L.R, 0], { stroke: K.gold, width: 3, z: 7 });
    f.radLab = label(ctx, RADIUS_TEX(ctx), [(L.ray[1] + L.R) / 2 - (ctx.narrow ? 0.25 : 0.15), 0], K.gold, { size: ctx.narrow ? 12 : 16, dy: (ctx.narrow ? -24 : -25) * k });
    const at = () => [L.R * Math.cos(O.a * RAD), L.R * Math.sin(O.a * RAD)];
    f.earth = new Dot(at(), { r: 7, style: { fill: K.white, stroke: 'none' }, z: 12 });
    f.earth.addUpdater(() => { f.earth.p = at(); });
    f.earthLab = Text('earth', { at, dx: (ctx.narrow ? -30 : 26) * k, dy: (ctx.narrow ? 20 : 14) * k, size: ctx.narrow ? 13 : 15, color: K.white, z: 16 });
    f.note = words(ctx, 'not to scale', L.note, K.muted, { size: small(ctx) });
    f.mobs = () => [f.sun, ...f.rays, f.sunLab, f.path, f.rad, f.radLab, f.earth, f.earthLab, f.note];
    f.show = () => Succession([
      AnimGroup([Create(f.sun, { runTime: 0.7 }), LaggedStart(f.rays.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.15 }), Write(f.sunLab, { runTime: 0.5 })]),
      Create(f.path, { runTime: 1.2 }),
      AnimGroup([FadeIn(f.earth, { runTime: 0.4 }), Write(f.earthLab, { runTime: 0.5 })]),
      Create(f.rad, { runTime: 0.6 }),
      AnimGroup([Write(f.radLab, { runTime: 0.8 }), Write(f.note, { runTime: 0.6 })]),
    ]);
    return f;
  }
  // the earth goes once around its path (angle 0 → 360), at an even speed
  const travel = (rt) => {
    const O = S.orb;
    return new E.Anim({ runTime: rt, rateFunc: E.rate.linear }, { begin: () => { O.a = 0; }, update: (a) => { O.a = 360 * a; }, finish: () => { O.a = 0; } });
  };
  // the sun sits on the label "sun": move the word under the sun
  const placeSunLab = (ctx, f) => { f.sunLab.at = [0, -(OL(ctx).ray[1] + 0.32)]; };

  beat('orbit', {
    learn: 'The earth circles the sun at a distance of about 93 million miles. Take its path to be a circle. How far does the earth travel in one year?',
    teach: 'Orbit radius: 93 million miles.',
    ask: 'How far does the earth travel in one year around the sun?',
    answer: 'We cannot say yet: its path is a circle of radius about 93 million miles, and we have no way to find the distance around a circle. The lesson builds one and comes back to the earth at the end.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    tints(ctx, [['93 million miles', K.gold, 'text']]);
    ctx.say();
    const L = OL(ctx);
    frameNow(ctx, L.box);
    const f = (S.o = orbitFig(ctx));
    placeSunLab(ctx, f);
    await ctx.play(f.show());
    await ctx.wait(0.3);
    await ctx.play(travel(4));
  });

  // ---------------------------------------------------------------- the held guess: a number line of millions of miles
  function mileLine(ctx) {
    const L = OL(ctx), before = new Set(ctx.scene.mobs);
    const nl = NL.line(ctx.scene, { y: L.line.y, at: L.line.at, unit: L.line.unit, span: ORBIT.span, arrows: false, ticks: { every: 100, label: 500 }, id: 'mi' });
    const unit = words(ctx, 'millions of miles', ORBIT.x(L, 0), K.muted, { size: small(ctx), align: 'left', dy: (ctx.narrow ? 58 : 40) * ctx.uiScale }); // on a phone, below the blue truth label
    return { nl, unit, show: () => AnimGroup([nl.show(), Write(unit, { runTime: 0.5 })]), mobs: () => [...since(ctx, before), unit] };
  }
  const mileMarker = (nl) => nl.marker({ id: 'orbit', range: ORBIT.span, snap: 1, start: 0, label: 'Your guess in millions of miles: slide along the line' });
  beat('orbit-q', {
    learn: 'Guess the length of one trip around the sun, in millions of miles: slide the gray dot along the number line. We check your guess at the end.',
    teach: 'Slide the gray dot to your guess.',
    ask: 'About how many millions of miles is one trip of the earth around the sun?',
    answer: 'Any estimate for now; the lesson works it out at the end: about 584 million miles.',
  }, async (ctx) => {
    ctx.say();
    const L = OL(ctx);
    S.line = mileLine(ctx);
    await ctx.play(frame(ctx, L.boxLine, {}, 0.8));
    await ctx.play(S.line.show());
    const w = mileMarker(S.line.nl);
    S.orbitGuess = await ctx.ask(w, { default: 600 });
    say(ctx, 'Your guess is saved. We check it at the end, once we can measure around a circle.', 'Guess saved; we check it at the end.');
    // the path the question is about pulses (this also keeps a quick second tap from counting as a double click)
    await ctx.play(Indicate(S.o.path, { scale: 1.03, runTime: 1.2 }));
    await ctx.wait(1);
  });

  // ================================================================== what does "the distance around" mean?
  // the circle of the tables: white, with a gold radius r (live, so the circle can grow and shrink later)
  function tableCircle(ctx) {
    const R = (S.R = { r: TC.r });
    const c = {};
    c.circle = circle([0, 0], () => R.r, { width: lw(ctx), z: 5 });
    c.rad = seg([0, 0], [0, TC.r], { stroke: K.gold, width: 2.5, z: 8 });
    c.rad.addUpdater(() => { c.rad.pts = [[0, 0], [0, R.r]]; });
    c.center = new Dot([0, 0], { r: 4, style: { fill: K.white, stroke: 'none' }, z: 9 });
    c.rLab = label(ctx, 'r', () => [TC.rLab[0], R.r / 2], K.gold, { size: ctx.narrow ? 16 : 19 });
    c.mobs = () => [c.circle, c.rad, c.center, c.rLab];
    c.show = () => Succession([Create(c.circle, { runTime: 1 }), AnimGroup([FadeIn(c.center, { runTime: 0.3 }), Create(c.rad, { runTime: 0.5 }), Write(c.rLab, { runTime: 0.5 })])]);
    return c;
  }
  beat('need', {
    learn: 'A perimeter adds up straight sides, but a circle has none. So what does “the distance around” a circle mean?',
    teach: 'Goal: the distance around a circle.',
    ask: 'Why can’t we find the distance around a circle the way we find a polygon’s perimeter?',
    answer: 'A perimeter adds up straight sides, and a circle has none. We first need to say what “the distance around” a circle means.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, TC.box);
    const c = (S.tc = tableCircle(ctx));
    await ctx.play(c.show());
    // the curved rim is what we want to measure
    await ctx.play(Indicate(c.circle, { scale: 1.04, runTime: 1 }));
  });

  const IDEA_SAY = {
    polys: 'Yes. We can find the perimeter of any regular polygon, and with more sides it hugs the circle more closely.',
    square: 'One square is a rough fit, and its gap never closes. Polygons inside, with more and more sides, fit more and more closely.',
    string: 'A string measures one circle roughly. We want an exact number for every circle, and polygons inside can give one.',
  };
  beat('idea', {
    learn: 'How could we pin down the distance around a circle with what we already know? Tap one of the boxes below.',
    teach: 'Tap the box with your method.',
    ask: 'How could we pin down the distance around a circle with what we already know?',
    answer: 'Fit regular polygons inside it, with more and more sides: we can find any regular polygon’s perimeter, and with more sides the polygon hugs the circle more closely.',
  }, async (ctx) => {
    ctx.say();
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'square', text: 'One square drawn around it' }, { id: 'polys', text: 'Polygons inside, with more and more sides' },
      { id: 'string', text: 'Wrap a string around it, then measure' }], { layout: ctx.narrow ? 'column' : 'row' });
    await ctx.play(frame(ctx, TC.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([w.show(), Indicate(S.tc.circle, { scale: 1.04, runTime: 1 })]));
    const g = await ctx.ask(w, { default: 'polys' });
    say(ctx, IDEA_SAY[g] || IDEA_SAY.polys, 'Use regular polygons inside the circle.');
    await ctx.play(w.reveal('polys'));
    S.opts = since(ctx, before);
    // a regular hexagon inside the circle, then one with 12 sides
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: TC.r, n: 6, width: lw(ctx), z: 6 }));
    await ctx.play(ng.show({ runTime: 1 }));
    await ctx.wait(0.3);
    await ctx.play(ng.toN(12, { runTime: 0.9 }));
  });

  // ================================================================== four inscribed polygons
  const PL = (ctx) => (ctx.narrow ? POLYS.narrow : POLYS.wide);
  function polysFig(ctx) {
    const L = PL(ctx);
    const f = { circles: [], polys: [], labs: [] };
    POLYS.ns.forEach((n, i) => {
      const c = L.c[i];
      f.circles.push(circle(c, L.R, { width: lw(ctx), z: 4 }));
      f.polys.push(poly(FIG.verts(c, L.R, n), { width: lw(ctx), z: 6 }));
      f.labs.push(label(ctx, `n = ${n}`, [c[0], c[1] + L.labDy], K.white, { size: ctx.narrow ? 14 : 16 }));
    });
    f.mobs = () => [...f.circles, ...f.polys, ...f.labs];
    f.show = () => LaggedStart(POLYS.ns.map((n, i) => Succession([Create(f.circles[i], { runTime: 0.6 }),
      AnimGroup([Create(f.polys[i], { runTime: 0.7 }), Write(f.labs[i], { runTime: 0.5 })])])), { lagRatio: 0.35 });
    return f;
  }
  beat('polygons', {
    learn: 'Regular polygons with 3, 6, 12 and 24 sides, each *inscribed* in a circle (every corner on it). More sides hug it closer.',
    teach: 'Inscribed polygons: 3, 6, 12 and 24 sides.',
    ask: 'What happens to an inscribed regular polygon as its number of sides grows?',
    answer: 'It lies closer and closer to its circle: the triangle leaves big gaps, the 24-sided polygon almost covers the circle.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, PL(ctx).box);
    const f = (S.pf = polysFig(ctx));
    await ctx.play(f.show());
  });

  const PER_SAY = {
    limit: 'Yes. Each polygon stays inside its circle and hugs it ever closer, so the perimeters close in on a limit: the distance around the circle.',
    grow: 'They do grow, but by less and less: each polygon stays inside its circle. So they close in on a limit, the distance around the circle.',
  };
  beat('perimeters-q', {
    learn: 'More sides make the pink perimeter longer. Does it grow without end, or close in on a limit? Tap a box below.',
    teach: 'Tap the box with what the perimeters do.',
    ask: 'As an inscribed regular polygon gets more and more sides, do the perimeters grow without end, or approach a limit? What limit?',
    answer: 'They approach a limit, the distance around the circle: each polygon stays inside its circle and hugs it ever closer, so the perimeters grow by less and less and close in on its length.',
  }, async (ctx) => {
    ctx.say();
    const L = PL(ctx), f = S.pf;
    S.traces = POLYS.ns.map((n, i) => poly(FIG.verts(L.c[i], L.R, n), { stroke: K.pink, width: 3, z: 7, join: 'round' }));
    await ctx.play(LaggedStart(S.traces.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'grow', text: 'Grow without end' }, { id: 'limit', text: 'Close in on a limit' }], { layout: 'row' });
    await ctx.play(frame(ctx, L.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'limit' });
    say(ctx, PER_SAY[g] || PER_SAY.limit, 'They close in on the distance around.');
    await ctx.play(w.reveal('limit'));
    S.opts = since(ctx, before);
    await ctx.play(Indicate([S.traces[3], f.circles[3]], { scale: 1.08, runTime: 1.1 }));
    await ctx.wait(1);
  });

  beat('circ-def', {
    learn: 'So we define the distance around: a circle’s *circumference* is the limit approached by the perimeters of its inscribed regular polygons.',
    teach: 'Circumference: limit of perimeters.',
    ask: 'What is the circumference of a circle?',
    answer: 'The limit approached by the perimeters of its inscribed regular polygons as the number of sides grows: the distance around the circle.',
  }, async (ctx) => {
    tints(ctx, [['circumference', K.pink, 'text']]);
    ctx.say();
    // the boxes and the pink perimeter traces fade, so the pink rims below stand alone
    await ctx.play(fadeAll([...S.opts, ...S.traces], 0.4));
    S.opts = S.traces = null;
    const card = (S.card = cardAt(ctx, 'Circumference', 'The *circumference* of a circle: the limit approached by the perimeters of its inscribed regular polygons.',
      { place: 'top', width: 560 }));
    await ctx.play(frame(ctx, PL(ctx).box, card.inset(), 0.7));
    await ctx.play(card.show());
    // the circles themselves turn pink: each one's circumference
    const L = PL(ctx);
    S.rims = L.c.map((c) => circle(c, L.R, { stroke: K.pink, width: 3, z: 8 }));
    await ctx.play(LaggedStart(S.rims.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.25 }));
  });

  // ================================================================== N settles down: c = 2πr
  beat('recall', {
    learn: 'Recall the Regular Polygon Perimeter Theorem: $\\rho = 2N r$, with $N = n\\sin\\tfrac{180^\\circ}{n}$. In one circle $r$ stays the same, so only $N$ changes with $n$.',
    teach: 'Recall: $\\rho = 2N r$, $N = n\\sin\\tfrac{180^\\circ}{n}$.',
    ask: 'What is the perimeter of a regular polygon with n sides and radius r?',
    answer: 'ρ = 2Nr, where N = n sin(180°/n): the Regular Polygon Perimeter Theorem. For one circle r stays the same, so only N changes as the number of sides grows.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('rho', '\\rho = 2 N r');
    q.add('N', `N = n \\sin ${HALF}`);
    frameNow(ctx, TC.box, q.inset());
    const c = (S.tc = tableCircle(ctx));
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: TC.r, n: 3, width: lw(ctx), color: K.pink, z: 6 }));
    await ctx.play(c.show());
    await ctx.play(ng.show({ runTime: 0.9 }));
    await ctx.play(q.show());
  });

  const NCOLS = () => [
    { id: 'n', head: '$n$', fmt: (v) => String(v) },
    { id: 'N', head: '$N$', fmt: (v) => FIG.cut(v, 5) },
  ];
  const N_DONE = 'All seven rows are in. N grows, but by less and less, and its first digits stop changing: it is settling down.';
  beat('table', {
    learn: 'Slide the white dot on the scale below to give the polygon more sides, and watch N in the table. A calculator gives each value.',
    teach: 'Slide the white dot to more and more sides.',
    ask: 'What are the values of N = n sin(180°/n) for 3, 6, 12, 24, 100, 1000 and 10000 sides?',
    answer: '2.59807…, 3.00000, 3.10582…, 3.13262…, 3.14107…, 3.14158…, 3.14159… (from a calculator or a table of sines).',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    st.seen = st.seen || [3];
    const ng = S.ng;
    await ctx.play(fadeAll(S.eq.mobs, 0.4));
    S.eq = null;
    const tb = (S.table = CH14.table(ctx.scene, { cols: NCOLS(), title: '$\\rho = 2Nr$', maxRows: 9, reserve: 9 }));
    const sl = (S.slider = CH14.slider(ctx.scene, { id: 'n', values: STOPS, start: 3, log: true, label: 'Slide to choose the number of sides n' }));
    S.count = words(ctx, 'rows: 1 of 7', [0, -TC.r - 0.4], K.muted, { size: ctx.narrow ? 13 : 15 });
    await ctx.play(frame(ctx, TC.box, merge(tb.inset(), sl.inset()), 0.6));
    await ctx.play(tb.addRow(FIG.NROW(3)));
    await ctx.play(AnimGroup([sl.show(), Write(S.count, { runTime: 0.5 })]));
    const rows = () => STOPS.filter((n) => st.seen.includes(n)).map(FIG.NROW);
    if (ctx.rebuilding) {
      st.seen = STOPS.slice();
      const v = st.n || 10000;
      ng.setN(v); sl.setDraft(v); sl.lock();
      tb.setRows(rows());
      S.count.setContent('rows: 7 of 7');
      say(ctx, N_DONE, 'All seven rows are filled.');
      return;
    }
    sl.on(({ value }) => {
      st.n = value;
      ctx.scene.play(ng.toN(value));
      if (!st.seen.includes(value)) {
        const top = Math.max(...st.seen);
        st.seen.push(value);
        if (value > top) ctx.scene.play(tb.addRow(FIG.NROW(value)));
        else tb.setRows(rows());
        S.count.setContent(`rows: ${st.seen.length} of 7`);
        if (st.seen.length === 7) say(ctx, N_DONE, 'All seven rows are filled.');
      }
      ctx.poke();
    });
    await ctx.explore({ done: () => st.seen.length >= 7 });
    sl.lock();
    await leave(ctx);
  });

  beat('pi-limit', {
    learn: 'N settles down, as we saw in the lesson on limits. It can be proved that its limit is π, which rounds to 3.1415926536.',
    teach: 'N approaches π.',
    ask: 'What is the limit of N = n sin(180°/n) as n grows?',
    answer: 'π, which rounded to ten places is 3.1415926536. The table only suggests it; it can be proved.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.slider.mobs, S.count], 0.5), S.ng.toN(10000, { runTime: 0.5 })]));
    S.slider = S.count = null;
    await ctx.play(frame(ctx, TC.box, S.table.inset(), 0.5));
    await ctx.play(S.table.limitLine('N', `\\pi \\approx ${FIG.PI10}`));
  });

  beat('c-2pir', {
    learn: 'The perimeters close in on the circumference, and N closes in on π. So the circumference is $c = 2\\pi r$.',
    teach: 'The circumference: $c = 2\\pi r$.',
    ask: 'Why is the circumference of a circle 2πr?',
    answer: 'The perimeters 2Nr of the inscribed polygons close in on the circumference, and N closes in on π, so the circumference is 2πr.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([...S.table.mobs, ...S.ng.mobs], 0.5));
    S.table = S.ng = null;
    const q = (S.eq = eqsAt(ctx));
    q.add('lim', 'N \\to \\pi');
    q.add('c', '\\rho = 2 N r');
    await ctx.play(frame(ctx, TC.box, q.inset(), 0.6));
    await ctx.play(q.show());
    await ctx.wait(0.3);
    // ρ becomes c, N fades, and π flies in from the line above
    await ctx.play(q.morph('c', 'c = 2 \\pi r', { extra: ['lim'], runTime: 1.3 }));
    // the circle traces pink: its circumference
    S.rim = circle([0, 0], () => S.R.r, { stroke: K.pink, width: 3, z: 6 });
    await ctx.play(Create(S.rim, { runTime: 1.2 }));
  });

  beat('c-theorem', {
    learn: 'This is the *Circumference Theorem*: a circle with radius $r$ has circumference $c = 2\\pi r$.',
    teach: 'Circumference Theorem: $c = 2\\pi r$.',
    ask: 'What does the Circumference Theorem say?',
    answer: 'A circle with radius r has circumference c = 2πr.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardAt(ctx, 'Circumference Theorem', 'A circle with radius $r$ has circumference ${c = 2\\pi r}$.'));
    await ctx.play(frame(ctx, TC.box, merge(S.eq.inset(), card.inset()), 0.6));
    await ctx.play(card.show());
    await ctx.play(Indicate(S.rim, { scale: 1.03, runTime: 1 }));
  });

  beat('c-over-2r', {
    learn: 'Is $c$ divided by some length the same for every circle? Divide both sides by 2r (division property of equality): ${\\tfrac{c}{2r} = \\pi}$.',
    teach: 'Divide both sides by $2r$.',
    ask: 'What equation do we get by dividing both sides of c = 2πr by 2r?',
    answer: 'c/(2r) = π, by the division property of equality: the circumference divided by twice the radius is π, the same number for every circle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.card.mobs, 0.4), frame(ctx, TC.box, S.eq.inset(), 0.6)]));
    S.card = null;
    await ctx.play(S.eq.morph('c', '\\dfrac{c}{2 r} = \\pi', { runTime: 1.3 }));
  });

  beat('c-over-d', {
    learn: 'Call the diameter $d$: it is two radii, so d = 2r. Substitute d for 2r: $\\tfrac{c}{d} = \\pi$, the circumference over the diameter.',
    teach: 'A diameter is two radii: $\\tfrac{c}{d} = \\pi$.',
    ask: 'What does d = 2r mean, and what is the circumference divided by the diameter?',
    answer: 'd names the diameter, which is made of two radii, so d = 2r. Substituting d for 2r (the substitution property) gives c/d = π: the ratio of a circle’s circumference to its diameter is π.',
  }, async (ctx) => {
    ctx.say();
    const R = S.R, k = ctx.uiScale;
    S.dia = seg([-TC.r, 0], [TC.r, 0], { stroke: K.gold, width: 2.5, z: 7 });
    S.dia.addUpdater(() => { S.dia.pts = [[-R.r, 0], [R.r, 0]]; });
    S.dLab = label(ctx, 'd', () => [-R.r / 2, 0], K.gold, { size: ctx.narrow ? 16 : 19, dy: 15 * k });
    await ctx.play(Create(S.dia, { runTime: 0.8 }));
    await ctx.play(Write(S.dLab, { runTime: 0.4 }));
    const q = S.eq;
    q.add('d', 'd = 2 r', { color: K.muted });
    await ctx.play(frame(ctx, TC.box, q.inset(), 0.4));
    await ctx.play(q.show(['d']));
    await ctx.wait(0.3);
    // 2r fades and d flies in from the line below
    await ctx.play(q.morph('c', '\\dfrac{c}{d} = \\pi', { extra: ['d'], runTime: 1.3 }));
  });

  const ratioRows = (R) => {
    const c = () => 2 * FIG.N(10000) * R.r;
    return [
      { id: 'd', label: 'd', value: () => 2 * R.r, dp: 2, color: K.gold },
      { id: 'c', label: 'c', value: c, dp: 2, color: K.pink },
      { id: 'q', label: '\\tfrac{c}{d}', value: () => c() / (2 * R.r), dp: 5, color: K.white },
    ];
  };
  const growR = (to, rt) => {
    const R = S.R;
    let from;
    return new E.Anim({ runTime: rt }, { begin: () => { from = R.r; }, update: (a) => { R.r = E.lerp(from, to, a); }, finish: () => { R.r = to; } });
  };
  beat('every-circle', {
    learn: 'Watch the circle shrink and grow. The diameter and the circumference change, but $c \\div d$ stays at π, for every circle.',
    teach: 'Any circle: $c \\div d = \\pi$.',
    ask: 'Does c ÷ d depend on the size of the circle?',
    answer: 'No. As the circle shrinks and grows, c and d change together and c ÷ d stays at π: every circle’s circumference is π times its diameter.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.eq.mobs, 0.4));
    S.eq = null;
    const rd = (S.read = CH7.readout(ctx.scene, ratioRows(S.R), { place: ctx.narrow ? 'top' : 'top-right' }));
    await ctx.play(frame(ctx, TC.box, rd.inset(), 0.5));
    await ctx.play(rd.show());
    // the readout is measured on a polygon with 10000 sides, as close to the circle as the tables went
    for (const r of TC.grow.slice(1)) {
      await ctx.wait(0.3);
      await ctx.play(growR(r, 1.8));
    }
    S.R.r = TC.r;
  });

  // ================================================================== the round pool
  function poolFig(ctx) {
    const P = POOL.fig, k = ctx.uiScale;
    const f = {};
    f.out = circle([0, 0], P.rOut, { width: lw(ctx), z: 5 });
    f.in = circle([0, 0], P.rIn, { width: 1.5, z: 5 });
    f.dia = seg([-P.rOut, 0], [P.rOut, 0], { stroke: K.gold, width: 2.5, z: 7 });
    f.dLab = label(ctx, '\\text{10 cubits}', P.dLab, K.gold, { size: ctx.narrow ? 14 : 17, dy: -4 * k });
    f.rim = circle([0, 0], P.rOut, { stroke: K.pink, width: 3, z: 6 });
    const a = P.cDeg * RAD, rr = P.rOut + P.cGap;
    f.cLab = label(ctx, '\\text{30 cubits}', [rr * Math.cos(a), rr * Math.sin(a)], K.pink, { size: ctx.narrow ? 14 : 17 });
    f.mobs = () => [f.out, f.in, f.dia, f.dLab, f.rim, f.cLab];
    return f;
  }
  beat('pool', {
    learn: 'The Bible describes a round bronze pool 10 cubits across, with a line of 30 cubits around it. A *cubit* is about the length of a forearm.',
    teach: 'Pool: 10 cubits across, 30 around.',
    ask: 'What does the old description of the round bronze pool give?',
    answer: 'Its distance across, 10 cubits (a diameter), and its distance around, 30 cubits (a circumference). A cubit is about the length of a forearm.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['10 cubits', K.gold, 'text'], ['30 cubits', K.pink, 'text']]);
    ctx.say();
    frameNow(ctx, POOL.fig.box);
    const f = (S.pool = poolFig(ctx));
    await ctx.play(AnimGroup([Create(f.out, { runTime: 1 }), Create(f.in, { runTime: 1 })]));
    await ctx.play(Create(f.dia, { runTime: 0.7 }));
    await ctx.play(Write(f.dLab, { runTime: 0.6 }));
    await ctx.play(Create(f.rim, { runTime: 1.2 }));
    await ctx.play(Write(f.cLab, { runTime: 0.6 }));
  });

  const POOL_SAY = {
    three: '3: $c \\div d = 30 \\div 10 = 3$, a rough value. With π itself, the pool would be about 31.4 cubits around.',
    p314: 'That is close to π itself, but these numbers give $c \\div d = 30 \\div 10 = 3$, a rough value of π.',
    p10: '10 is the distance across, the diameter. Around divided by across is 30 ÷ 10 = 3, a rough value of π.',
  };
  beat('pool-q', {
    learn: 'The circumference divided by the diameter is π. What value of π do the pool’s two numbers give? Tap a box below.',
    teach: 'Tap the box with the π these numbers give.',
    ask: 'What approximation of π follows from a pool 10 cubits across and 30 cubits around?',
    answer: '3: c ÷ d = 30 ÷ 10 = 3, a rough value. With π itself the pool would be about 10π ≈ 31.4 cubits around.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'p314', text: 'About 3.14' }, { id: 'p10', text: '10' }, { id: 'three', text: '3' }], { layout: 'row' });
    await ctx.play(frame(ctx, POOL.fig.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'three' });
    say(ctx, POOL_SAY[g] || POOL_SAY.three, '$30 \\div 10 = 3$: a rough value of π.');
    await ctx.play(w.reveal('three'));
    S.opts = since(ctx, before);
    const q = (S.eq = eqsAt(ctx));
    q.add('cd', '\\dfrac{c}{d} = \\pi');
    await ctx.play(frame(ctx, POOL.fig.box, merge(q.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(q.show(['cd']));
    await ctx.wait(0.3);
    // π fades, and 30 and 10 fly in from the pool's labels
    const f = S.pool;
    await ctx.play(morphX(q, 'cd', `\\dfrac{c}{d} = \\dfrac{${tc(K.pink, '30')}}{${tc(K.gold, '10')}} = 3`, { labels: [f.cLab, f.dLab], key: [['\\pi', null]], runTime: 1.3 }));
    q.add('pi', `${tc(K.gold, '10')}\\pi \\approx 31.4 \\text{ cubits}`, { color: K.muted });
    await ctx.play(frame(ctx, POOL.fig.box, merge(q.inset(), { bottom: w.inset().bottom }), 0.4));
    await ctx.play(q.show(['pi']));
  });

  // ================================================================== area: α = πr²
  beat('area-polys', {
    learn: 'Now area, shown in violet. With more sides, an inscribed polygon fills more of its circle, so its area comes closer to the circle’s area.',
    teach: 'The polygons fill more of their circles.',
    ask: 'What happens to the area of an inscribed regular polygon as its number of sides grows?',
    answer: 'It fills more and more of its circle, so its area comes closer and closer to the area of the circle.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = PL(ctx);
    frameNow(ctx, L.box);
    const f = (S.pf = polysFig(ctx));
    await ctx.play(f.show());
    S.fills = POLYS.ns.map((n, i) => poly(FIG.verts(L.c[i], L.R, n), { stroke: 'none', width: 0, fill: K.peri, fillOpacity: 0.4, z: 3 }));
    await ctx.play(LaggedStart(S.fills.map((m) => FadeIn(m, { runTime: 0.7 })), { lagRatio: 0.4 }));
  });

  beat('area-def', {
    learn: 'Just as for the circumference, we define a circle’s *area* as the limit approached by the areas of its inscribed regular polygons.',
    teach: 'Area of a circle: the limit of the areas.',
    ask: 'What is the area of a circle?',
    answer: 'The limit approached by the areas of its inscribed regular polygons as the number of sides grows.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardAt(ctx, 'Area of a circle', 'The *area* of a circle: the limit approached by the areas of its inscribed regular polygons.', { place: 'top', width: 560 }));
    await ctx.play(frame(ctx, PL(ctx).box, card.inset(), 0.7));
    await ctx.play(card.show());
    await ctx.play(Indicate(S.fills, { scale: 1.06, runTime: 1 }));
  });

  beat('area-recall', {
    learn: 'Recall the Regular Polygon Area Theorem: $\\alpha = M r^2$, with $M = n\\sin\\tfrac{180^\\circ}{n}\\cos\\tfrac{180^\\circ}{n}$. Again only $M$ changes with $n$.',
    teach: 'Recall: $\\alpha = M r^2$.',
    ask: 'What is the area of a regular polygon with n sides and radius r?',
    answer: 'α = Mr², where M = n sin(180°/n) cos(180°/n): the Regular Polygon Area Theorem. For one circle only M changes as the number of sides grows.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('a', '\\alpha = M r^2');
    q.add('M', `M = n \\sin ${HALF} \\cos ${HALF}`);
    frameNow(ctx, TC.box, q.inset());
    const c = (S.tc = tableCircle(ctx));
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: TC.r, n: 3, width: lw(ctx), fill: K.peri, fillOpacity: 0.4, z: 6 }));
    await ctx.play(c.show());
    await ctx.play(ng.show({ runTime: 0.9 }));
    await ctx.play(q.show());
  });

  const MCOLS = () => [
    { id: 'n', head: '$n$', fmt: (v) => String(v) },
    { id: 'M', head: '$M$', fmt: (v) => FIG.cut(v, 5) },
  ];
  const AREA_SAY = {
    pi: 'π. M climbs more slowly than N, but it settles at the same limit, π; this too can be proved.',
    twopi: 'The 2 belongs to the circumference, $2\\pi r$. M stays below π, and it can be proved that its limit is π itself.',
    none: 'M grows, but by less and less, and never passes π. It can be proved that its limit is π.',
  };
  beat('area-q', {
    learn: 'Before we fill the table: as n grows, what limit do you expect M to approach? Tap a box below.',
    teach: 'Tap the box with the limit of M.',
    ask: 'As the number of sides grows, what is the limit of M = n sin(180°/n) cos(180°/n)?',
    answer: 'π, the same limit as N: 1.29903…, 2.59807…, 3.00000, 3.10582…, 3.13952…, 3.14157…, 3.14159…. M climbs more slowly than N but settles at π; the table suggests it, and it can be proved.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.eq.mobs, 0.4));
    S.eq = null;
    const tb = (S.table = CH14.table(ctx.scene, { cols: MCOLS(), title: '$\\alpha = Mr^2$', maxRows: 9, reserve: 9 }));
    await ctx.play(tb.show());
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'twopi', text: '2π' }, { id: 'none', text: 'It keeps growing' }, { id: 'pi', text: 'π, like N' }], { layout: 'row' });
    await ctx.play(frame(ctx, TC.box, merge(tb.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'pi' });
    say(ctx, AREA_SAY[g] || AREA_SAY.pi, 'M approaches π.');
    await ctx.play(w.reveal('pi'));
    S.opts = since(ctx, before);
    // the polygon gains sides while the column fills
    await ctx.play(tb.addRow(FIG.MROW(3)));
    for (const n of STOPS.slice(1)) await ctx.play(AnimGroup([S.ng.toN(n, { runTime: 0.5 }), tb.addRow(FIG.MROW(n), { runTime: 0.5 })]));
    await ctx.play(tb.limitLine('M', `\\pi \\approx ${FIG.PI10}`));
  });

  beat('pir2', {
    learn: 'The areas $M r^2$ close in on the circle’s area, and M closes in on π. So the area of a circle is $\\pi r^2$.',
    teach: 'The area: $\\alpha = \\pi r^2$.',
    ask: 'Why is the area of a circle πr²?',
    answer: 'The areas Mr² of the inscribed polygons close in on the circle’s area, and M closes in on π, so the area is πr².',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([...S.table.mobs, ...S.opts, ...S.ng.mobs], 0.5));
    S.table = S.opts = S.ng = null;
    const q = (S.eq = eqsAt(ctx));
    q.add('lim', 'M \\to \\pi');
    q.add('a', '\\alpha = M r^2');
    await ctx.play(frame(ctx, TC.box, q.inset(), 0.6));
    await ctx.play(q.show());
    await ctx.wait(0.3);
    // M fades, and π flies in from the line above
    await ctx.play(q.morph('a', '\\alpha = \\pi r^2', { extra: ['lim'], runTime: 1.3 }));
    S.disk = circle([0, 0], TC.r, { stroke: 'none', width: 0, fill: K.peri, fillOpacity: 0.4, z: 3 });
    await ctx.play(FadeIn(S.disk, { runTime: 0.8 }));
  });

  beat('area-theorem', {
    learn: 'This is the *Circle Area Theorem*: a circle with radius $r$ has area $\\alpha = \\pi r^2$. One number, π, ties both theorems to the radius.',
    teach: 'Circle Area Theorem: $\\alpha = \\pi r^2$.',
    ask: 'What does the Circle Area Theorem say?',
    answer: 'A circle with radius r has area α = πr². The same number π appears in the circumference, c = 2πr.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardAt(ctx, 'Circle Area Theorem', 'A circle with radius $r$ has area $\\alpha = \\pi r^2$.'));
    await ctx.play(frame(ctx, TC.box, merge(S.eq.inset(), card.inset()), 0.6));
    await ctx.play(card.show());
    await ctx.play(Indicate(S.disk, { scale: 1.04, runTime: 1 }));
  });

  // ================================================================== π itself
  const PI_BOX = [-4, -3.2, 4, 3];
  const DIGIT_ROWS = (() => {
    const d = FIG.PI_DIGITS.slice(2);
    return [`3.${d.slice(0, 10)}\\;${d.slice(10, 20)}`, `${d.slice(20, 30)}\\;${d.slice(30, 40)}`, `${d.slice(40, 50)}\\;${d.slice(50, 60)}\\ldots`];
  })();
  const PI_BIG = (ctx) => ({ size: ctx.narrow ? 26 : 34 });
  beat('pi-digits', {
    learn: 'π is *irrational*: no fraction of whole numbers equals it, so its decimals never end and never repeat.',
    teach: 'π is irrational: its decimals never end.',
    ask: 'What kind of number is π?',
    answer: 'Irrational: no fraction of whole numbers equals it (22/7 is only close), so its decimals never end and never repeat: 3.14159265358979323846….',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, PI_BOX);
    S.pi = label(ctx, '\\pi', [0, 1.7], K.white, PI_BIG(ctx));
    await ctx.play(Write(S.pi, { runTime: 0.8 }));
    // its exact digits, in groups of ten, fading out: they never end
    S.digits = DIGIT_ROWS.map((tex, i) => label(ctx, tex, [0, 0.1 - 1.05 * i], K.muted, { size: ctx.narrow ? 15 : 18 }));
    S.digits.forEach((m, i) => { m.style.opacity = [0.95, 0.6, 0.3][i]; });
    await ctx.play(LaggedStart(S.digits.map((m) => Write(m, { runTime: 1.2 })), { lagRatio: 0.7 }));
  });

  beat('pi-rounded', {
    learn: 'Computers have found over 29 million decimal places. Rounded to ten places (the next digit is 8), ${\\pi \\approx 3.1415926536}$.',
    teach: 'Rounded: π ≈ 3.1415926536.',
    ask: 'What is π rounded to ten decimal places?',
    answer: '3.1415926536: the tenth place is 5 and the next digit is 8, so the 5 rounds up to 6. Computers have found more than 29 million decimal places.',
  }, async (ctx) => {
    ctx.say();
    // π gains its rounded value; ≈ says it is not exact
    const to = label(ctx, `\\pi \\approx ${FIG.PI10}`, [0, 1.7], K.white, PI_BIG(ctx));
    await ctx.play(TransformMatchingTex(S.pi, to, { runTime: 1.2 }));
    S.pi = to;
  });

  // ================================================================== a circle with radius 3
  function r3Fig(ctx) {
    const f = {};
    f.circle = circle(R3.O, R3.r, { width: lw(ctx), z: 5 });
    f.oa = seg(R3.O, R3.A, { stroke: K.gold, width: 2.5, z: 7 });
    f.dots = [R3.O, R3.A].map((p) => new Dot(p, { r: 4.5, style: { fill: K.white, stroke: 'none' }, z: 9 }));
    f.names = [label(ctx, 'O', R3.O, K.white, { size: ctx.narrow ? 16 : 19, dx: -14 * ctx.uiScale, dy: 14 * ctx.uiScale }),
      label(ctx, 'A', R3.A, K.white, { size: ctx.narrow ? 16 : 19, dx: 16 * ctx.uiScale, dy: 0 })];
    f.rLab = label(ctx, '3', R3.rLab, K.gold, { size: ctx.narrow ? 16 : 19 });
    f.mobs = () => [f.circle, f.oa, ...f.dots, ...f.names, f.rLab];
    f.show = () => Succession([Create(f.circle, { runTime: 1 }), AnimGroup([FadeIn(f.dots, { runTime: 0.3 }), Write(f.names, { runTime: 0.4 })]),
      Create(f.oa, { runTime: 0.5 }), Write(f.rLab, { runTime: 0.4 })]);
    return f;
  }
  beat('radius-3', {
    learn: `Radius $\\overline{OA}$ is 3, so the circumference is \${c = 2\\pi(${tc(K.gold, '3')}) = 6\\pi}$. Leaving π as a symbol, *in terms of π*, keeps the answer exact.`,
    teach: `Radius 3: \${c = 2\\pi(${tc(K.gold, '3')}) = 6\\pi}$.`,
    ask: 'What is the circumference of a circle with radius 3, in terms of π?',
    answer: 'c = 2πr = 2π(3) = 6π. Leaving π as a symbol (“in terms of π”) keeps the answer exact; 6π is about 18.85.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['\\overline{OA}', K.gold]]);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('c', 'c = 2 \\pi r');
    frameNow(ctx, R3.box, q.inset());
    const f = (S.r3 = r3Fig(ctx));
    await ctx.play(f.show());
    await ctx.play(q.show());
    await ctx.wait(0.3);
    // r fades, and the gold 3 flies in from the radius
    await ctx.play(morphX(q, 'c', `c = 2 \\pi (${tc(K.gold, '3')}) = 6 \\pi`, { labels: [f.rLab], key: [['r', null]], runTime: 1.3 }));
    S.rim = circle(R3.O, R3.r, { stroke: K.pink, width: 3, z: 6 });
    await ctx.play(Create(S.rim, { runTime: 1.2 }));
  });

  beat('radius-3-area', {
    learn: `Its area is \${\\alpha = \\pi(${tc(K.gold, '3')})^2 = 9\\pi}$. Square the radius first, since $3^2 = 9$, then multiply by π.`,
    teach: `Area: \${\\alpha = \\pi(${tc(K.gold, '3')})^2 = 9\\pi}$`,
    ask: 'What is the area of a circle with radius 3, in terms of π?',
    answer: 'α = πr² = π(3)² = 9π (about 28.27). Square the radius first, then multiply by π: not (3π)², which is 9π².',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const q = S.eq;
    q.add('a', '\\alpha = \\pi r^2');
    await ctx.play(frame(ctx, R3.box, q.inset(), 0.4));
    await ctx.play(q.show(['a']));
    await ctx.wait(0.3);
    await ctx.play(morphX(q, 'a', `\\alpha = \\pi (${tc(K.gold, '3')})^2 = 9 \\pi`, { labels: [S.r3.rLab], key: [['r', null]], runTime: 1.3 }));
    S.disk = circle(R3.O, R3.r, { stroke: 'none', width: 0, fill: K.peri, fillOpacity: 0.4, z: 3 });
    await ctx.play(FadeIn(S.disk, { runTime: 0.8 }));
  });

  // ================================================================== your turn: radii 6 and 8
  const YL = (ctx) => (ctx.narrow ? YTFIG.narrow : YTFIG.wide);
  function ytFig(ctx) {
    const L = YL(ctx), k = ctx.uiScale;
    const f = { mobs: [] };
    for (const [key, n] of [['a', 6], ['b', 8]]) {
      const { c, R } = L[key];
      const disk = circle(c, R, { stroke: 'none', width: 0, fill: K.peri, fillOpacity: 0.4, z: 3 });
      const rim = circle(c, R, { width: lw(ctx), z: 5 });
      const rad = seg(c, [c[0] + R, c[1]], { stroke: K.gold, width: 2.5, z: 7 });
      const lab = label(ctx, String(n), [c[0] + R / 2, c[1]], K.gold, { size: ctx.narrow ? 16 : 19, dy: -14 * k });
      f[key] = { disk, rim, rad, lab };
      f.mobs.push(disk, rim, rad, lab);
    }
    // the circles first (outlines, radii); their areas fill in after the guess
    f.show = () => LaggedStart(['a', 'b'].map((key) => Succession([Create(f[key].rim, { runTime: 0.8 }),
      AnimGroup([Create(f[key].rad, { runTime: 0.4 }), Write(f[key].lab, { runTime: 0.4 })])])), { lagRatio: 0.5 });
    f.fill = () => LaggedStart(['a', 'b'].map((key) => FadeIn(f[key].disk, { runTime: 0.6 })), { lagRatio: 0.5 });
    return f;
  }
  // each formula is one braced KaTeX group, so a ratio such as 9 : 16 never breaks across lines
  const YT_SAY = {
    r916: 'Yes, ${9 : 16}$. The areas are $36\\pi$ and $64\\pi$, and ${36 : 64 = 9 : 16}$.',
    r34: '${3 : 4}$ compares the radii, and the circumferences too. But area grows with the square of the radius: ${36\\pi : 64\\pi = 9 : 16}$.',
    r2764: 'That cubes the radii. Area grows with the square of the radius: ${\\pi(6)^2 = 36\\pi}$ and ${\\pi(8)^2 = 64\\pi}$, so ${9 : 16}$.',
  };
  beat('your-turn', {
    learn: 'Your turn. Two circles have radii 6 and 8. What is the ratio of their areas? Tap a box below.',
    teach: 'Tap the box with the ratio of the areas.',
    ask: 'Two circles have radii 6 and 8. What is the ratio of their areas?',
    answer: '9 : 16. The areas are π(6)² = 36π and π(8)² = 64π, and 36π : 64π = 36 : 64 = 9 : 16. (3 : 4 is the ratio of the radii and of the circumferences.)',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['6', K.gold], ['8', K.gold]]); // the radii, gold like the figure's labels (36 and 64 stay white: whole tokens only)
    ctx.say();
    const L = YL(ctx);
    S.card = CH8.card(ctx.scene, { text: 'Two circles have radii 6 and 8.', place: 'top', width: ctx.narrow ? undefined : 360 });
    const f = (S.yt = ytFig(ctx)); // the two circles, to scale
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'r34', text: '3 : 4' }, { id: 'r916', text: '9 : 16' }, { id: 'r2764', text: '27 : 64' }], { layout: 'row', markWrong: true });
    frameNow(ctx, L.box, merge(S.card.inset(), { bottom: w.inset().bottom }));
    await ctx.play(S.card.show());
    await ctx.play(f.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r916' });
    say(ctx, YT_SAY[g] || YT_SAY.r916, 'The areas compare as 9 : 16.');
    await ctx.play(w.reveal('r916'));
    S.opts = since(ctx, before).filter((m) => !f.mobs.includes(m));
    await ctx.play(f.fill());
    await ctx.wait(1.5); // time to read the reason; a quick second tap on Continue would count as a double click and be dropped
  });

  beat('your-turn-why', {
    learn: 'Circumferences compare like the radii, 3 : 4; areas like their squares, 9 : 16, as the Area Ratio Theorem says for similar polygons.',
    teach: 'Circumferences 3 : 4; areas 9 : 16.',
    ask: 'Why do the areas compare as 9 : 16 when the radii compare as 3 : 4?',
    answer: 'Each area is π times the radius squared, so π cancels and the squares remain: 36 : 64 = 9 : 16. The circumferences, 2π times the radius, compare like the radii: 12π : 16π = 3 : 4. As with similar polygons (the Area Ratio Theorem), areas go with the square of the ratio.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([...S.opts, ...S.card.mobs], 0.4));
    S.opts = S.card = null;
    const q = (S.eq = eqsAt(ctx));
    const six = tc(K.gold, '6'), eight = tc(K.gold, '8');
    q.add('ar', `\\pi \\cdot ${six}^2 : \\pi \\cdot ${eight}^2 = 36\\pi : 64\\pi`);
    q.add('ci', `2\\pi \\cdot ${six} : 2\\pi \\cdot ${eight} = 3 : 4`, { color: K.pink });
    await ctx.play(frame(ctx, YL(ctx).box, q.inset(), 0.6));
    await ctx.play(q.show(['ar']));
    await ctx.wait(0.3);
    // the π's cancel and fade; = 9 : 16 fades in
    await ctx.play(q.morph('ar', `\\pi \\cdot ${six}^2 : \\pi \\cdot ${eight}^2 = 36 : 64 = 9 : 16`, { runTime: 1.3 }));
    await ctx.play(q.show(['ci']));
  });

  // ================================================================== the earth again (hook resolved)
  const RES_CLOSE = 'Your guess was close: $2\\pi(93\\text{ million})$ is about 584 million miles a year, some 1.6 million miles each day.';
  const RES_FAR = 'One trip is $c = 2\\pi(93\\text{ million}) \\approx 584$ million miles a year, about 1.6 million miles a day. Compare that with your guess.';
  beat('resolve', {
    learn: RES_FAR,
    teach: 'About 584 million miles a year.',
    ask: 'How far does the earth travel in one year around the sun?',
    answer: 'c = 2πr = 2π(93 million) ≈ 584 million miles a year; divided by 365 days, about 1.6 million miles a day.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['93\\text{ million}', K.gold, 'tex']]);
    const g = S.orbitGuess === undefined ? 600 : S.orbitGuess;
    say(ctx, Math.abs(g - ORBIT.truth) <= ORBIT.tol ? RES_CLOSE : RES_FAR, 'About 584 million miles a year.');
    const L = OL(ctx);
    const q = (S.eq = eqsAt(ctx));
    q.add('c', 'c = 2 \\pi r');
    frameNow(ctx, L.boxLine, q.inset());
    const f = (S.o = orbitFig(ctx));
    placeSunLab(ctx, f);
    await ctx.play(f.show());
    S.line = mileLine(ctx);
    await ctx.play(S.line.show());
    const w = (S.mark = mileMarker(S.line.nl));
    w.setDraft(g);
    w.lock();
    await ctx.play(q.show(['c']));
    await ctx.wait(0.3);
    // r fades, and "93 million" flies in from the gold radius
    await ctx.play(morphX(q, 'c', `c = 2 \\pi (${tc(K.gold, '93\\text{ million}')})`, { labels: [f.radLab], key: [['r', null]], runTime: 1.4 }));
    q.add('v', '\\approx 584 \\text{ million miles}');
    await ctx.play(frame(ctx, L.boxLine, q.inset(), 0.4));
    await ctx.play(q.show(['v']));
    // one trip around: the earth traces its path pink
    S.trace = circle([0, 0], L.R, { stroke: K.pink, width: 3, z: 5 });
    await ctx.play(AnimGroup([travel(3.5), Create(S.trace, { runTime: 3.5, rateFunc: E.rate.linear })]));
    await ctx.play(w.reveal(ORBIT.truth, { tol: ORBIT.tol }));
    q.add('day', '\\div 365 \\approx 1.6 \\text{ million miles a day}', { color: K.muted });
    await ctx.play(frame(ctx, L.boxLine, q.inset(), 0.4));
    await ctx.play(q.show(['day']));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A circle’s *circumference* and *area* are limits: of the perimeters and of the areas of its inscribed regular polygons.',
    'Circumference Theorem: ${c = 2\\pi r}$, so ${\\tfrac{c}{d} = \\pi}$ for every circle.',
    'Circle Area Theorem: ${\\alpha = \\pi r^2}$. So areas of circles compare like the squares of their radii.',
  ];
  beat('takeaway', {
    learn: 'Keep these: a circle’s measures are limits of its polygons’ measures, and both theorems rest on π.',
    teach: 'Takeaway: both theorems use π.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A circle’s circumference and area are the limits of the perimeters and the areas of its inscribed regular polygons; c = 2πr, so c/d = π for every circle; α = πr², so areas of circles compare like the squares of their radii.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    // on a wide stage the list is larger and lower, so it fills the stage instead of sitting small at the top
    S.keep = CH8.list(ctx.scene, KEEP, ctx.narrow ? { numbered: true, width: (ctx.size.w - 112) / ctx.uiScale }
      : { numbered: true, width: 640, size: 21, top: 0.2 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // the pizza: a round outline cut into one slice (60° to 120°) and the rest
  function pizzaFig(ctx) {
    const P = PIZZA, [a0, a1] = P.slice;
    const sector = (d0, d1, r) => [[0, 0], ...FIG.arcPts([0, 0], r, d0, d1, 64)];
    const f = {};
    f.rest = poly(sector(a1, a0 + 360, P.R), { width: lw(ctx), z: 5, join: 'round' });
    f.slice = poly(sector(a0, a1, P.R), { width: lw(ctx), z: 6, join: 'round' });
    f.mobs = () => [f.rest, f.slice];
    return f;
  }
  beat('teaser', {
    learn: 'Next: a pizza and one slice of it. How much of the pizza’s area, and how much of its curved edge, does one slice get?',
    teach: 'Next: sectors and arcs.',
    ask: 'How much of a round pizza’s area, and of its curved edge, does one slice get?',
    answer: 'The next lesson answers it: a slice is a sector of the circle, and its share is set by its angle.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, PIZZA.box);
    const f = (S.pizza = pizzaFig(ctx));
    await ctx.play(AnimGroup([Create(f.rest, { runTime: 1.2 }), Create(f.slice, { runTime: 0.5 })]));
    await ctx.wait(0.3);
    const lift = (m) => { let p0; return new E.Anim({ runTime: 1 }, { begin: () => { p0 = m.pts.map((p) => p.slice()); }, update: (a) => { m.pts = p0.map(([x, y]) => [x, y + PIZZA.pull * a]); }, finish: () => { m.pts = p0.map(([x, y]) => [x, y + PIZZA.pull]); } }); };
    await ctx.play(lift(f.slice));
  });

  root.LESSON = {
    title: 'The Circumference and Area of a Circle', beats,
    tint: [['c', K.pink, 'tex'], ['\\rho', K.pink], ['ρ', K.pink, 'text'], ['r', K.gold, 'tex'], ['d', K.gold, 'tex'],
      ['\\alpha', K.peri], ['α', K.peri, 'text']],
  };
})(window);
