// "The Protractor Postulate": the opening quote, then 46 beats, one idea each. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (landing) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors: ray coordinates teal, angle measures gold, the plane's altitude periwinkle, protractor bands gray, rays white;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): a coordinate drawn teal or a measure drawn gold is that
// color in the words while its picture is up, never more than three tinted names in one caption.
// Rewritten lines move their symbols (TransformMatchingTex): the coordinates fly down into the subtraction, the bars close
// around 20 − 90, |a − b| flies from the Protractor Postulate to the Ruler Postulate, 42′ and 30′ fly into their answers.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, TransformMatchingTex, tween } = E;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', meas: '#f0ac5f', alt: '#8c93f5', guess: '#ffff00', truth: '#58c4dd' };
  const RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote
  beats[0].guide.learn = 'In plain words: rays that start at one point can be numbered so that subtracting two numbers gives the angle between them.';

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the rest
  // off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays always agree.
  const TT = {
    three: [['3°', K.meas, 'text']],
    ten: [['10°', K.meas, 'text']],
    ab: [['50', K.coord, 'text'], ['160', K.coord, 'text']],
    m110: [['110°', K.meas, 'text']],
    c110: [['110', K.coord, 'text']],            // 110 as a coordinate: the other side once the 0 sits on one side
    sym: [['∡AOB', K.meas, 'text']],
    cd: [['20', K.coord, 'text'], ['90', K.coord, 'text']],
    cod: [['\\measuredangle COD', K.meas, 'tex'], ['70^\\circ', K.meas, 'tex'], ['∡COD', K.meas, 'text'], ['70°', K.meas, 'text']],
    four: [['\\measuredangle AOB', K.meas, 'tex'], ['a', K.coord, 'tex'], ['b', K.coord, 'tex']],
    xy: [['40°', K.meas, 'text'], ['55°', K.meas, 'text']],
    min: [['1′', K.meas, 'text']],
    sec: [['1″', K.meas, 'text']],
    dec: [['20.7°', K.meas, 'text']],
    sliver: [['0.7', K.meas, 'text']],
    conv: [['20°42′', K.meas, 'text']],
    half: [['9°30′', K.meas, 'text'], ['9.5°', K.meas, 'text']],
    fifteen: [['15°', K.meas, 'text']],
    teal3: [['3', K.coord, 'text']],
    read15: [['15', K.coord, 'text']],
    alt: [['0.21', K.alt, 'text']],
    end: [['180', K.coord, 'text'], ['70', K.coord, 'text']],
    // the live coordinates of a turned protractor (turn): listed here so the next step's tints() clears them
    turned: [...new Set(Array.from({ length: 15 }, (_, k) => [String(110 + 5 * k), String(5 * k)]).flat())].map((c) => [c, K.coord, 'text']),
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...ALLT.filter(([p]) => !keep.has(p)).map(([p]) => [p, null]), ...on]);
  }

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const co = (s) => tc(K.coord, s);   // a coordinate
  const gd = (s) => tc(K.meas, s);    // a measure
  const al = (s) => tc(K.alt, s);     // the altitude
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;
  const kids = (...ms) => E.members(ms.flat(Infinity)).filter(hasKid);
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const pad = (ctx) => (ctx.narrow ? 10 : 16);
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const rowY = (ctx, k = 0) => ctx.insets.top + (18 + 28 * k) * ctx.uiScale;
  // Math beside a figure: a column on the right of a wide stage, rows at the top of a narrow one (or when `top` asks for it).
  const sideW = (ctx) => Math.min(ctx.size.w * 0.36, 340 * ctx.uiScale);
  const hudPos = (ctx, k = 0, top = false, rows = 2) => {
    if (ctx.narrow || top) return [centerX(ctx), rowY(ctx, k)];
    const edge = ctx.size.w - ctx.insets.right, y0 = ctx.insets.top + (ctx.size.h - ctx.insets.top - ctx.insets.bottom) / 2;
    return [edge - sideW(ctx) / 2 - 6, y0 + (k - (rows - 1) / 2) * 40 * ctx.uiScale];
  };
  const eqIns = (ctx) => sideIns(ctx, ctx.narrow ? 104 : 66);
  const sideIns = (ctx, h = 66) => (ctx.narrow ? { top: Math.ceil(h * ctx.uiScale) } : { right: Math.ceil(sideW(ctx)) });
  const tag = (ctx, at, tex, color, dy, o = {}) => new Label(tex, Object.assign({ at, dy: dy * ctx.uiScale, size: ctx.narrow ? 16 : 18, color, z: 25 }, o));
  const whiteDot = (p, r = 5) => new Dot(p, { r, style: { fill: K.text, stroke: 'none' }, z: 15 });
  const polar = AN.polar;
  // number a protractor of radius 4 every 10 degrees when it is big enough on screen, otherwise every 30
  const lstep = (camS) => (4 * camS >= 200 ? 10 : 30);

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null; S.line = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  function fitTex(tex, ctx, size, maxW) {
    let px = size;
    while (px > 11 && W.measure(tex, { tex: true, size: px * ctx.uiScale }).w > maxW) px -= 1;
    return px;
  }
  // one HUD line of math in the top row; the previous line fades as the new one writes
  async function sayLine(ctx, tex, o = {}) {
    const old = S.line;
    const px = fitTex(tex, ctx, ctx.narrow ? 18 : (o.size || 21), ctx.narrow || o.top ? stageW(ctx) : sideW(ctx) - 20);
    const at = hudPos(ctx, o.row || 0, o.top, o.rows || 1);
    const lab = M(tex, [at[0], at[1] + (o.dy || 0)], { size: px });
    S.line = lab;
    dyn(lab);
    await ctx.play(AnimGroup([old && hasKid(old) ? FadeOut(old, { runTime: 0.4 }) : null, Write(lab, { runTime: o.runTime || 0.9 })].filter(Boolean)));
    return lab;
  }
  // Two rows of math, left-aligned at one edge so a row rewritten in place keeps its unchanged part still: `widest` is the
  // longest line the rows will ever show; it is centered where sayLine would center it. Returns { x, y(k), px }.
  function mathRows(ctx, widest, o = {}) {
    const px = fitTex(widest, ctx, ctx.narrow ? 18 : (o.size || 22), ctx.narrow || o.top ? stageW(ctx) : sideW(ctx) - 20);
    const [cx] = hudPos(ctx, 0, o.top, 2);
    const x = cx - W.measure(widest, { tex: true, size: px * ctx.uiScale }).w / 2;
    return { x, px, y: (k) => hudPos(ctx, k, o.top, 2)[1] };
  }
  const rowTex = (R, tex, k, dx = 0) => M(tex, [R.x + dx, R.y(k)], { size: R.px, align: 'left' });
  const texW = (ctx, tex, px) => W.measure(tex, { tex: true, size: px * ctx.uiScale }).w;
  // a copy of a label, laid over it, whose glyphs can fly off while the label itself stays
  const ghost = (ctx, tex, o) => { const g = new Label(tex, o); ctx.scene.add(g); return g; };
  // the HUD line of sayLine rewritten in place: its symbols move to their new places (TransformMatchingTex)
  async function morphLine(ctx, tex, o = {}) {
    const old = S.line;
    const px = fitTex(tex, ctx, ctx.narrow ? 18 : (o.size || 21), ctx.narrow || o.top ? stageW(ctx) : sideW(ctx) - 20);
    const at = hudPos(ctx, o.row || 0, o.top, o.rows || 1);
    const lab = M(tex, [at[0], at[1] + (o.dy || 0)], { size: px });
    S.line = lab;
    dyn(lab);
    await ctx.play(old && hasKid(old) ? TransformMatchingTex(old, lab, { runTime: o.runTime || 1.3 }) : Write(lab, { runTime: 0.9 }));
    return lab;
  }
  // a gold wedge between two headings, r0..r1 (world units): the arc of one gap of a protractor
  const wedge = (at, a0, a1, r0, r1, o = {}) => {
    const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / 2)), pts = [];
    for (let i = 0; i <= n; i++) pts.push(polar(at, r1, a0 + (a1 - a0) * i / n));
    for (let i = n; i >= 0; i--) pts.push(polar(at, r0, a0 + (a1 - a0) * i / n));
    return Poly(pts, { closed: true, stroke: 'none', width: 0, fill: o.color || K.meas, fillOpacity: o.opacity ?? 0.5, z: o.z ?? 7 });
  };
  // a stand-in for an AN.fan ray, so a protractor's readout can follow a fixed direction
  const fake = (map) => ({ ray: (id) => ({ deg: () => map[id] }) });
  // hide a protractor's own number wherever a live readout sits on it
  const mute = (prot, ro) => prot.mobs.filter((m) => m.coordNum !== undefined).forEach((m) => m.addUpdater(() => {
    const v = Object.values(ro.values());
    if (v.some((x) => Math.abs(x - m.coordNum) < 12)) m.vis = 0;
  }));
  // a piece of maths in a caption becomes one unbreakable KaTeX word, so it never splits across two lines
  const nb = (t) => `\${${t.replace(/ /g, '').replace(/−/g, '-').replace(/°/g, '^\\circ ').replace(/∡/g, '\\measuredangle ')}}$`;
  const angleName = (tex, at, ctx, dy) => tag(ctx, at, tex, K.text, dy, { size: ctx.narrow ? 18 : 22 });

  // ---------------------------------------------------------------- the landing picture (hook and confession)
  const O = [0, 0], Z = [0, 0];
  const T15 = Math.tan(15 * RAD);
  const LIFT = 0.4;                                          // the plane rides this far above its path
  const FAR = { x: -8, y: 8 * T15 + LIFT };                  // four miles out
  const LAND_TOP = (ctx) => [-11, ctx.narrow ? -3.0 : -1.7, 3, 4.1];
  const LAND_ALL = (ctx) => [-11, ctx.narrow ? -7.5 : -5.2, 3, 4.1];
  const altY = (ctx) => (ctx.narrow ? -6.5 : -4.2);
  function landing(ctx, lo = {}) {
    const ui = ctx.uiScale, n = ctx.narrow;
    const pl = (S.pl = { x: -10.4, y: 10.4 * T15 + LIFT, tilt: -15, sc: n ? 1.6 : 1.25 });
    const ground = Line([-11, 0], [3, 0], { stroke: K.text, width: 2, z: 5 });
    const strip = Line([-1.2, 0], [2.8, 0], { stroke: K.text, width: 5, z: 6, cap: 'butt' });
    const path = Line([-10.6, 10.6 * T15], Z, { stroke: K.muted, width: 1.8, z: 4, dash: '7 6' });
    const plane = FIG.plane(pl);
    const arc = AN.arc(ctx.scene, Z, [-1, 0], [-1, T15], { color: K.meas, rpx: lo.arcPx || (n ? 70 : 100), label: '3^{\\circ}', size: n ? 18 : 22, labelGap: 8 });
    const brace = Poly([[-8, -0.5], [-8, -0.85], [0, -0.85], [0, -0.5]], { stroke: K.text, width: 2, z: 5 });
    const braceLab = new Label('\\text{4 miles}', { at: [-4, -0.85], dy: 20 * ui, size: n ? 18 : 22, color: K.text, z: 25 });
    const note = new Label('\\text{not drawn to true size}', { at: [-2.4, 2.4], size: n ? 13 : 15, color: K.muted, z: 25 });
    return { pl, ground, strip, path, plane, arc, brace, braceLab, note };
  }

  // the altitude line of the held guess: feet f sits at x = -10 + 0.002 f
  const altLine = (ctx, y, id) => NL.line(ctx.scene, { y, at: -10, unit: 0.002, span: [0, 6000], id,
    ticks: { every: 500, label: ctx.narrow ? [0, 2000, 4000, 6000] : [0, 1000, 2000, 3000, 4000, 5000, 6000] } });
  const feetWord = (ctx, y) => new Label('\\text{feet}', { at: [2.0, y], dy: -26 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.muted, z: 25 });

  // ================================================================== landing
  beat('landing', {
    learn: 'A big jet comes in to land. Over its last four miles along the ground, it glides down a straight path to the runway.',
    teach: 'A jet gliding in to land.',
    ask: 'What does the dashed line show?',
    answer: 'The plane’s straight path down to the runway, over its last four miles along the ground.',
  }, async (ctx) => {
    reset();
    tints(ctx);
    ctx.say();
    ctx.frameNow(LAND_TOP(ctx), { pad: pad(ctx) });
    const L = (S.land = landing(ctx));
    dyn(L.ground, L.strip, L.path, L.plane, L.brace, L.braceLab);
    await ctx.play(LaggedStart([Create(L.ground, { runTime: 0.9 }), Create(L.strip, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([Create(L.path, { runTime: 1 }), FadeIn(L.plane, { runTime: 0.8 })]));
    // the plane glides in to touchdown, then the replay rewinds it to four miles out
    await ctx.play(tween(L.pl, { x: 0, y: LIFT }, { runTime: 3.4, rateFunc: E.rate.linear }));
    await ctx.wait(0.3);
    await ctx.play(tween(L.pl, { x: FAR.x, y: FAR.y }, { runTime: 1.2 }));
    await ctx.play(AnimGroup([Create(L.brace, { runTime: 0.8 }), Write(L.braceLab, { runTime: 0.9 })]));
  });

  // ================================================================== three-degrees (and the gray note)
  beat('three-degrees', {
    learn: 'At touchdown the path meets the ground at a small angle, 3° (“3 degrees”). The gray note warns: this picture is not drawn to true size.',
    teach: 'The path meets the ground at 3°.',
    ask: 'Where is the 3° angle, and what does the gray note say?',
    answer: 'At the touchdown point, between the ground and the plane’s path. The note says the picture is not drawn to true size; the lesson comes back to this near the end.',
  }, async (ctx) => {
    tints(ctx, TT.three);
    ctx.say();
    const L = S.land;
    dyn(L.arc, L.note);
    await ctx.play(L.arc.show());
    await ctx.wait(0.4);
    await ctx.play(Write(L.note, { runTime: 0.8 }));
  });

  // ================================================================== how-high
  beat('how-high', {
    learn: 'Guess: four miles out, how high is the plane? A mile is 5,280 feet. Slide the gray dot along the line of feet, then tap the › arrow.',
    teach: 'Slide the gray dot to your guess.',
    ask: 'Guess the plane’s altitude four miles before touchdown.',
    answer: 'Any estimate for now; the lesson ends by measuring it (about 1,100 feet).',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const nl = (S.alt = altLine(ctx, altY(ctx), 'alt'));
    const feet = feetWord(ctx, altY(ctx));
    dyn(feet);
    await ctx.play(AnimGroup([ctx.frame(LAND_ALL(ctx), { runTime: 1.2, pad: pad(ctx) }), nl.show()]));
    await ctx.play(Write(feet, { runTime: 0.6 }));
    const w = nl.marker({ id: 'how', range: [0, 6000], snap: 100, start: 3000, label: 'Your guess for the height in feet: slide along the line' });
    S.how = await ctx.ask(w, { default: 1100 });
    ctx.say('Hold on to your guess. To check it, we need to measure angles, and that story starts over 4,000 years ago.', 'Your guess, kept for later.');
    // a short tail, so the guess is acknowledged before the next step can start
    await ctx.play(Indicate(kids(w.mobs), { scale: 1.15, runTime: 0.9 }));
  });

  // ================================================================== full-turn
  const RING = [-4.7, -4.7, 4.7, 4.7];
  beat('full-turn', {
    learn: 'A ray starts at point O and swings once around, back where it began: a *full turn*. The gold arc shows how far it turned.',
    teach: 'A ray swings once around: a full turn.',
    ask: 'What is a full turn?',
    answer: 'A ray swinging once all the way around its endpoint, back to where it started.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    ctx.frameNow(RING, { pad: pad(ctx) });
    S.O = whiteDot(O);
    // on a phone the O sits below-left, clear of a wider gold trail
    S.Olab = new Label('O', { at: O, dx: (ctx.narrow ? -14 : 0) * ctx.uiScale, dy: (ctx.narrow ? 22 : 20) * ctx.uiScale, size: ctx.narrow ? 18 : 22, color: K.text, z: 25 });
    const st = { a: 0 }, tr = ctx.narrow ? 1.6 : 0.9;
    const ray = Line(O, polar(O, 3.4, 0), { stroke: K.text, width: 2.5, z: 9 });
    ray.addUpdater((m) => { m.pts = [O, polar(O, 3.4, st.a)]; });
    const trail = Poly(Array.from({ length: 73 }, () => polar(O, tr, 0)), { stroke: K.meas, width: 2.5, z: 8 });
    trail.addUpdater((m) => { m.pts = Array.from({ length: 73 }, (_, i) => polar(O, tr, st.a * i / 72)); });
    const stay = Line(O, polar(O, 3.4, 0), { stroke: K.muted, width: 1.5, z: 7 });
    S.sweep = [ray, trail, stay];
    dyn(S.O, S.Olab, S.sweep);
    await ctx.play(AnimGroup([FadeIn(S.O, { runTime: 0.4 }), Write(S.Olab, { runTime: 0.4 }), Create(ray, { runTime: 0.7 })]));
    await ctx.play(AnimGroup([FadeIn(stay, { runTime: 0.3 }), FadeIn(trail, { runTime: 0.3 })]));
    await ctx.play(tween(st, { a: 360 }, { runTime: 3.2 }));
  });

  // ================================================================== degree
  beat('degree', {
    learn: 'Over 4,000 years ago, the Babylonians split a full turn into 360 equal angles, drawn here by 360 rays. Each is a *degree*, written 1°.',
    teach: 'A full turn split into 360 degrees.',
    ask: 'How many degrees make a full turn?',
    answer: '360. The Babylonians chose 360; each of the 360 equal angles is one degree, 1°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(FadeOut(kids(S.sweep, S.Olab), { runTime: 0.6 }));
    S.r360 = Array.from({ length: 360 }, (_, k) => Line(O, polar(O, 3.2, k), { stroke: K.muted, width: 0.7, z: 4 }));
    dyn(S.r360);
    await ctx.play(LaggedStart(S.r360.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.012 }));
  });

  // ================================================================== ten
  beat('ten', {
    learn: '360 rays are too crowded to see. Keep every tenth one: 36 rays. Neighbors are then 360 ÷ 36 = 10° apart.',
    teach: '36 rays, 10° apart.',
    ask: 'How many degrees apart are 36 evenly spaced rays?',
    answer: '360 ÷ 36 = 10°.',
  }, async (ctx) => {
    tints(ctx, TT.ten);
    ctx.say();
    const n = ctx.narrow;
    S.r36 = Array.from({ length: 36 }, (_, k) => Line(O, polar(O, 3.2, 10 * k), { stroke: K.muted, width: 1.5, z: 4 }));
    dyn(S.r36);
    await ctx.play(AnimGroup([FadeOut(kids(S.r360), { runTime: 1.2 }), FadeIn(S.r36, { runTime: 1.2 })]));
    await ctx.wait(0.3);
    S.w10 = wedge(O, 20, 30, 0, 3.2, { opacity: 0.3 });
    S.l10 = new Label('10^{\\circ}', { at: polar(O, 3.65, 25), size: n ? 17 : 20, color: K.meas, z: 25 });
    dyn(S.w10, S.l10);
    await ctx.play(AnimGroup([FadeIn(S.w10, { runTime: 0.7 }), Write(S.l10, { runTime: 0.7 })]));
  });

  // ================================================================== ring
  const RING5 = [-4.95, -4.95, 4.95, 4.95];
  const AOB = { B: 50, A: 160 };       // coordinates of OB and OA
  const BASE0 = -30;                   // the ring's coordinate 0 lies at heading -30
  beat('ring', {
    learn: 'Number the rays 0, 10, 20, … counter-clockwise (every third number is printed). The ring is a *protractor*, for measuring angles.',
    teach: 'Numbered rays: a protractor.',
    ask: 'Where does the counting start, which way does it go, and what is the numbered ring called?',
    answer: 'At the ray numbered 0 (any ray could be 0), then counter-clockwise: 10, 20, 30 … up to 350. The ring is a protractor, a tool for measuring angles in degrees.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the 10° wedge goes; the 36 rays carry numbers around a ring: a circular protractor
    await ctx.play(FadeOut(kids(S.w10, S.l10), { runTime: 0.6 }));
    // every third number is printed at every size, as the caption says (36 numbers would crowd the ring)
    S.prot = AN.protractor(ctx.scene, { at: O, kind: 'full', r: 4, base: BASE0, dir: 1, ticks: { every: 10, minor: 1, label: 30 }, id: 'ring' });
    dyn(S.prot.mobs);
    await ctx.play(S.prot.show({ runTime: 1.8 }));
    await ctx.play(Indicate(S.prot.mobs[0], { scale: 1.03, runTime: 0.9 }));
  });

  // ================================================================== rays-ab
  beat('rays-ab', {
    learn: 'Two rays from O form ∠AOB, with vertex O. Ray OB crosses the ring at 50 and ray OA at 160: plain numbers, with no ° sign.',
    teach: 'Ray OB at 50, ray OA at 160.',
    ask: 'Which point is the vertex of ∠AOB, and where do its sides cross the ring?',
    answer: 'O, the middle letter. Side OB crosses at 50 and side OA at 160. They are plain numbers; only angle measures carry the degree sign.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    ctx.say();
    // the answer boxes of the next step are measured now, so the figure is framed once for both steps
    const w = (S.opts = options(ctx, [{ id: 'd50', text: '50°' }, { id: 'd110', text: '110°' }, { id: 'd160', text: '160°' }, { id: 'd250', text: '250°' }], { layout: 'row' }));
    const ins = merge(w.inset(), eqIns(ctx));
    S.fan = AN.fan(ctx.scene, { at: O, name: 'O', len: 4.3, numbering: S.prot.numbering, rays: [
      { id: 'B', deg: BASE0 + AOB.B, name: 'B', at: 4.6 }, { id: 'A', deg: BASE0 + AOB.A, name: 'A', at: 4.6 }] });
    S.ro = S.prot.readout(S.fan, ['B', 'A'], { color: K.coord });
    mute(S.prot, S.ro);
    dyn(S.fan.mobs, S.ro);
    await ctx.play(ctx.frame(RING5, { insets: ins, pad: pad(ctx), runTime: 1 }));
    await ctx.play(S.fan.show({ lag: 0.4 }));
    await ctx.play(S.ro.show());
  });

  // ================================================================== aob
  beat('aob', {
    learn: 'How wide does ∠AOB open? Count the 10° steps from OB to OA. Tap 50°, 110°, 160° or 250° below, then tap the › arrow.',
    teach: 'Tap 50°, 110°, 160° or 250°, then tap ›.',
    ask: 'How many degrees is ∠AOB?',
    answer: '110°: from 50 up to 160 is eleven 10° steps.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const w = S.opts;
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd110' });
    tints(ctx, TT.ab, TT.m110); // the teal readouts stay; the gold measure, only once it is drawn
    ctx.say(g === 'd110' ? 'Yes, 110°. Watch the gold arc count it: from 50 up to 160 is eleven 10° steps, and 160 − 50 = 110°.'
      : g === 'd160' ? '160 only says where ray OA is. The angle runs from 50 up to 160: 160 − 50 = 110°. Subtract the two numbers.'
        : g === 'd50' ? '50 only says where ray OB is. The angle runs from 50 up to 160: 160 − 50 = 110°. Subtract the two numbers.'
          : '250° is the long way around: 360 − 110 = 250. We take the short way, at most 180°: from 50 up to 160 is 160 − 50 = 110°.', 'From 50 to 160.');
    await ctx.play(w.reveal('d110'));
    // a gold arc sweeps from OB to OA while the measure counts through the 10-degree steps
    await ctx.play(S.fan.add({ id: 'sw', deg: BASE0 + AOB.B, color: K.meas, width: 2.5, arrow: false, len: 3.4 }));
    S.arc = S.fan.arc('B', 'sw', { label: (m) => `${Math.round(m / 10) * 10}^{\\circ}`, color: K.meas, rpx: 32, fill: 0.16, size: ctx.narrow ? 16 : 18, labelGap: 4 });
    dyn(S.arc, S.arc.parts.wedge, S.arc.parts.label);
    await ctx.play(S.arc.show({ runTime: 0.3 }));
    await ctx.play(S.fan.turn('sw', BASE0 + AOB.A, { runTime: 2.6, rateFunc: E.rate.linear }));
    S.arc.set({ label: 'measure' });
    await ctx.play(S.fan.remove('sw'));
  });

  // ================================================================== coordinates
  // the two rows of this part: "50 and 160: coordinates" on top, the subtraction under it
  const C_ROW = `${co('50')}\\text{ and }${co('160')}\\text{: coordinates}`;
  const EQ_ROW = `${co('\\underbrace{160-50}_{\\text{coordinates}}')}=${gd('\\underbrace{110^{\\circ}}_{\\text{measure}}')}`;
  const SYM_ROW = (n) => `${gd(n ? '\\measuredangle AOB' : '\\underbrace{\\measuredangle AOB}_{\\text{the measure of }\\angle AOB}')}=${EQ_ROW}`;
  const eqRow = (ctx, tex, k) => {
    const n = ctx.narrow;
    const px = fitTex(tex, ctx, n ? 18 : 20, n ? stageW(ctx) : sideW(ctx) - 20);
    const at = hudPos(ctx, k, false, 2);
    return { tex, at: [at[0], at[1] + (k ? 6 : -4) * ctx.uiScale], size: px };
  };
  const mkRow = (r) => M(r.tex, r.at, { size: r.size });
  beat('coordinates', {
    learn: 'The number a ray gets on the protractor is its *coordinate*, like a point’s number on a ruler. Here: 50 and 160.',
    teach: 'A ray’s number: its coordinate.',
    ask: 'What are the numbers 50 and 160 called?',
    answer: 'The coordinates of rays OB and OA.',
  }, async (ctx) => {
    tints(ctx, TT.ab);
    ctx.say();
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    await ctx.play(AnimGroup([boxes, ctx.frame(RING5, { insets: eqIns(ctx), pad: pad(ctx), runTime: 0.9 })].filter(Boolean)));
    await ctx.play(Indicate(S.ro, { scale: 1.2, runTime: 0.8 }));
    S.cRow = eqRow(ctx, C_ROW, 0);
    S.cLab = dyn(mkRow(S.cRow));
    await ctx.play(Write(S.cLab, { runTime: 0.9 }));
  });

  // ================================================================== measure
  beat('measure', {
    learn: 'The size of an angle in degrees is its *measure*. To find it, subtract the coordinates of its sides: 160 − 50 = 110°.',
    teach: 'The angle’s size: its measure, 160 − 50.',
    ask: 'How do you find the measure of ∠AOB from the coordinates?',
    answer: 'Subtract them: 160 − 50 = 110°.',
  }, async (ctx) => {
    tints(ctx, TT.ab, TT.m110);
    ctx.say();
    await ctx.play(Indicate(S.arc, { scale: 1.15, runTime: 0.8 }));
    // the two coordinates and the word fly down out of the row above into the subtraction; the row above stays
    const r = eqRow(ctx, EQ_ROW, 1);
    S.eq = dyn(mkRow(r));
    const g = ghost(ctx, S.cRow.tex, { space: 'hud', at: S.cRow.at, size: S.cRow.size, z: 30 });
    await ctx.play(TransformMatchingTex(g, S.eq, { key: [['\\text{ and }', null]], runTime: 1.4 }));
    await ctx.play(Indicate(S.eq, { scale: 1.08, runTime: 0.7 }));
  });

  // ================================================================== symbol
  beat('symbol', {
    learn: 'We write the measure of ∠AOB as ∡AOB, the same sign with a small arc across it. ∠AOB is a pair of rays; ∡AOB is a number, 110°.',
    teach: '∡AOB: the measure of angle AOB.',
    ask: 'What is the difference between ∠AOB and ∡AOB?',
    answer: '∠AOB is the angle, a pair of rays; ∡AOB is its measure, the number 110°. Many books write m∠AOB for the measure.',
  }, async (ctx) => {
    tints(ctx, TT.sym, TT.m110);
    ctx.say();
    const n = ctx.narrow;
    // the measure's name joins the front of the line; the rest of the line slides over to make room
    const r = eqRow(ctx, SYM_ROW(n), 1);
    const sym = dyn(mkRow(r));
    const old = S.eq;
    S.eq = sym;
    if (!n) { await ctx.play(TransformMatchingTex(old, sym, { runTime: 1.3 })); return; }
    // on a phone the name is spelled out in the top row instead of under the sign
    const def = dyn(T('∡AOB: the measure of ∠AOB', S.cRow.at, { size: 15, color: K.meas }));
    await ctx.play(AnimGroup([TransformMatchingTex(old, sym, { runTime: 1.3 }), FadeOut(S.cLab, { runTime: 0.5 })]));
    S.cLab = def;
    await ctx.play(Write(def, { runTime: 0.7 }));
  });

  // ================================================================== half
  const HALF = [-4.9, -3.3, 4.9, 4.9];
  beat('half', {
    learn: 'Do we need the whole ring? Watch the gold measure as ray OA swings on around past 180°.',
    teach: 'Watch ray OA swing on around.',
    ask: 'Why does the measure fall again after 180°?',
    answer: 'An angle is measured the short way around. Past 180°, the short way lies on the other side, so the measure shrinks again: it is never more than 180°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the rows of math go; ray OA swings 150° on while the arc's live measure climbs to 180 and falls, then swings back
    // the gold arc of the guess followed the sweeping ray; an identical one now follows ray OA itself
    const old = S.arc;
    S.arc = S.fan.arc('B', 'A', { label: (m) => `${Math.round(m)}^{\\circ}`, color: K.meas, rpx: 32, fill: 0.16, size: ctx.narrow ? 16 : 18, labelGap: 4 });
    dyn(S.arc, S.arc.parts.wedge, S.arc.parts.label);
    await ctx.play(AnimGroup([FadeOut(kids(S.cLab, S.eq), { runTime: 0.5 }), old.hide(), S.arc.show({ runTime: 0.4 })]));
    await ctx.play(S.fan.turn('A', 0, { by: 150, runTime: 3.6, rateFunc: E.rate.linear }));
    // what the swing showed, said only once it has been watched
    ctx.say('It climbed to 180°, then fell: an angle is measured the short way around, so its measure is never more than 180°.', 'Never more than 180°.');
    await ctx.wait(0.5);
    await ctx.play(S.fan.turn('A', 0, { by: -150, runTime: 1.8 }));
    S.arc.set({ label: 'measure' });
  });

  // ================================================================== center
  beat('center', {
    learn: 'It never passed 180°, so half a ring, numbered 0 to 180, is enough. Put its *center*, the middle of its flat side, on the vertex O.',
    teach: 'Half a protractor, its center on O.',
    ask: 'Why is half a ring enough, and where does its center go?',
    answer: 'No angle is more than 180°, so 0 to 180 covers every angle. The center goes on the vertex of the angle, here O.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const gone = kids(S.arc, S.arc.parts.wedge, S.arc.parts.label, ...S.r36, ...S.prot.mobs, S.ro, S.line, S.cLab, S.eq);
    S.line = null; S.cLab = null; S.eq = null;
    const fr = ctx.frame(HALF, { insets: sideIns(ctx, 64), pad: pad(ctx), runTime: 1.1 });
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.8 }), fr]));
    S.half = AN.protractor(ctx.scene, { fan: S.fan, kind: 'half', r: 4, base: BASE0, ticks: { every: 10, minor: 1, label: lstep(fr.target.s) }, id: 'half' });
    S.ro = S.half.readout(S.fan, ['B', 'A'], { color: K.coord });
    mute(S.half, S.ro);
    dyn(S.half.mobs, S.ro);
    await ctx.play(S.half.show({ runTime: 1.2 }));
    await ctx.play(S.ro.show());
    await ctx.play(Indicate(S.half.mobs[0], { scale: 1.04, runTime: 0.9 }));
  });

  // ================================================================== turn
  beat('turn', {
    learn: 'Drag the protractor’s gray band around its center to turn it. Stop in three new places and watch the two teal numbers.',
    teach: 'Drag the protractor’s band to three places.',
    ask: 'Does turning the protractor change ∡AOB?',
    answer: 'No. The numbers change (150 and 40, 170 and 60, …) but their difference is always 110°.',
  }, async (ctx) => {
    tints(ctx, TT.m110);
    ctx.say();
    const n = ctx.narrow;
    S.places = new Set();
    // the gold line follows the readouts live
    const live = (S.live = M('', hudPos(ctx, 0, false, 2), { size: n ? 18 : 21 }));
    let lastTex = '';
    live.addUpdater(() => {
      if (S.liveOff) return;
      const v = S.ro.values();
      if (v.A > 180 || v.B > 180) return;
      const hi = Math.max(v.A, v.B), lo = Math.min(v.A, v.B), tex = `${co(String(hi))}-${co(String(lo))}=${gd(`${Math.round((hi - lo) * 100) / 100}^{\\circ}`)}`;
      if (tex !== lastTex) { lastTex = tex; live.setContent(tex); }
    });
    const count = (S.count = T('places 0 of 3', hudPos(ctx, 1, false, 2), { size: n ? 14 : 15, color: K.muted }));
    dyn(live, count);
    await ctx.play(AnimGroup([Write(live, { runTime: 0.8 }), Write(count, { runTime: 0.5 })]));
    await ctx.play(Indicate(S.half.mobs[0], { scale: 1.04, runTime: 0.8 }));
    const rot = S.half.rotate({ snap: 5, bounds: [-50, 20], label: 'Protractor: drag it around', onRelease: (s) => {
      if (s.base === BASE0) { ctx.say('That is where it started. Drag the gray band to a new place.', 'Drag it to a new place.'); return; }
      if (S.places.has(s.base)) { ctx.say('You already stopped there. Drag the gray band to a new place.', 'Drag it to a new place.'); return; }
      S.places.add(s.base);
      const k = S.places.size, v = S.ro.values();
      count.setContent(`places ${k} of 3`);
      // the two live teal coordinates are teal in the words too (TT.turned lets the next step clear them)
      ctx.tint([[String(v.A), K.coord, 'text'], [String(v.B), K.coord, 'text']]);
      if (k < 3) ctx.say(`Now ${v.A} and ${v.B}: still ${v.A} − ${v.B} = 110°. Drag the band to another place.`, `Turn it ${3 - k} more time${3 - k === 1 ? '' : 's'}.`);
      else ctx.say('Three places, one measure: 110°. Turning moves both numbers by the same amount, so their difference stays. Tap the › arrow.', 'Three places. Continue.');
      ctx.poke();
    } });
    rot.on(() => ctx.poke());
    S.rot = rot;
    if (ctx.rebuilding) { rot.lock(); return; }
    await ctx.explore({ done: () => S.places.size >= 3 });
    rot.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== zero-side and other-end
  beat('zero-side', {
    learn: 'Turning never changes the measure, so turn the 0 onto side OB. Then side OA reads 110, and 110 − 0 = 110°: the measure.',
    teach: 'Watch the 0 move onto side OB.',
    ask: 'Where do you put the 0 of a protractor, and what do you read?',
    answer: 'Put the 0 on one side of the angle and read the number where the other side crosses: here 110, so the measure is 110°. This is how a protractor is really used.',
  }, async (ctx) => {
    tints(ctx, TT.c110, TT.m110);
    ctx.say();
    S.line = S.live;
    await ctx.play(AnimGroup([FadeOut(S.count, { runTime: 0.4 }), S.half.moveTo({ base: BASE0 + AOB.B }, { runTime: 1.6 })]));
  });

  beat('other-end', {
    learn: 'Some protractors count the other way: 0 on the left, numbers going clockwise. Now side OB reads 180 and OA reads 70: still 110°.',
    teach: 'Watch it count from the other end.',
    ask: 'Does it matter which end of a protractor the numbers start from?',
    answer: 'No. Here side OB sits on the 180 end and OA on 70, and 180 − 70 = 110°, the same measure as before.',
  }, async (ctx) => {
    tints(ctx, TT.end, TT.m110);
    ctx.say();
    // the gold line stops following the readouts, so it can move into its new form after the flip
    S.liveOff = true;
    await ctx.play(S.half.flip());
    await ctx.play(Indicate(S.ro, { scale: 1.2, runTime: 0.8 }));
    // the coordinates 110 and 0 give way to 180 and 70; the 110° stays
    await morphLine(ctx, `${co('180')}-${co('70')}=${gd('110^{\\circ}')}`, { size: 21, rows: 2 });
  });

  // ================================================================== cod: why the bars
  const HALF_UP = [-4.75, -0.9, 4.75, 5.0];
  beat('cod', {
    learn: 'Another angle: rays OC and OD sit on 20 and 90. Subtract the larger from the smaller and you get −70. But no angle is −70°.',
    teach: 'Subtract 90 from 20.',
    ask: 'Rays OC and OD sit on 20 and 90. What goes wrong if you subtract 90 from 20?',
    answer: '20 − 90 = −70, and an angle cannot have a negative size.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.cd);
    ctx.say();
    const n = ctx.narrow;
    ctx.frameNow(HALF_UP, { insets: sideIns(ctx, 64), pad: pad(ctx) });
    S.f2 = AN.fan(ctx.scene, { at: O, name: 'O', len: 4.3, numbering: { base: 0, dir: 1 }, rays: [{ id: 'C', coord: 20, name: 'C', at: 4.5 }, { id: 'D', coord: 90, name: 'D', at: 4.75 }] });
    S.p0 = AN.protractor(ctx.scene, { fan: S.f2, kind: 'half', r: 4, base: 0, ticks: { every: 10, minor: 1, label: lstep(ctx.scene.cam.s) }, id: 'p0' });
    S.ro2 = S.p0.readout(S.f2, ['C', 'D'], { color: K.coord });
    mute(S.p0, S.ro2);
    S.arc2 = S.f2.arc('C', 'D', { label: 'measure', color: K.meas, rpx: n ? 38 : 56, fill: 0.16, size: n ? 17 : 20, labelGap: n ? 2 : 14 });
    dyn(S.f2.mobs, S.p0.mobs, S.ro2, S.arc2, S.arc2.parts.wedge, S.arc2.parts.label);
    await ctx.play(S.p0.show({ runTime: 1.2 }));
    await ctx.play(S.f2.show({ lag: 0.4 }));
    await ctx.play(S.ro2.show());
    await sayLine(ctx, `${co('20')}-${co('90')}=-70`, { size: 21 });
  });

  beat('cod-bars', {
    learn: `The bars of *absolute value*, as in the Ruler Postulate, drop the minus sign: ${nb('∡COD = |20 − 90| = 70°')}.`,
    teach: 'The bars drop the minus: ∡COD = 70°.',
    ask: 'Find ∡COD for coordinates 20 and 90. What are the bars for?',
    answer: '∡COD = |20 − 90| = |−70| = 70°. The bars keep the measure positive, so it does not matter which coordinate comes first.',
  }, async (ctx) => {
    tints(ctx, TT.cod);
    ctx.say();
    // the bars close around 20 − 90 and around −70; the measure's name and its 70° join the line
    await morphLine(ctx, `${gd('\\measuredangle COD')}=|${co('20')}-${co('90')}|=|{-70}|=${gd('70^{\\circ}')}`, { size: 21 });
    await ctx.play(S.arc2.show());
  });

  // ================================================================== the Protractor Postulate, part by part
  // a small picture for each line of the postulate, drawn in HUD pixels in a 48 x 30 box whose top-left is (x, y)
  function icon(kind, x, y) {
    const P = (px, py) => [x + px, y + py];
    const o = { space: 'hud', z: 30 };
    if (kind === 'ray') return [Line(P(4, 24), P(42, 8), Object.assign({ stroke: K.text, width: 2 }, o)), new Dot(P(4, 24), Object.assign({ r: 3.5, style: { fill: K.text, stroke: 'none' } }, o)),
      new Label('a', Object.assign({ at: P(42, 24), size: 15, color: K.coord }, o))];
    if (kind === 'half') {
      const pts = Array.from({ length: 19 }, (_, i) => P(24 - 20 * Math.cos(i * Math.PI / 18), 27 - 20 * Math.sin(i * Math.PI / 18)));
      return [Poly(pts, Object.assign({ stroke: K.muted, width: 1.5 }, o)), Line(P(4, 27), P(44, 27), Object.assign({ stroke: K.muted, width: 1.5 }, o)),
        new Label('0\\ldots180', Object.assign({ at: P(24, 19), size: 10, color: K.coord }, o))];
    }
    const arc = Array.from({ length: 9 }, (_, i) => P(6 + 14 * Math.cos(i * 0.58 / 8), 26 - 14 * Math.sin(i * 0.58 / 8)));
    return [Line(P(6, 26), P(44, 26), Object.assign({ stroke: K.text, width: 2 }, o)), Line(P(6, 26), P(38, 6), Object.assign({ stroke: K.text, width: 2 }, o)),
      Poly(arc, Object.assign({ stroke: K.meas, width: 2.5 }, o))];
  }
  // all five lines are laid out at once, so each part lands in the same place whichever step is rebuilt
  function postRows(ctx) {
    const ui = ctx.uiScale, n = ctx.narrow, size = n ? 15 : 18;
    const iw = 58 * ui, tw = Math.min(stageW(ctx) - iw, 460 * ui);
    const rows = [
      { kind: 'ray', text: '1. Every ray from O on a half protractor gets exactly one number.' },
      { kind: 'half', text: '2. Every number from 0 to 180 gets exactly one ray.' },
      { kind: 'pair', text: '3. Every pair of rays with the same endpoint gets exactly one measure.' },
      { kind: null, tex: `\\text{4. }${gd('\\measuredangle AOB')}=|${co('a')}-${co('b')}|` },
      { kind: 'ruler', tex: '\\text{Ruler Postulate: }AB=', tail: '|a-b|', muted: true },
    ];
    rows.forEach((r) => { r.h = Math.max(36 * ui, (r.text ? W.measure(r.text, { size: size * ui, width: tw }).h : 30 * ui) + 10 * ui); });
    const total = rows.reduce((s, r) => s + r.h, 0);
    const top = ctx.insets.top + Math.max(6, (ctx.size.h - ctx.insets.top - ctx.insets.bottom - total) / 2);
    const left = centerX(ctx) - (iw + tw) / 2;
    let y = top;
    const made = [];
    for (const r of rows) {
      const yc = y + r.h / 2;
      const group = [];
      if (r.kind === 'ruler') {
        const x = left, o = { space: 'hud', z: 30 };
        group.push(Line([x + 4, yc + 4], [x + 44, yc + 4], Object.assign({ stroke: K.muted, width: 1.5 }, o)), Line([x + 10, yc - 1], [x + 10, yc + 9], Object.assign({ stroke: K.muted, width: 1.5 }, o)), Line([x + 38, yc - 1], [x + 38, yc + 9], Object.assign({ stroke: K.muted, width: 1.5 }, o)));
        // two pieces, so |a − b| can fly down to it from part four
        const px = fitTex(r.tex + r.tail, ctx, n ? 16 : 19, tw - 8), x1 = left + iw + 4 + texW(ctx, r.tex, px) + 0.3 * px * ui;
        group.push(M(r.tex, [left + iw + 4, yc], { size: px, color: K.muted, align: 'left' }));
        group.tail = M(r.tail, [x1, yc], { size: px, color: K.muted, align: 'left' });
        group.push(group.tail);
      } else {
        if (r.kind) group.push(...icon(r.kind, left, yc - 15));
        if (r.text) group.push(T(r.text, [left + iw, yc], { size, width: tw, align: 'left' }));
        else group.push(M(r.tex, [left + iw, yc], { size: fitTex(r.tex, ctx, n ? 19 : 23, tw - 8), align: 'left' }));
      }
      made.push(group);
      y += r.h;
    }
    return made;
  }
  const playRow = async (ctx, k) => {
    const g = S.rows[k];
    dyn(g);
    await ctx.play(LaggedStart(g.map((m) => (m instanceof Label ? Write(m, { runTime: 0.9 }) : Create(m, { runTime: 0.6 }))), { lagRatio: 0.2 }));
  };

  beat('part-one', {
    learn: 'The *Protractor Postulate*: four rules we accept without proof. Part one: every ray from O on a half protractor gets exactly one number.',
    teach: 'The Protractor Postulate, part one.',
    ask: 'What is a postulate, and what does part one of the Protractor Postulate say?',
    answer: 'A postulate is a rule we accept without proof. Part one: every ray from O on a half protractor (the rays of a half-turn, the two along its flat side included) gets exactly one number, its coordinate.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    S.rows = postRows(ctx);
    S.title = T('The Protractor Postulate', [centerX(ctx), ctx.insets.top + (ctx.size.h - ctx.insets.top - ctx.insets.bottom) / 2], { size: ctx.narrow ? 22 : 30, color: K.text });
    dyn(S.title);
    await ctx.play(Write(S.title, { runTime: 1 }));
    await ctx.wait(0.6);
    await ctx.play(FadeOut(S.title, { runTime: 0.5 }));
    await playRow(ctx, 0);
  });

  beat('part-two', {
    learn: 'Part two: every number from 0 to 180 gets exactly one ray. A half protractor runs from 0 to 180: half of a full turn’s 360°.',
    teach: 'Part two: 0 to 180, one ray each.',
    ask: 'Why 0 to 180?',
    answer: 'The rays are those of a half-turn, half of 360°, and a half protractor numbers them 0 to 180.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await playRow(ctx, 1);
  });

  beat('part-three', {
    learn: 'Part three: every pair of rays with the same endpoint gets exactly one measure, never more than 180°: the short way around.',
    teach: 'Part three: one measure per angle.',
    ask: 'Can one angle have two different measures?',
    answer: 'No: part three gives every pair of rays exactly one measure, between 0 and 180. We never take the long way around.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await playRow(ctx, 2);
  });

  beat('part-four', {
    learn: `Part four: to find the measure, subtract the coordinates of the two sides and drop any minus sign: ${nb('∡AOB = |a − b|')}.`,
    teach: 'Part four: the measure is |a − b|.',
    ask: 'What does part four say, and what do the bars mean?',
    answer: 'Subtract the coordinates of the sides and take the absolute value: the measure is |a − b|. The bars drop a minus sign: |−7| = 7.',
  }, async (ctx) => {
    tints(ctx, TT.four);
    ctx.say();
    await playRow(ctx, 3);
  });

  beat('ruler-again', {
    learn: `Remember the Ruler Postulate? On a ruler, points with coordinates $a$ and $b$ are ${nb('|a − b|')} apart. Same idea, for rays.`,
    teach: 'Like the Ruler Postulate: AB = |a − b|.',
    ask: 'How is the Protractor Postulate like the Ruler Postulate?',
    answer: 'Both number things one to one (points on a line, rays of a half-turn) and both find a size as |a − b|: a distance AB, a measure ∡AOB.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.wait(0.3);
    // the ruler and its words write; then |a − b| flies down from part four: the same rule, for points
    const g = S.rows[4], tail = g.tail;
    dyn(g);
    await ctx.play(LaggedStart(g.filter((m) => m !== tail).map((m) => (m instanceof Label ? Write(m, { runTime: 0.9 }) : Create(m, { runTime: 0.6 }))), { lagRatio: 0.2 }));
    await ctx.play(TransformMatchingTex(M('', tail.at, { size: 19 }), tail, { extra: S.rows[3].filter((m) => m instanceof Label), runTime: 1.3 }));
    await ctx.play(Indicate([...S.rows[3].filter((m) => m instanceof Label), tail], { scale: 1.08, runTime: 0.8 }));
  });

  // ================================================================== xy
  const VX = [-6, -1], VY = [2, -1];
  const LONGER = [-7, -2.3, 7.4, 4.4];
  beat('xy', {
    learn: 'Two new angles side by side. ∠X has long sides and ∠Y has short sides. Here X and Y are just names for the two angles.',
    teach: 'Long sides on X, short sides on Y.',
    ask: 'What is different about the two drawings?',
    answer: 'The sides of ∠X are drawn long and those of ∠Y short; they also open by different amounts.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    // the answer boxes of the next step are measured now, so the figure is framed once for both steps
    const w = (S.opts = options(ctx, [{ id: 'X', text: '\\angle X', tex: true }, { id: 'Y', text: '\\angle Y', tex: true }, { id: 'same', text: 'The same size' }]));
    ctx.frameNow(LONGER, { insets: w.inset(), pad: pad(ctx) });
    const Ls = (S.len = { x: 5, y: 2.2 });
    const sides = (V, a, b, key) => [a, b].map((h) => {
      const tip = () => polar(V, Ls[key], h);
      const ln = Line(V, tip(), { stroke: K.text, width: 2.5, z: 8 });
      ln.addUpdater((m) => { m.pts = [V, tip()]; });
      const head = W.chevron(tip, [Math.cos(h * RAD), Math.sin(h * RAD)], { stroke: K.text, width: 2.5, z: 8 });
      return [ln, head];
    });
    S.sx = sides(VX, 5, 45, 'x');
    S.sy = sides(VY, 25, 80, 'y');
    S.vx = whiteDot(VX); S.vy = whiteDot(VY);
    S.nx = angleName('\\angle X', VX, ctx, 24); S.ny = angleName('\\angle Y', VY, ctx, 24);
    dyn(S.sx, S.sy, S.vx, S.vy, S.nx, S.ny);
    await ctx.play(LaggedStart([FadeIn([S.vx, S.vy], { runTime: 0.4 }), Create(S.sx.flat(), { runTime: 0.8 }), Create(S.sy.flat(), { runTime: 0.8 }), Write([S.nx, S.ny], { runTime: 0.6 })], { lagRatio: 0.45 }));
  });

  // ================================================================== longer
  beat('longer', {
    learn: 'A friend says ∠X is larger: its sides are longer. Which has the larger measure? Tap ∠X, ∠Y or “The same size”, then tap the › arrow.',
    teach: 'Tap ∠X, ∠Y or “The same size”, then tap ›.',
    ask: 'Why might someone think ∠X is larger? How would you set them straight?',
    answer: 'Its sides are drawn longer. But an angle’s sides are rays, which never end; its size is its measure. ∡X = 40° and ∡Y = 55°, so ∠Y is larger.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const n = ctx.narrow;
    const w = S.opts;
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'Y' });
    tints(ctx, TT.xy); // the gold measures, only once they are drawn
    ctx.say(g === 'Y' ? '∠Y: 55° against 40°. ∠X only looks bigger because its sides are drawn longer. Sides are rays; they never end.'
      : g === 'same' ? 'Not the same: the protractor says ∡X = 40° and ∡Y = 55°, so ∠Y opens wider. Drawn length does not change the opening.'
      : '∠X’s sides are drawn longer, but sides are rays with no end. The protractor says ∡X = 40° and ∡Y = 55°, so ∠Y is larger.', 'Both angles, measured.');
    await ctx.play(w.reveal('Y'));
    // one protractor slides from angle to angle
    S.pr = AN.protractor(ctx.scene, { at: VX, kind: 'half', r: 2.1, base: 0, ticks: { every: 10, minor: 0, label: [0, 90, 180] }, id: 'sl', numColor: K.muted, size: n ? 11 : 13 });
    const rx = S.pr.readout(fake({ a: 5, b: 45 }), ['a', 'b'], { color: K.coord });
    const ry = S.pr.readout(fake({ a: 25, b: 80 }), ['a', 'b'], { color: K.coord });
    const ax = AN.arc(ctx.scene, VX, polar(VX, 1, 5), polar(VX, 1, 45), { label: 'measure', color: K.meas, rpx: 30, fill: 0.16, size: n ? 17 : 20, labelGap: 6 });
    const ay = AN.arc(ctx.scene, VY, polar(VY, 1, 25), polar(VY, 1, 80), { label: 'measure', color: K.meas, rpx: 30, fill: 0.16, size: n ? 17 : 20, labelGap: 6 });
    dyn(S.pr.mobs, rx, ry, ax, ay, ax.parts.wedge, ax.parts.label, ay.parts.wedge, ay.parts.label);
    // on a phone the camera follows the protractor so its numbers stay readable
    const fz = (box) => (n ? ctx.frame(box, { insets: w.inset(), pad: pad(ctx), runTime: 1.2 }) : null);
    await ctx.play(AnimGroup([S.pr.show({ runTime: 1 }), fz([-8.3, -1.5, -1.5, 3.0])].filter(Boolean)));
    await ctx.play(AnimGroup([rx.show(), ax.show()]));
    await ctx.wait(0.8);
    await ctx.play(AnimGroup([rx.hide(), S.pr.moveTo({ at: VY }, { runTime: 1.6 }), fz([-0.9, -1.5, 4.9, 3.0])].filter(Boolean)));
    await ctx.play(AnimGroup([ry.show(), ay.show()]));
    await ctx.wait(0.8);
    await ctx.play(AnimGroup([ry.hide(), S.pr.hide(), fz(LONGER)].filter(Boolean)));
  });

  // ================================================================== stretch
  beat('stretch', {
    learn: 'Watch the sides swap lengths. The measures stay 40° and 55°: size is how wide an angle opens, not how long its sides are drawn.',
    teach: 'Watch the sides swap lengths.',
    ask: 'Does drawing the sides longer change an angle’s measure?',
    answer: 'No. The sides are rays, which never end; only the opening between them counts.',
  }, async (ctx) => {
    tints(ctx, TT.xy);
    ctx.say();
    // the sides trade lengths; both measures stay
    await ctx.play(tween(S.len, { x: 2.2, y: 5 }, { runTime: 2 }));
  });

  // ================================================================== kinds: acute, right, obtuse, straight
  const KIND_WORDS = ['acute', 'right', 'obtuse', 'straight'];
  const legTo = (ctx, to) => ctx.play(S.f3.turn('r', to, { runTime: 1.3, rateFunc: E.rate.linear }));
  beat('kinds', {
    learn: 'Angles get names by their size. Watch a ray turn up from 0: while the angle is under 90°, it is *acute*, Latin for sharp.',
    teach: 'Under 90°: acute.',
    ask: 'Is a 45° angle acute?',
    answer: 'Yes: its measure is less than 90°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    await wipe(ctx);
    ctx.frameNow(HALF_UP, { insets: sideIns(ctx, 64), pad: pad(ctx) });
    S.p0 = AN.protractor(ctx.scene, { at: O, kind: 'half', r: 4, base: 0, ticks: { every: 10, minor: 1, label: lstep(ctx.scene.cam.s) }, id: 'p0' });
    dyn(S.p0.mobs);
    await ctx.play(S.p0.show({ runTime: 1.2 }));
    S.f3 = AN.fan(ctx.scene, { at: O, len: 4.3, numbering: { base: 0, dir: 1 }, rays: [{ id: 'b', deg: 0 }, { id: 'r', deg: 0 }] });
    S.pk = AN.arc(ctx.scene, O, [1, 0], () => polar(O, 1, S.f3.ray('r').deg()), { dir: 'ccw', label: (m) => `${Math.round(m)}^{\\circ}`, color: K.meas, rpx: n ? 38 : 56, fill: 0.16, size: n ? 17 : 20, labelGap: n ? 2 : 14 });
    dyn(S.f3.mobs, S.pk, S.pk.parts.wedge, S.pk.parts.label);
    await ctx.play(S.f3.show({ lag: 0.2 }));
    const px = n ? 18 : 22, gap = 16 * ui;
    if (n) {
      const ws = KIND_WORDS.map((t) => W.measure(t, { size: px * ui }).w);
      const total = ws.reduce((x, y) => x + y, 0) + gap * 3;
      let x = centerX(ctx) - total / 2;
      S.words = KIND_WORDS.map((t, i) => { const m = T(t, [x + ws[i] / 2, rowY(ctx, 0)], { size: px, color: K.text }); x += ws[i] + gap; return m; });
    } else S.words = KIND_WORDS.map((t, i) => T(t, hudPos(ctx, i, false, 4), { size: px + 2, color: K.text }));
    dyn(S.words);
    await ctx.play(S.pk.show({ runTime: 0.3 }));
    await legTo(ctx, 40);
    await ctx.play(Write(S.words[0], { runTime: 0.6 }));
  });

  beat('right-angle', {
    learn: 'At exactly 90°, a quarter of a full turn, it is a *right angle*. A small square, not an arc, marks a right angle.',
    teach: 'Exactly 90°: a right angle.',
    ask: 'How is a right angle marked in a drawing?',
    answer: 'With a small square at the vertex instead of an arc.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await legTo(ctx, 90);
    await ctx.play(Write(S.words[1], { runTime: 0.6 }));
  });

  beat('obtuse', {
    learn: 'Between 90° and 180°, it is *obtuse*, from the Latin word for blunt: it opens wider than a right angle.',
    teach: 'Between 90° and 180°: obtuse.',
    ask: 'Is a 110° angle acute, right or obtuse?',
    answer: 'Obtuse: 110° is more than 90° and less than 180°.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await legTo(ctx, 140);
    await ctx.play(Write(S.words[2], { runTime: 0.6 }));
  });

  beat('straight-angle', {
    learn: 'At exactly 180°, the sides are opposite rays along one straight line: the *straight angle* you met before, now with its measure.',
    teach: 'Exactly 180°: a straight angle.',
    ask: 'Classify angles of 45°, 90°, 110° and 180°.',
    answer: 'Acute, right, obtuse, straight. (A straight angle has opposite rays, forming a line.)',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await legTo(ctx, 180);
    await ctx.play(Write(S.words[3], { runTime: 0.6 }));
  });

  // ================================================================== minutes, seconds, decimal
  // One degree is "opened up" like a fan, far off to the side of the protractor, so its sixtieths show as angles you can see.
  // The fan is only a picture: a real degree is far thinner, which the gray note says.
  const FAN0 = [30, 0], FAN1 = [70, 0];
  const FANLEN = 8, FANOPEN = 30;
  const FANBOX = (V) => [V[0] - 0.8, -1.3, V[0] + 9.8, 4.9];
  function openFan(ctx, V, big, small, note) {
    const n = ctx.narrow;
    const spokes = Array.from({ length: 61 }, (_, k) => Line(V, polar(V, FANLEN, FANOPEN * k / 60), { stroke: K.text, width: k === 0 || k === 60 ? 2 : 1, z: 6 }));
    const all = wedge(V, 0, FANOPEN, 0, FANLEN, { opacity: 0.14, z: 5 });
    const one = wedge(V, 0, FANOPEN / 60, 0, FANLEN, { opacity: 0.95, z: 7 });
    const lAll = new Label(big, { at: polar(V, FANLEN + 0.9, FANOPEN / 2), size: n ? 17 : 20, color: K.meas, z: 25 });
    const lOne = new Label(small, { at: [V[0] + FANLEN + 0.8, V[1] + 0.04], size: n ? 17 : 20, color: K.meas, z: 25 });
    const lNote = new Label(note, { at: [V[0] + 4, V[1] - 0.75], size: n ? 13 : 15, color: K.muted, z: 25 });
    return { dot: whiteDot(V), spokes, all, one, lAll, lOne, lNote };
  }
  const playFan = async (ctx, F) => {
    await ctx.play(AnimGroup([FadeIn([F.dot, F.all], { runTime: 0.6 }), Write([F.lAll, F.lNote], { runTime: 0.7 })]));
    await ctx.play(LaggedStart(F.spokes.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.02 }));
  };

  beat('minutes', {
    learn: 'A degree can be split too. Picture one degree opened up wide, then cut into 60 equal angles. Each is a *minute*, written 1′.',
    teach: 'One degree is 60 minutes.',
    ask: 'How many minutes make one degree?',
    answer: '60: 1° = 60′.',
  }, async (ctx) => {
    tints(ctx, TT.min);
    ctx.say();
    const n = ctx.narrow;
    const gone = kids(S.f3.mobs, S.pk, S.pk.parts.wedge, S.pk.parts.label, S.words);
    await ctx.play(FadeOut(gone, { runTime: 0.7 }));
    S.dyn = [...S.p0.mobs];
    // one degree of the protractor lights gold
    const g1 = wedge(O, 20, 21, 3.0, 4.0, { opacity: 0.8 });
    const l1 = new Label('1^{\\circ}', { at: polar(O, 4.45, 20.5), size: n ? 17 : 20, color: K.meas, z: 25 });
    S.deg1 = [g1, l1];
    dyn(g1, l1);
    await ctx.play(AnimGroup([FadeIn(g1, { runTime: 0.6 }), Write(l1, { runTime: 0.6 })]));
    await ctx.wait(0.4);
    // the camera moves to the opened-up degree: 60 thin angles, the first one lit
    const F = (S.fan1 = openFan(ctx, FAN0, '1^{\\circ}', "1'", '\\text{one degree, opened up wide}'));
    dyn(F.dot, F.all, F.spokes, F.one, F.lAll, F.lOne, F.lNote);
    await ctx.play(ctx.frame(FANBOX(FAN0), { insets: sideIns(ctx, 64), pad: 8, runTime: 2.2 }));
    await playFan(ctx, F);
    await ctx.play(AnimGroup([FadeIn(F.one, { runTime: 0.6 }), Write(F.lOne, { runTime: 0.6 })]));
    await sayLine(ctx, gd("1^{\\circ}=60'"), { size: 22 });
  });

  beat('seconds', {
    learn: 'Open one minute up the same way and cut it into 60 more. Each is a *second*, written 1″. So 60 seconds make a minute.',
    teach: 'One minute is 60 seconds.',
    ask: 'How many seconds make one minute?',
    answer: '60: 1′ = 60″.',
  }, async (ctx) => {
    tints(ctx, TT.sec);
    ctx.say();
    const F = (S.fan2 = openFan(ctx, FAN1, "1'", "1''", '\\text{one minute, opened up wide}'));
    dyn(F.dot, F.all, F.spokes, F.one, F.lAll, F.lOne, F.lNote);
    await ctx.play(Indicate(S.fan1.one, { scale: 1.02, runTime: 0.8 }));
    await ctx.play(ctx.frame(FANBOX(FAN1), { insets: sideIns(ctx, 64), pad: 8, runTime: 2.4 }));
    await playFan(ctx, F);
    await ctx.play(AnimGroup([FadeIn(F.one, { runTime: 0.6 }), Write(F.lOne, { runTime: 0.6 })]));
    await sayLine(ctx, gd("1'=60''"), { size: 22 });
  });

  beat('decimal', {
    learn: 'Back to the protractor. An angle of 20.7° opens 20 whole degrees (dim gold) and 0.7 of one more: the bright sliver, seen up close.',
    teach: '20.7°: 20 degrees and 0.7 of a degree.',
    ask: 'What does the .7 in 20.7° mean?',
    answer: 'Seven tenths of one degree, on top of 20 whole degrees.',
  }, async (ctx) => {
    tints(ctx, TT.dec, TT.sliver);
    ctx.say();
    await ctx.play(AnimGroup([FadeOut(kids(S.deg1, S.line), { runTime: 0.6 }), ctx.frame(HALF_UP, { insets: sideIns(ctx, 64), pad: pad(ctx), runTime: 2.2 })]));
    S.line = null;
    S.dyn = [...S.p0.mobs];
    // an actual 20.7-degree angle: a ray along 0 and a ray at 20.7
    const r0 = Line(O, polar(O, 4.3, 0), { stroke: K.text, width: 2.5, z: 9 });
    const r1 = Line(O, polar(O, 4.3, 20.7), { stroke: K.text, width: 2.5, z: 9 });
    const whole = wedge(O, 0, 20, 0, 4.0, { opacity: 0.35 });
    // the 0.7 of a degree lights only on the rim band, beside the ray, where the ray cannot hide it (and above the
    // protractor's own 20); its label sits just above the ray, inside the rim, clear of the screen's edge
    const g7 = wedge(O, 20, 20.7, 3.5, 4.0, { opacity: 0.95, z: 10 });
    const l7 = new Label('0.7^{\\circ}', { at: polar(O, 3.3, 23.5), size: ctx.narrow ? 16 : 18, color: K.meas, z: 25 });
    dyn(r0, r1, whole, g7, l7);
    // two rows share one left edge, so 20.7° stays still when the next step adds to it
    S.R = mathRows(ctx, gd("20.7^{\\circ}=20^{\\circ}42'"), { size: 24 });
    S.dRow = dyn(rowTex(S.R, gd('20.7^{\\circ}'), 0));
    await ctx.play(Write(S.dRow, { runTime: 0.9 }));
    await ctx.play(AnimGroup([Create(r0, { runTime: 0.6 }), Create(r1, { runTime: 0.8 })]));
    await ctx.play(FadeIn(whole, { runTime: 0.6 }));
    // the camera moves in on the rim between 19 and 22, where 0.7 of a degree is wide enough to see
    const box = [2.7, 0.9, 4.3, 1.7];
    await ctx.play(ctx.frame(box, { insets: sideIns(ctx, 64), pad: pad(ctx), runTime: 1.8 }));
    await ctx.play(AnimGroup([FadeIn(g7, { runTime: 0.6 }), Write(l7, { runTime: 0.6 })]));
  });

  beat('convert', {
    learn: 'A degree is 60 minutes, so 0.7 of a degree is 0.7 × 60 = 42 minutes. So 20.7° = 20°42′, said “20 degrees 42 minutes”.',
    teach: '0.7 × 60 = 42, so 20.7° = 20°42′.',
    ask: 'Write 20.7° in degrees and minutes.',
    answer: 'A degree is 60 minutes, so 0.7 × 60 = 42 minutes, and 20.7° = 20°42′.',
  }, async (ctx) => {
    tints(ctx, TT.dec, TT.conv);
    ctx.say();
    const R = S.R, ui = ctx.uiScale;
    const lhs = gd('0.7\\times60='), a = dyn(rowTex(R, lhs, 1)), b = dyn(rowTex(R, gd("42'"), 1, texW(ctx, lhs, R.px) + 0.3 * R.px * ui));
    await ctx.play(Write(a, { runTime: 0.8 }));
    await ctx.play(Write(b, { runTime: 0.5 }));
    await ctx.wait(0.4);
    // 20.7° stays; the 42′ flies up from the row below into its place
    const full = dyn(rowTex(R, gd("20.7^{\\circ}=20^{\\circ}42'"), 0));
    await ctx.play(TransformMatchingTex(S.dRow, full, { extra: [b], runTime: 1.3 }));
    S.dRow = full;
    await ctx.play(Indicate(full, { scale: 1.08, runTime: 0.7 }));
  });

  // ================================================================== your-turn
  const CALC = [-2.5, -3.3, 2.5, 3.3];
  const STRIP = [-5.2, -1.5, 5.2, 1.5];
  beat('your-turn', {
    learn: 'Your turn: a calculator says half of 19° is 9.5°. In degrees and minutes? Tap 9°5′, 9°30′ or 9°50′, then tap the › arrow.',
    teach: 'Your turn: tap 9°5′, 9°30′ or 9°50′.',
    ask: 'Write half of 19° in degrees and minutes. What goes wrong with 9°5′?',
    answer: '9.5° = 9°30′, since 0.5 × 60 = 30. 9°5′ treats the decimal as minutes, but a minute is a sixtieth of a degree, not a tenth.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const w = (S.opts = options(ctx, [{ id: 'm5', text: '9°5′' }, { id: 'm30', text: '9°30′' }, { id: 'm50', text: '9°50′' }], { markWrong: true }));
    ctx.frameNow(CALC, { insets: w.inset(), pad: pad(ctx) });
    const calc = FIG.calculator([0, 0]);
    const px = Math.max(12, Math.min(26, 3.6 * ctx.scene.cam.s / 6.2 / ui));
    const disp = new Label('19\\div2=9.5', { at: calc.displayAt, size: px, color: K.text, z: 7 });
    S.calc = [...calc.mobs, disp];
    dyn(S.calc);
    await ctx.play(LaggedStart([Create(calc.body, { runTime: 0.9 }), Create(calc.display, { runTime: 0.6 }), LaggedStart(calc.keys.map((k) => Create(k, { runTime: 0.3 })), { lagRatio: 0.05 }), Write(disp, { runTime: 1 })], { lagRatio: 0.35 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm30' });
    tints(ctx, TT.half);
    ctx.say(g === 'm30' ? 'Right: half a degree is half of 60 minutes, 30 minutes. 9.5° = 9°30′.'
      : g === 'm5' ? 'The .5 means half a degree, not 5 minutes. Half of 60 minutes is 30, so 9.5° = 9°30′.'
        : 'Minutes come in sixties, not hundreds: 0.5 × 60 = 30. So 9.5° = 9°30′.', 'Half a degree, in minutes.');
    await ctx.play(w.reveal('m30'));
    // the degree from 9 to 10 splits into 60 minutes; the first 30 light up
    await ctx.play(AnimGroup([FadeOut(S.calc, { runTime: 0.6 }), ctx.frame(STRIP, { insets: merge(w.inset(), { top: Math.ceil(64 * ui) }), pad: pad(ctx), runTime: 1.1 })]));
    S.dyn = [];
    const x0 = -4.5, dx = 0.15;
    const frame = Poly([[x0, -0.4], [x0 + 60 * dx, -0.4], [x0 + 60 * dx, 0.4], [x0, 0.4]], { closed: true, stroke: K.text, width: 2, z: 8, join: 'miter' });
    const ticks = Array.from({ length: 61 }, (_, k) => Line([x0 + k * dx, -0.4], [x0 + k * dx, k % 5 === 0 ? 0.55 : 0.4], { stroke: K.muted, width: 1, z: 7, cap: 'butt' }));
    const lit = Array.from({ length: 30 }, (_, k) => Poly([[x0 + k * dx, -0.4], [x0 + (k + 1) * dx, -0.4], [x0 + (k + 1) * dx, 0.4], [x0 + k * dx, 0.4]], { closed: true, stroke: 'none', width: 0, fill: K.meas, fillOpacity: 0.85, z: 6 }));
    const lab = (s, at, dy, color = K.meas) => new Label(s, { at, dy: dy * ui, size: n ? 17 : 20, color, z: 25 });
    const l9 = lab('9^{\\circ}', [x0, -0.4], 26), l10 = lab('10^{\\circ}', [x0 + 60 * dx, -0.4], 26), l30 = lab("30'", [x0 + 30 * dx, -0.4], 26);
    dyn(frame, ticks, lit, l9, l10, l30);
    await ctx.play(AnimGroup([Create(frame, { runTime: 0.9 }), LaggedStart(ticks.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.02 }), Write([l9, l10], { runTime: 0.7 })]));
    await ctx.play(LaggedStart(lit.map((m) => FadeIn(m, { runTime: 0.25 })), { lagRatio: 0.06 }));
    await ctx.play(Write(l30, { runTime: 0.6 }));
    // 9.5° on top, the minutes under it; then the 30′ flies up into the answer while 9.5° stays still
    const R = mathRows(ctx, gd("9.5^{\\circ}=9^{\\circ}30'"), { size: 24, top: true });
    const top = dyn(rowTex(R, gd('9.5^{\\circ}'), 0)), lhs = gd('0.5\\times60=');
    const a = dyn(rowTex(R, lhs, 1)), b = dyn(rowTex(R, gd("30'"), 1, texW(ctx, lhs, R.px) + 0.3 * R.px * ui));
    await ctx.play(Write(top, { runTime: 0.7 }));
    await ctx.play(LaggedStart([Write(a, { runTime: 0.8 }), Write(b, { runTime: 0.5 })], { lagRatio: 0.7 }));
    await ctx.wait(0.3);
    const full = dyn(rowTex(R, gd("9.5^{\\circ}=9^{\\circ}30'"), 0));
    await ctx.play(TransformMatchingTex(top, full, { extra: [b], runTime: 1.3 }));
    await ctx.play(Indicate(full, { scale: 1.1, runTime: 0.8 }));
  });

  // ================================================================== confess
  beat('confess', {
    learn: 'I have to confess: that landing picture wasn’t drawn at 3°. A protractor on it reads 15°. I drew it steeper so you could see the plane.',
    teach: 'The landing picture, measured.',
    ask: 'At what angle was the first picture really drawn?',
    answer: '15°, five times too steep. A true 3° path is much flatter.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.three, TT.fifteen);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    ctx.frameNow(LAND_TOP(ctx), { pad: pad(ctx) });
    const L = (S.land = landing(ctx, { arcPx: n ? 40 : 0 }));
    L.pl.x = FAR.x; L.pl.y = FAR.y;
    dyn(L.ground, L.strip, L.path, L.plane, L.arc, L.brace, L.braceLab, L.note);
    await ctx.play(LaggedStart([Create(L.ground, { runTime: 0.8 }), Create(L.strip, { runTime: 0.5 }), Create(L.path, { runTime: 0.8 }), FadeIn(L.plane, { runTime: 0.6 }), L.arc.show(), Write(L.note, { runTime: 0.6 }), Create(L.brace, { runTime: 0.6 }), Write(L.braceLab, { runTime: 0.6 })], { lagRatio: 0.25 }));
    await ctx.wait(0.4);
    // a half protractor, its base along the ground, slides onto the touchdown point
    const pr = (S.pr = AN.protractor(ctx.scene, { at: [-5.5, 0], kind: 'half', r: 3.2, base: 180, dir: -1, ticks: { every: 10, minor: 0, label: n ? [90, 180] : [30, 60, 90, 120, 150, 180] }, id: 'land' }));
    const ro = (S.ro15 = pr.readout(fake({ p: 165 }), ['p'], { color: K.coord }));
    dyn(pr.mobs, ro);
    await ctx.play(AnimGroup([FadeOut(L.note, { runTime: 0.5 }), pr.show({ runTime: 1.2 })]));
    await ctx.play(pr.moveTo({ at: Z }, { runTime: 1.8 }));
    // no zoom, even on a phone: the plane four miles out stays in the picture the caption talks about
    // on a phone the 3° label, the teal 15 and a gold 15° inside the ring would all meet in one small wedge:
    // the gold label goes just outside the ring instead, and it replaces the teal reading
    const Rpx = 3.2 * ctx.scene.cam.s;
    const a15 = AN.arc(ctx.scene, Z, [-1, 0], [-1, T15], { color: K.meas, rpx: Math.round(0.6 * Rpx / ui), label: '15^{\\circ}', size: n ? 18 : 22, labelGap: Math.round(0.72 * Rpx / ui) });
    S.a15 = a15;
    dyn(a15, a15.parts.wedge, a15.parts.label);
    await ctx.play(ro.show());
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([L.arc.hide(), a15.show(), ...(n ? [ro.hide()] : [])]));
  });

  // ================================================================== the scale drawing: scale, draw3, four-inches, height
  const SCALE = [-9.7, -2.9, 1.2, 1.9];
  const H3 = 8 * Math.tan(3 * RAD);       // the 3-degree path's height over 4 inches (world units = 2 per inch)
  const topIns = (ctx) => ({ top: Math.ceil(52 * ctx.uiScale) });
  beat('scale', {
    learn: 'To read the height we need a true 3° picture, but four real miles can’t fit on a page. How could we shrink it and keep its angle?',
    teach: 'How could it shrink and keep its angle?',
    ask: 'How could four miles fit on a page without changing the angle?',
    answer: 'Shrink every length by the same amount. The next step shows that the angle then stays the same.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const n = ctx.narrow, L = S.land;
    // the gold 15° (a mark of fixed size on screen) goes; the protractor stays on the picture with its teal 15,
    // so the next step can shrink the two together and the protractor can still be read
    await ctx.play(S.a15.hide());
    if (n) await ctx.play(S.ro15.show());
    await ctx.play(Indicate([L.brace, L.braceLab], { scale: 1.15, runTime: 0.9 }));
    await ctx.wait(0.8);
  });

  beat('shrink', {
    learn: 'Shrink every length by the same amount and the angle stays: the protractor shrinks too, yet still reads 15. Such a drawing is *to scale*.',
    teach: 'Watch it shrink; it still reads 15.',
    ask: 'Does shrinking every length by the same amount change the angle?',
    answer: 'No. The picture gets smaller but keeps its shape, so every angle stays the same: the protractor, shrunk with it, still reads 15, so the angle is still 15°. Such a drawing is drawn to scale.',
  }, async (ctx) => {
    tints(ctx, TT.read15);
    ctx.say();
    // the camera backs away: every length of the landing picture, the protractor's too, shrinks by the same factor about
    // its middle; the protractor stays on the touchdown point and goes on reading 15
    const b = LAND_TOP(ctx), k = ctx.narrow ? 1.8 : 2.6, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
    await ctx.play(ctx.frame([cx - (cx - b[0]) * k, cy - (cy - b[1]) * k, cx + (b[2] - cx) * k, cy + (b[3] - cy) * k], { pad: pad(ctx), runTime: 2.8 }));
    await ctx.play(Indicate(S.ro15, { scale: 1.3, runTime: 0.9 }));
  });

  beat('ruler', {
    learn: 'Now a true drawing to scale, 1 inch for 1 mile. The ground becomes a ruler in inches: 0 at the touchdown point, counting left.',
    teach: 'To scale: 1 inch for 1 mile, on a ruler.',
    ask: 'What does 1 inch stand for, and where is the 0 of the ruler?',
    answer: '1 inch on the drawing stands for 1 mile. The 0 is the touchdown point; the numbers grow to the left, back along the ground the plane flew over.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow;
    ctx.frameNow(SCALE, { insets: topIns(ctx), pad: pad(ctx) });
    const note = T('1 inch = 1 mile', [centerX(ctx), rowY(ctx, 0)], { size: n ? 15 : 17, color: K.muted });
    S.line = note;
    dyn(note);
    await ctx.play(Write(note, { runTime: 0.8 }));
    // the ground becomes a ruler in inches, 1 inch for 1 mile, touchdown at 0
    const ruler = NL.line(ctx.scene, { look: 'ruler', y: 0, at: 0, dir: -1, unit: 2, span: [0, 4.5], ticks: { every: 1, label: 1, minor: 0.1 }, id: 'inch' });
    S.ruler = ruler;
    dyn(ruler.mobs);
    await ctx.play(ruler.show());
  });

  beat('draw3', {
    learn: 'Set the protractor’s center on the touchdown point, its 0 on the ground. The path goes through the teal 3 on the protractor.',
    teach: 'Watch the path go through the 3 mark.',
    ask: 'How do you draw a 3° angle at the touchdown point?',
    answer: 'Put the protractor’s center on the touchdown point with its 0 along the ground, mark 3, and draw the ray through the mark.',
  }, async (ctx) => {
    tints(ctx, TT.teal3);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const pr = AN.protractor(ctx.scene, { at: Z, kind: 'half', r: 1.7, base: 180, dir: -1, ticks: { every: 10, minor: 0, label: n ? [90, 180] : [30, 60, 90, 120, 150, 180] }, id: 'scale' });
    const ro = pr.readout(fake({ p: 177 }), ['p'], { color: K.coord });
    const ray = Line(Z, polar(Z, 9.2, 177), { stroke: K.text, width: 2, z: 9 });
    const a3 = AN.arc(ctx.scene, Z, [-1, 0], polar(Z, 1, 177), { color: K.meas, rpx: 54 });
    // the angle is too thin to hold its label: the 3° sits just above the ray, beyond the arc, at any zoom
    const l3 = new Label('3^{\\circ}', { at: Z, size: n ? 17 : 20, color: K.meas, z: 25 });
    l3.addUpdater((m, sc) => { m.at = polar(Z, 64 * ui / sc.cam.s, 177); m.dy = -14 * ui; });
    S.draw = [pr.mobs, ro, ray, a3, a3.parts.wedge, a3.parts.label, l3];
    dyn(S.draw);
    // on a phone the camera moves in on the protractor so its numbers can be read
    if (n) await ctx.play(ctx.frame([-2.3, -1.2, 2.1, 2.2], { insets: topIns(ctx), pad: pad(ctx), runTime: 1.2 }));
    await ctx.play(pr.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([ro.show(), Create(ray, { runTime: 1.4 })]));
    await ctx.play(AnimGroup([a3.show(), Write(l3, { runTime: 0.6 })]));
  });

  beat('four-inches', {
    learn: 'Four miles out is 4 inches out on the drawing. From there, go straight up to the path: that segment is the plane’s height.',
    teach: 'At 4 inches, go up to the path.',
    ask: 'Where on the drawing is the plane four miles before touchdown?',
    answer: 'Above the 4-inch mark, where a line straight up meets the 3° path.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    S.hseg = Line([-8, 0], [-8, H3], { stroke: K.alt, width: 5, z: 10, cap: 'butt' });
    dyn(S.hseg);
    if (ctx.narrow) await ctx.play(ctx.frame([SCALE[0], SCALE[1], SCALE[2] + 0.9, SCALE[3]], { insets: topIns(ctx), pad: pad(ctx), runTime: 1.2 }));
    await ctx.play(Create(S.hseg, { runTime: 0.9 }));
  });

  beat('height', {
    learn: 'Lay the segment along the ruler: a little over 0.2 inch, about 0.21. At 1 inch for 1 mile, the plane is 0.21 mile up: about 1,100 feet.',
    teach: 'About 0.21 inch: about 1,100 feet.',
    ask: 'How high is the plane four miles before touchdown?',
    answer: 'About 0.21 inch on the drawing, so about 0.21 mile ≈ 0.21 × 5,280 ≈ 1,100 feet.',
  }, async (ctx) => {
    tints(ctx, TT.alt);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    // zoom in; the height swings down to lie along the ruler
    await ctx.play(ctx.frame([-8.9, -1.9, -7.1, 1.0], { insets: topIns(ctx), pad: 8, runTime: 2 }));
    await ctx.play(Transform(S.hseg, { pts: [[-8, 0], [-8 + H3, 0]] }, { runTime: 1.4 }));
    S.hl = new Label('0.21\\text{ in}', { at: [-8 + H3 / 2, 0], dy: -22 * ui, size: n ? 17 : 20, color: K.alt, z: 25 });
    dyn(S.hl);
    await ctx.play(Write(S.hl, { runTime: 0.8 }));
    // the 0.21 flies up from the ruler into the sum (a copy leaves; the label on the ruler stays)
    const tex = al('0.21\\times5{,}280\\approx1{,}100\\text{ feet}'), old = S.line;
    const eq = M(tex, hudPos(ctx, 0, true, 1), { size: fitTex(tex, ctx, n ? 18 : 22, stageW(ctx)) });
    S.line = eq;
    dyn(eq);
    const g = ghost(ctx, '0.21\\text{ in}', { at: [-8 + H3 / 2, 0], dy: -22 * ui, size: n ? 17 : 20, color: K.alt, z: 25 });
    await ctx.play(AnimGroup([old && hasKid(old) ? FadeOut(old, { runTime: 0.4 }) : null, TransformMatchingTex(g, eq, { key: [['0.21', '0.21']], runTime: 1.4 })].filter(Boolean)));
  });

  // ================================================================== resolve
  beat('resolve', {
    learn: 'Back to your guess. On the line of feet, the blue mark shows the measured height, about 1,100 feet.',
    teach: 'Your guess and the measured height.',
    ask: 'How close was your guess to 1,100 feet?',
    answer: 'The measured height is about 1,100 feet (trigonometry gives 1,107): a fifth of a mile, four miles out.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    // the held guess comes back
    const drawing = kids(S.ruler.mobs, S.draw, S.hseg, S.hl);
    await ctx.play(FadeOut(drawing, { runTime: 0.7 }));
    S.dyn = [S.line];
    ctx.frameNow([-11, -1.9, 3, 1.9], { insets: topIns(ctx), pad: pad(ctx) });
    const nl = (S.alt = altLine(ctx, 0, 'alt2'));
    const feet = feetWord(ctx, 0);
    dyn(nl.mobs, feet);
    await ctx.play(AnimGroup([nl.show(), Write(feet, { runTime: 0.6 })]));
    const w = nl.marker({ id: 'how2', range: [0, 6000], snap: 100, start: 3000, label: 'Your guess for the height in feet' });
    w.setDraft(S.how === undefined ? 1100 : S.how);
    w.lock();
    dyn(w.mobs);
    await ctx.wait(0.5);
    const close = Math.abs((S.how === undefined ? 1100 : S.how) - 1100) <= 300;
    ctx.say(close ? 'About 1,100 feet, close to your guess. Four miles out, the plane is only a fifth of a mile up: 3° is gentle.'
      : `You guessed ${LAND.fmtFeet(S.how)} feet; it’s about 1,100. Four miles out, the plane is only a fifth of a mile up: 3° is gentle.`, 'Your guess and the measured height.');
    await ctx.play(w.reveal(1100, { tol: 300 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    'Angles are measured in degrees: a full turn is 360°, and a half-turn is 180°.',
    'The Protractor Postulate: with the protractor’s center on the vertex, the sides get coordinates a and b, and the measure is |a − b|.',
    'An angle’s size is how wide it opens, not how long its sides are drawn.',
    'Acute: under 90°. Right: exactly 90°. Obtuse: between 90° and 180°. Straight: exactly 180°.',
    '1° = 60′ (60 minutes) and 1′ = 60″ (60 seconds). So 20.7° = 20°42′.',
  ];
  beat('takeaway', {
    learn: 'Five things to keep. The Protractor Postulate is the key one: it turns measuring an angle into a subtraction.',
    teach: 'What to keep from this lesson.',
    ask: 'State the Protractor Postulate. How do you measure an angle with a protractor?',
    answer: 'The rays of a half-turn can be numbered 0 to 180, one number per ray and one ray per number; each pair of rays has one measure, |a − b|. Put the center on the vertex, read both sides, subtract.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tints(ctx);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    // on a laptop the list is a centered column, not the full width, so the lines stay short enough to read
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    // lines per item, by measuring the words in the page's font, so the rows stack without touching
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 12 : 12) * ui;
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
    dyn(S.keep);
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser
  beat('teaser', {
    learn: 'Next: Earth from above the North Pole. 24 rays mark the time zones; the date line turns with Earth. Which ray is between two others?',
    teach: 'Next: Betweenness of Rays.',
    ask: 'Can you always tell by looking which of three rays is between the other two?',
    answer: 'Not always; the next lesson defines it with coordinates.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    const n = ctx.narrow;
    ctx.frameNow([-6.6, -6.6, 6.6, 6.6], { pad: pad(ctx) });
    const rays = Array.from({ length: 24 }, (_, k) => Line(O, polar(O, 5.2, 90 + 15 * k), { stroke: K.muted, width: 1.2, z: 4 }));
    const disk = Poly(Array.from({ length: 72 }, (_, k) => polar(O, 2.4, 5 * k)), { closed: true, stroke: K.text, width: 2, fill: '#000000', z: 6 });
    // loose coastlines that turn with the Earth
    const ang = (S.turnAng = { a: 0 });
    const smooth = (pts, k = 8) => {
      const out = [], m = pts.length;
      for (let i = 0; i < m; i++) {
        const p0 = pts[(i + m - 1) % m], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[(i + 2) % m];
        for (let j = 0; j < k; j++) {
          const t = j / k, t2 = t * t, t3 = t2 * t;
          out.push([0, 1].map((d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3)));
        }
      }
      return out;
    };
    const lands = [
      [[0.4, 1.3], [1.0, 1.75], [1.65, 1.35], [1.45, 0.75], [0.9, 0.5]],
      [[-0.5, -0.5], [-1.05, -0.1], [-1.5, -0.7], [-1.2, -1.5], [-0.6, -1.3]],
      [[0.5, -0.9], [1.0, -1.45], [1.5, -1.0], [1.1, -0.55]],
    ].map((pts) => smooth(pts));
    const coast = lands.map((pts) => {
      const at = (p) => { const c = Math.cos(ang.a * RAD), s = Math.sin(ang.a * RAD); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
      const m = Poly(pts.map(at), { closed: true, stroke: K.muted, width: 1.5, z: 7, fill: K.muted, fillOpacity: 0.18 });
      m.addUpdater(() => { m.pts = pts.map(at); });
      return m;
    });
    const dl = Line(O, polar(O, 5.2, 210), { stroke: K.alt, width: 3, z: 9 });
    dl.addUpdater(() => { dl.pts = [O, polar(O, 5.2, 210 + ang.a)]; });
    const hours = [['midnight', 90], ['6 a.m.', 180], ['noon', 270], ['6 p.m.', 0]].map(([t, h]) => new Label(`\\text{${t}}`, { at: polar(O, 5.9, h), size: n ? 13 : 15, color: K.muted, z: 25 }));
    dyn(rays, disk, coast, dl, hours);
    await ctx.play(LaggedStart(rays.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.05 }));
    await ctx.play(AnimGroup([Create(disk, { runTime: 1 }), LaggedStart(coast.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 })]));
    await ctx.play(AnimGroup([Create(dl, { runTime: 0.8 }), Write(hours, { runTime: 0.8 })]));
    await ctx.play(tween(ang, { a: 75 }, { runTime: 3 }));
  });

  root.LESSON = { title: 'The Protractor Postulate', beats };
})(window);
