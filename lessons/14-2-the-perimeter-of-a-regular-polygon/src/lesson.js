// "The Perimeter of a Regular Polygon": the opening quote, then the beats, written for someone meeting the topic for the
// first time: every figure is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (turtle) resets it, and every new picture starts from a cleared stage, so replaying the
// beats up to any step rebuilds the same picture. S.walk keeps the held guess (radius-q), judged in resolve.
// Colors (figures.js): polygons, sides, points, names and N white; the turtle's trail and every perimeter ρ pink; radii and r
// gold; the apothem teal; the central angle and its half lavender; circles, notes and counters gray. The learner's guess is
// yellow and the truth blue; green and red only mean right and wrong. Captions take the colors of what they name (tint),
// never more than three tinted symbols in a caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Arc, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait, Shift, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K;
  const { TURTLE, PENT, LINE, HEX, DOUBLE, YT, TEASER } = FIG;
  const P = PENT.P;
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
    const walk = S.walk;
    reset();
    S.walk = walk;
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = [...new Set(flat(ms))]; return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 0.8) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const merge = (...ins) => { const o = {}; for (const i of ins) for (const k in (i || {})) o[k] = (o[k] || 0) + i[k]; return o; };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const since = (ctx, before) => ctx.scene.mobs.filter((m) => !before.has(m));
  const nm = (ctx) => (ctx.narrow ? 15 : 19);
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const lw = (ctx) => (ctx.narrow ? 1.6 : 2);
  const seg = (p, q, o = {}) => new PathMob([p, q], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
  const poly = (pts, o = {}) => new PathMob(pts, Object.assign({ closed: true, stroke: K.white, width: 2, z: 6, join: 'miter' }, o));
  const fill = (pts, color = K.muted, op = 0.22) => new PathMob(pts, { closed: true, stroke: 'none', width: 0, z: 1, style: { fill: color, fillOpacity: op } });
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || nm(ctx), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a point: a dot with its white name, heading nameDeg from it
  const point = (ctx, p, name, nameDeg = 225, o = {}) => {
    const dot = new Dot(p, { r: o.r || 4.5, style: { fill: K.white, stroke: 'none' }, z: o.z || 20 });
    const off = (o.gap || 15) * ctx.uiScale, a = nameDeg * Math.PI / 180;
    const lab = label(ctx, CH8.nameTex(name), p, K.white, { dx: Math.cos(a) * off, dy: -Math.sin(a) * off, z: 21 });
    return { dot, lab, mobs: [dot, lab], show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt }), Write(lab, { runTime: rt })]) };
  };
  const arcMobs = (a) => (a ? [a, a.parts && a.parts.wedge, a.parts && a.parts.label].filter(Boolean) : []);
  // an angle mark at v from the direction of p to the direction of q (the short way), white unless told
  const mark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ctx.narrow ? 20 : 26, color: K.white, width: 1.8, label: '', size: ctx.narrow ? 13 : 16, labelGap: ctx.narrow ? 9 : 12, z: 12 }, o));
  const ticks = (ctx, p, q, n = 1, o = {}) => CH5.ticks(ctx.scene, p, q, n, Object.assign({ len: ctx.narrow ? 9 : 11, z: 14 }, o));
  const tc = (color, tex) => `\\textcolor{${color}}{${tex}}`;
  const rm = (s) => `\\mathrm{${s}}`;
  const HALF = '\\tfrac{180^\\circ}{n}'; // in captions
  const HALF_EQ = '\\dfrac{180^\\circ}{n}'; // in the equation stack, where a text-size fraction is too small to read
  const S2 = '\\dfrac{s}{2}';

  // ---------------------------------------------------------------- caption colors (on top of LESSON.tint)
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const off = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...off, ...list]);
  }

  // ---------------------------------------------------------------- the equation stack
  // right of the figure on a wide stage, on top on a narrow one (at most four lines there)
  // on a phone the stack is centered on top; keep it clear of the Back and Continue strips (48 px each side, plus a margin)
  const narrowW = (ctx) => Math.min(300, (ctx.size.w - 120) / ctx.uiScale);
  const eqsAt = (ctx) => CH8.eqs(ctx.scene, { place: ctx.narrow ? 'top' : 'right', width: ctx.narrow ? narrowW(ctx) : 300, size: ctx.narrow ? 16 : 19 });
  // morph a line in place, with symbols flying in from other lines (ids) and from figure labels (labels)
  // (CH8.eqs morph takes only its own lines as donors, so the stack is updated and the morph is made here)
  function morphX(q, id, tex, o = {}) {
    const from = q.line(id);
    q.morph(id, tex);
    const to = q.line(id);
    const extra = [...(o.ids || []).map((i) => q.line(i)), ...(o.labels || [])];
    return TransformMatchingTex(from, to, { extra, key: o.key || [], runTime: o.runTime ?? 1.2 });
  }
  // a new stack with the given lines, in order: a line with no tex is kept (it glides to its new place), a line with tex is
  // new (written after the glide), and every old line not listed fades
  async function restack(ctx, spec) {
    const old = S.eq, q = eqsAt(ctx);
    for (const e of spec) q.add(e.id, e.tex != null ? e.tex : old.tex(e.id), e.color ? { color: e.color } : {});
    const kept = spec.filter((e) => e.tex == null).map((e) => e.id);
    const keptMobs = new Set(kept.map((id) => old.line(id)));
    const anims = [fadeAll(old.mobs.filter((m) => !keptMobs.has(m)), 0.4)];
    for (const id of kept) anims.push(TransformMatchingTex(old.line(id), q.line(id), { runTime: 0.8 }));
    S.eq = q;
    await ctx.play(AnimGroup(anims));
    const fresh = spec.filter((e) => e.tex != null).map((e) => e.id);
    if (fresh.length) await ctx.play(q.show(fresh));
  }

  // ================================================================== the robot turtle (hook)
  const progCard = (ctx, lines) => CH8.card(ctx.scene, {
    text: `$\\begin{array}{l}${lines.map((l) => `\\text{${l}}`).join('\\\\')}\\end{array}$`,
    place: ctx.narrow ? 'top' : 'right', width: ctx.narrow ? undefined : 250,
  });
  const RUN = ['move 10 cm', 'turn right 72°', 'repeat until home'];
  beat('turtle', {
    learn: 'A company called General Turtle made a robot turtle to help children learn math. A computer tells it to move or turn; its pen draws its path.',
    teach: 'A robot turtle that draws as it walks.',
    ask: 'What can the robot turtle do?',
    answer: 'On orders from a computer it moves forward, turns by any angle it is given, and its pen draws the route it takes.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    ctx.say();
    frameNow(ctx, TURTLE.hookBox);
    S.tu = CH14.turtle(ctx.scene, { at: TURTLE.start, heading: TURTLE.heading });
    S.note = words(ctx, TURTLE.note, [TURTLE.start[0], 1.75], K.muted, { size: ctx.narrow ? 12 : 14, width: ctx.narrow ? 230 : null });
    await ctx.play(S.tu.show({ runTime: 1.2 }));
    await ctx.play(Write(S.note, { runTime: 0.8 }));
  });

  beat('pentagon-run', {
    learn: 'Told to move 10 cm, turn right 72°, and repeat until it is home, the turtle draws a regular pentagon: five equal sides, five equal angles.',
    teach: 'Move 10 cm, turn right 72°, repeat.',
    ask: 'What does the turtle draw with the orders: move 10 cm, turn right 72°, repeat until home?',
    answer: 'A regular pentagon with sides of 10 cm: it stops where it began after five sides.',
  }, async (ctx) => {
    ctx.say();
    S.card = progCard(ctx, RUN);
    await ctx.play(AnimGroup([fadeAll([S.note], 0.4), frame(ctx, TURTLE.box, S.card.inset(), 1)]));
    S.note = null;
    await ctx.play(S.card.show());
    await ctx.play(S.tu.run([['fd', TURTLE.cm], ['rt', TURTLE.turn]], { repeat: 5, speed: 6 }));
  });

  // a lavender wedge for one turn, radius rr at `at`, from heading a0 to a1
  const wedge = (at, rr, a0, a1) => {
    const pts = [at];
    for (let i = 0; i <= 24; i++) pts.push(FIG.polar(at, rr, a0 + (a1 - a0) * i / 24));
    return new PathMob(pts, { closed: true, stroke: K.lav, width: 2, z: 13, join: 'round', style: { fill: K.lav, fillOpacity: 0.3 } });
  };
  const HUB = [0, 0.35];
  beat('turns', {
    learn: 'Why 72°? The turtle makes five equal turns and ends facing the way it started: one full turn in all. So each turn is 360° ÷ 5 = 72°.',
    teach: 'Five turns of 72° make 360°.',
    ask: 'Why does the turtle turn 72° at each corner?',
    answer: 'It makes five equal turns and comes home facing the way it started, which is one full turn of 360°; 360° ÷ 5 = 72°.',
  }, async (ctx) => {
    ctx.say();
    S.wedges = [1, 2, 3, 4, 5].map((k) => { const t = TURTLE.turnAt(k); return wedge(t.at, 0.75, t.from, t.to); });
    await ctx.play(LaggedStart(S.wedges.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.wedges.map((m, i) => { const a = TURTLE.turnAt(i + 1).at; return Shift(m, [HUB[0] - a[0], HUB[1] - a[1]], { runTime: 0.9 }); }), { lagRatio: 0.25 }));
    S.turnLab = label(ctx, tc(K.lav, '5 \\times 72^\\circ = 360^\\circ'), [0, -0.85], K.lav, { size: ctx.narrow ? 15 : 19 });
    await ctx.play(Write(S.turnLab, { runTime: 0.7 }));
    await ctx.play(S.tu.spin({ runTime: 1.2 }));
  });

  const DQ_SAY = {
    d50: '50 cm. It walked five sides of 10 cm each: $5 \\cdot 10 = 50$.',
    d10: '10 cm is one side. The turtle walked five sides of 10 cm: $5 \\cdot 10 = 50$ cm.',
    d72: '72 is the turn in degrees, not a distance. The walk is five sides of 10 cm: 50 cm.',
  };
  // the label of side i (from corner i to corner i + 1), outside the pentagon
  const sideLab = (ctx, i, s) => {
    const a = TURTLE.corners[i], b = TURTLE.corners[(i + 1) % 5], m = FIG.mid(a, b), d = Math.hypot(m[0], m[1]), off = ctx.narrow ? 0.62 : 0.5;
    return label(ctx, s, [m[0] * (1 + off / d), m[1] * (1 + off / d)], K.white, { size: ctx.narrow ? 14 : 17 });
  };
  beat('distance-q', {
    learn: 'How far did the turtle walk to draw this pentagon? Tap a box below.',
    teach: 'Tap the box with the length of the walk.',
    ask: 'How far did the turtle walk to draw the pentagon?',
    answer: '50 cm: five sides of 10 cm each, 5 · 10 = 50.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([...S.wedges, S.turnLab], 0.5));
    S.wedges = S.turnLab = null;
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'd10', text: '10 cm' }, { id: 'd50', text: '50 cm' }, { id: 'd72', text: '72 cm' }], { layout: 'row' });
    await ctx.play(frame(ctx, TURTLE.box, merge(S.card.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(AnimGroup([Indicate(S.tu.trail(), { scale: 1.03, runTime: 0.9 }), w.show()]));
    const g = await ctx.ask(w, { default: 'd50' });
    say(ctx, DQ_SAY[g] || DQ_SAY.d50, '5 sides of 10 cm: 50 cm.');
    await ctx.play(w.reveal('d50'));
    S.opts = since(ctx, before);
    S.sideLabs = [0, 1, 2, 3, 4].map((i) => sideLab(ctx, i, '10'));
    await ctx.play(LaggedStart(S.sideLabs.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.3 }));
    S.sum = label(ctx, '5 \\cdot 10 = 50', [0, 0.1], K.white, { size: ctx.narrow ? 17 : 21 });
    await ctx.play(Write(S.sum, { runTime: 0.8 }));
  });

  beat('rho-ns', {
    learn: 'The distance around a polygon is its *perimeter* $\\rho$, as in the lesson on polygons. A regular polygon with n sides of length s has $\\rho = n s$.',
    teach: 'A regular polygon: $\\rho = n s$.',
    ask: 'What is the perimeter of a regular polygon with n sides, each of length s?',
    answer: 'ρ = ns: the distance around it is n sides of s each. For the turtle’s pentagon, 5 · 10 = 50 cm.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.opts, 0.4), frame(ctx, TURTLE.box, S.card.inset(), 0.6)]));
    S.opts = null;
    const to = label(ctx, `${tc(K.pink, '\\rho')} = n s`, [0, 0.1], K.white, { size: ctx.narrow ? 19 : 23 });
    await ctx.play(TransformMatchingTex(S.sum, to, { key: [['5', 'n'], ['10', 's'], ['50', '\\rho']], runTime: 1.3 }));
    S.sum = to;
    await ctx.play(Indicate(S.tu.trail(), { scale: 1.04, runTime: 0.9 }));
  });

  // ================================================================== the pentagon with a radius of 10 cm
  function pentFig(ctx) {
    const f = {};
    f.circle = new Arc([0, 0], PENT.r, 90, 450, { n: 180, stroke: K.muted, width: 1.5, z: 1 });
    f.poly = poly(['D', 'C', 'B', 'A', 'E'].map((n) => P[n]), { width: lw(ctx) });
    f.pts = Object.fromEntries([['D', 90], ['C', 18], ['B', 306], ['A', 234], ['E', 162]].map(([n, a]) => [n, point(ctx, P[n], n, a, { r: 4, gap: ctx.narrow ? 13 : 15 })]));
    f.O = point(ctx, P.O, 'O', 50, { r: 4, gap: ctx.narrow ? 14 : 16 });
    f.mobs = () => [f.circle, f.poly, ...Object.values(f.pts).flatMap((p) => p.mobs), ...f.O.mobs];
    f.show = (rt = 1) => Succession([
      AnimGroup([Create(f.circle, { runTime: rt }), Create(f.poly, { runTime: rt })]),
      AnimGroup([...Object.values(f.pts).map((p) => p.show(0.4)), f.O.show(0.4)]),
    ]);
    return f;
  }
  const radius10 = (ctx) => {
    const r = seg(P.O, P.D, { stroke: K.gold, width: 2.5, z: 8 });
    const lab = label(ctx, `${tc(K.gold, '10\\text{ cm}')}`, [ctx.narrow ? 0.78 : 0.7, 1.75], K.gold, { size: ctx.narrow ? 14 : 16 });
    return { r, lab };
  };
  beat('radius-pent', {
    learn: 'New orders: draw a regular pentagon whose radius, from its center to each corner, is 10 cm. This time the sides are not given.',
    teach: 'A pentagon with radius 10 cm.',
    ask: 'What is different about the turtle’s new orders?',
    answer: 'The pentagon is given by its radius, 10 cm from the center to each corner, not by its sides.',
  }, async (ctx) => {
    tints(ctx, [['10 cm', K.gold, 'text']]);
    ctx.say();
    const old = [...S.tu.mobs, ...S.sideLabs, S.sum, ...S.card.mobs];
    await ctx.play(fadeAll(old, 0.6));
    S.tu = S.sideLabs = S.sum = null;
    S.card = progCard(ctx, ['draw a regular pentagon', 'with radius 10 cm']);
    frameNow(ctx, PENT.box, S.card.inset());
    await ctx.play(S.card.show());
    S.pent = pentFig(ctx);
    await ctx.play(S.pent.show(1.2));
    S.rad = radius10(ctx);
    await ctx.play(Create(S.rad.r, { runTime: 0.6 }));
    await ctx.play(Write(S.rad.lab, { runTime: 0.6 }));
  });

  // the number line of centimeters under the pentagon, and its marker for the held guess
  function walkLine(ctx) {
    const before = new Set(ctx.scene.mobs);
    const nl = NL.line(ctx.scene, { y: LINE.y, at: LINE.at, unit: LINE.unit, span: LINE.span, arrows: false, ticks: { every: 10, label: 20 }, id: 'cm' });
    const cm = words(ctx, 'cm', [LINE.x(100)[0] + 0.5, LINE.y], K.muted, { size: ctx.narrow ? 13 : 16 });
    return { nl, cm, show: () => AnimGroup([nl.show(), Write(cm, { runTime: 0.5 })]), mobs: () => [...since(ctx, before), cm] };
  }
  const walkMarker = (nl) => nl.marker({ id: 'walk', range: LINE.span, snap: 0.5, start: 0, label: 'Your guess for the walk in centimeters: slide along the line' });
  beat('radius-q', {
    learn: 'How far will the turtle walk this time? Slide the gray dot along the number line to your guess. We check it once we can work it out.',
    teach: 'Slide the gray dot to your guess.',
    ask: 'How far will the turtle walk around a regular pentagon with a radius of 10 cm?',
    answer: 'Any estimate for now; the lesson works it out later: about 58.78 cm.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.card.mobs, 0.5), frame(ctx, PENT.boxLine, {}, 0.8)]));
    S.card = null;
    const before = new Set(ctx.scene.mobs);
    S.line = walkLine(ctx);
    await ctx.play(S.line.show());
    const w = walkMarker(S.line.nl);
    S.walk = await ctx.ask(w, { default: 60 });
    say(ctx, 'Your guess is saved. To check it we need the pentagon’s side, and we know only its radius.', 'Guess saved; we check it later.');
    // point at what we do know: the radius (this also keeps a quick second tap from counting as a double-tap)
    await ctx.play(AnimGroup([Indicate(S.rad.r, { scale: 1.04, runTime: 1.2 }), Indicate(S.rad.lab, { scale: 1.15, runTime: 1.2 })]));
    S.lineMobs = since(ctx, before);
  });

  // ================================================================== from the radius to the side
  beat('need', {
    learn: '$\\rho = n s$ needs the side s, but this time we know the radius r. We need a way to turn a radius into a side.',
    teach: 'Goal: find the side s from the radius r.',
    ask: 'Why can’t we use ρ = ns right away for the new pentagon?',
    answer: 'ρ = ns needs the side s, and only the radius r is known. We need a link from the radius to the side.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('rho', '\\rho = n s');
    q.add('sq', 's = \\,?', { color: K.muted });
    await ctx.play(AnimGroup([fadeAll([...S.lineMobs, S.rad.r, S.rad.lab], 0.5), frame(ctx, PENT.box, q.inset(), 0.8)]));
    S.lineMobs = S.line = S.rad = null;
    await ctx.play(q.show());
    // the side s: AB, white and labeled; the radius r: OA, gold and labeled
    S.ab = seg(P.A, P.B, { width: 3.5, z: 9 });
    S.sLab = label(ctx, 's', [0, -3.2], K.white, { size: ctx.narrow ? 16 : 19 });
    S.oa = seg(P.O, P.A, { stroke: K.gold, width: 2.5, z: 8 });
    S.rLab = label(ctx, tc(K.gold, 'r'), [-1.33, -1.12], K.gold, { size: ctx.narrow ? 16 : 19 });
    await ctx.play(AnimGroup([Create(S.ab, { runTime: 0.6 }), Write(S.sLab, { runTime: 0.5 })]));
    await ctx.play(Indicate(S.ab, { scale: 1.05, runTime: 0.6 }));
    await ctx.play(AnimGroup([Create(S.oa, { runTime: 0.6 }), Write(S.rLab, { runTime: 0.5 })]));
  });

  const IDEA_SAY = {
    apothem: 'Yes. The apothem cuts △AOB into two right triangles, and in a right triangle the sine links an angle with two sides.',
    diag: 'AC makes triangles with no right angle, so no sine or cosine applies. The apothem makes two right triangles.',
    third: 'OC is just another radius, of known length. The apothem OG cuts △AOB into two right triangles, where the sine works.',
  };
  beat('idea', {
    learn: 'Look at △AOB, made by two radii and the side AB. Which segment would help us find s from r? Tap a box below.',
    teach: 'Tap the box naming the best segment.',
    ask: 'In △AOB, made by two radii and one side, which segment would help us find s from r?',
    answer: 'The apothem from O to AB: it cuts △AOB into two right triangles, and in a right triangle the sine links an angle with two sides.',
  }, async (ctx) => {
    tints(ctx, [['OB', K.gold], ['radii', K.gold, 'text']]);
    ctx.say();
    S.ob = seg(P.O, P.B, { stroke: K.gold, width: 2.5, z: 8 });
    S.fAOB = fill([P.O, P.A, P.B], K.white, 0.12);
    await ctx.play(Create(S.ob, { runTime: 0.6 }));
    await ctx.play(FadeIn(S.fAOB, { runTime: 0.6 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'apothem', text: 'The apothem from O to AB' }, { id: 'diag', text: 'The diagonal from A to C' },
      { id: 'third', text: 'A third radius, OC' }], { layout: ctx.narrow ? 'column' : 'auto' });
    await ctx.play(frame(ctx, PENT.box, merge(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'apothem' });
    say(ctx, IDEA_SAY[g] || IDEA_SAY.apothem, 'The apothem makes right triangles.');
    await ctx.play(w.reveal('apothem'));
    S.opts = since(ctx, before);
    S.og = seg(P.O, P.G, { stroke: K.teal, width: 2.5, z: 8 });
    S.ogMark = mark(ctx, P.G, P.O, P.B, { rpx: ctx.narrow ? 9 : 11, width: 1.5 });
    S.G = point(ctx, P.G, 'G', 140, { r: 4, gap: ctx.narrow ? 15 : 17 });
    await ctx.play(Create(S.og, { runTime: 0.7 }));
    await ctx.play(AnimGroup([S.ogMark.show({ runTime: 0.4 }), S.G.show()]));
  });

  beat('apothem-cut', {
    learn: 'OG runs from the center perpendicular to the chord AB, so it cuts AB in half: the Perpendicular Chord Theorem. So $\\mathrm{AG} = \\tfrac{s}{2}$.',
    teach: 'OG bisects AB: $\\mathrm{AG} = \\tfrac{s}{2}$.',
    ask: 'Why is AG half of the side AB?',
    answer: 'AB is a chord of the circle and OG is perpendicular to it from the center, so OG bisects it (Perpendicular Chord Theorem): AG = s/2.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(AnimGroup([fadeAll(S.opts, 0.4), frame(ctx, PENT.box, S.eq.inset(), 0.6)]));
    S.opts = null;
    S.tAG = ticks(ctx, P.A, P.G, 1);
    S.tGB = ticks(ctx, P.G, P.B, 1);
    S.eq.add('ag', `${rm('AG')} = ${S2}`);
    await ctx.play(AnimGroup([S.tAG.show(), S.tGB.show()]));
    await ctx.play(S.eq.show(['ag']));
  });

  beat('congruent', {
    learn: 'Right △AOG and △BOG share leg OG, and their hypotenuses OA and OB are radii: congruent by the HL Congruence Theorem.',
    teach: '△AOG ≅ △BOG by HL.',
    ask: 'Why is △AOG ≅ △BOG?',
    answer: 'Both are right triangles (OG ⊥ AB); their hypotenuses OA and OB are radii, so they are equal; and they share the leg OG. So they are congruent by the HL Congruence Theorem.',
  }, async (ctx) => {
    tints(ctx, [['OB', K.gold]]);
    ctx.say();
    await ctx.play(FadeOut(S.fAOB, { runTime: 0.4 }));
    S.fAOB = null;
    S.fL = fill([P.O, P.A, P.G], K.white, 0.16);
    S.fR = fill([P.O, P.B, P.G], K.white, 0.16);
    await ctx.play(FadeIn(S.fL, { runTime: 0.4 }));
    await ctx.play(FadeIn(S.fR, { runTime: 0.4 }));
    await ctx.play(Indicate([S.oa, S.ob], { scale: 1.05, runTime: 0.7 }));
    await ctx.play(Indicate(S.og, { scale: 1.05, runTime: 0.7 }));
  });

  beat('half-angle', {
    learn: 'So ∠AOG = ∠BOG, and OG cuts the central angle ∠AOB in half. It measures $\\tfrac{360^\\circ}{n}$ (n, not 5: this fits every polygon); half is $\\tfrac{180^\\circ}{n}$.',
    teach: '$\\measuredangle \\mathrm{AOG} = \\tfrac{180^\\circ}{n}$.',
    ask: 'Why is ∡AOG = 180°/n?',
    answer: 'The congruent triangles make ∠AOG = ∠BOG, so OG bisects the central angle ∠AOB. A central angle of a regular polygon with n sides measures 360°/n, and half of that is 180°/n.',
  }, async (ctx) => {
    tints(ctx, [['\\tfrac{360^\\circ}{n}', K.lav]]);
    ctx.say();
    await ctx.play(fadeAll([S.fL, S.fR], 0.4));
    S.fL = S.fR = null;
    S.cAOB = mark(ctx, P.O, P.A, P.B, { color: K.lav, width: 2.5, rpx: ctx.narrow ? 30 : 38 });
    await ctx.play(S.cAOB.show({ runTime: 0.6 }));
    S.eq.add('half', `\\measuredangle ${rm('AOG')} = \\dfrac12 \\cdot \\dfrac{360^\\circ}{n}`);
    await ctx.play(S.eq.show(['half']));
    S.cAOG = mark(ctx, P.O, P.A, P.G, { color: K.lav, width: 2.5, rpx: ctx.narrow ? 22 : 28, fill: 0.25 });
    await ctx.play(AnimGroup([fadeAll(arcMobs(S.cAOB), 0.5), S.cAOG.show({ runTime: 0.6 })]));
    S.cAOB = null;
    await ctx.play(S.eq.morph('half', `\\measuredangle ${rm('AOG')} = ${HALF_EQ}`, { runTime: 1.2 }));
  });

  const SQ_SAY = {
    sin: 'The sine: the opposite leg over the hypotenuse. So $\\sin \\measuredangle \\mathrm{AOG} = \\tfrac{\\mathrm{AG}}{\\mathrm{OA}}$.',
    cos: 'The cosine uses the leg next to the angle, OG. AG is opposite ∠AOG, so AG over OA is its sine.',
  };
  beat('sine-q', {
    learn: 'In right △AOG, the leg AG lies opposite ∠AOG, and OA is the hypotenuse. Which ratio is AG over OA? Tap a box below.',
    teach: 'Tap the box naming the ratio AG over OA.',
    ask: 'In right △AOG, which ratio of ∠AOG is AG over OA?',
    answer: 'Its sine: AG is the leg opposite ∠AOG and OA the hypotenuse, so sin ∡AOG = AG/OA.',
  }, async (ctx) => {
    tints(ctx, [['∠AOG', K.lav, 'text'], [`\\measuredangle ${rm('AOG')}`, K.lav]]);
    ctx.say();
    await restack(ctx, [{ id: 'ag' }, { id: 'half' }]);
    await ctx.play(frame(ctx, PENT.zoom, S.eq.inset(), 0.8));
    S.agSeg = seg(P.A, P.G, { width: 4, z: 10 });
    await ctx.play(Create(S.agSeg, { runTime: 0.5 }));
    await ctx.play(Indicate(S.agSeg, { scale: 1.08, runTime: 0.7 }));
    await ctx.play(Indicate(S.oa, { scale: 1.06, runTime: 0.7 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'sin', text: `\\text{The sine of } ${tc(K.lav, `\\angle ${rm('AOG')}`)}`, tex: true },
      { id: 'cos', text: `\\text{The cosine of } ${tc(K.lav, `\\angle ${rm('AOG')}`)}`, tex: true }], { layout: ctx.narrow ? 'column' : 'row' });
    await ctx.play(frame(ctx, PENT.zoom, merge(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sin' });
    say(ctx, SQ_SAY[g] || SQ_SAY.sin, 'The sine: opposite over hypotenuse.');
    await ctx.play(w.reveal('sin'));
    S.opts = since(ctx, before);
    S.eq.add('sin', `\\sin \\measuredangle ${rm('AOG')} = \\dfrac{${rm('AG')}}{${rm('OA')}}`);
    await ctx.play(S.eq.show(['sin']));
  });

  beat('sine', {
    learn: 'Put in what we know: the angle is $\\tfrac{180^\\circ}{n}$, AG is $\\tfrac{s}{2}$, and OA is r. Now the radius and the side sit in one equation.',
    teach: 'Put in $\\tfrac{180^\\circ}{n}$, $\\tfrac{s}{2}$ and r.',
    ask: 'What do we know about each part of sin ∡AOG = AG/OA?',
    answer: '∡AOG = 180°/n, AG = s/2 and OA = r, so sin(180°/n) = (s/2)/r: one equation with both the radius and the side.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.opts, S.agSeg], 0.4), frame(ctx, PENT.zoom, S.eq.inset(), 0.5)]));
    S.opts = S.agSeg = null;
    await ctx.play(morphX(S.eq, 'sin', `\\sin ${HALF_EQ} = \\dfrac{${S2}}{r}`, {
      ids: ['half', 'ag'], labels: [S.rLab],
      key: [[`\\measuredangle ${rm('AOG')}`, null], [rm('AG'), null], [rm('OA'), null]], runTime: 1.4,
    }));
  });

  beat('times-r', {
    learn: 'Multiply both sides by r: on the right it cancels the r under $\\tfrac{s}{2}$, and on the left it stands in front of the sine.',
    teach: 'Multiply both sides by r.',
    ask: 'What happens when both sides of sin(180°/n) = (s/2)/r are multiplied by r?',
    answer: 'r sin(180°/n) = s/2: on the right the r cancels, on the left it multiplies the sine.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(morphX(S.eq, 'sin', `r \\sin ${HALF_EQ} = ${S2}`, { runTime: 1.2 }));
  });

  beat('times-2', {
    learn: 'Multiply both sides by 2 and swap them: $s = 2 r \\sin\\tfrac{180^\\circ}{n}$. Here is the side, found from the radius.',
    teach: 'Times 2: the side from the radius.',
    ask: 'How do we get s by itself?',
    answer: 'Multiply both sides by 2 and swap them: s = 2r sin(180°/n).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(morphX(S.eq, 'sin', `s = 2 r \\sin ${HALF_EQ}`, { runTime: 1.2 }));
    await ctx.play(Indicate(S.eq.line('sin'), { scale: 1.06, runTime: 0.7 }));
  });

  beat('substitute', {
    learn: 'Back to $\\rho = n s$. The side s equals $2 r \\sin\\tfrac{180^\\circ}{n}$, so put that in place of s.',
    teach: 'Put $2 r \\sin\\tfrac{180^\\circ}{n}$ in place of s.',
    ask: 'How do we get the perimeter from the radius now?',
    answer: 'Substitute s = 2r sin(180°/n) into ρ = ns: ρ = n · 2r sin(180°/n).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(frame(ctx, PENT.box, S.eq.inset(), 0.7));
    await restack(ctx, [{ id: 'rho', tex: '\\rho = n s' }, { id: 'sin' }]);
    await ctx.play(frame(ctx, PENT.box, S.eq.inset(), 0.4));
    await ctx.play(morphX(S.eq, 'rho', `\\rho = n \\cdot 2 r \\sin ${HALF_EQ}`, { ids: ['sin'], key: [['s', null]], runTime: 1.4 }));
  });

  beat('regroup', {
    learn: 'Regroup the factors: the 2 and the r move out. What stays in the parentheses, $n \\sin\\tfrac{180^\\circ}{n}$, changes only with the number of sides n.',
    teach: 'Regroup: parentheses depend only on n.',
    ask: 'Why regroup the factors as 2(n sin(180°/n))r?',
    answer: 'So that the part that depends only on the number of sides, n sin(180°/n), stands together in the parentheses, apart from the radius r.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(morphX(S.eq, 'rho', `\\rho = 2 \\left( n \\sin ${HALF_EQ} \\right) r`, { runTime: 1.3 }));
  });

  beat('name-N', {
    learn: 'Call that number N, so $N = n \\sin\\tfrac{180^\\circ}{n}$. Then the perimeter is simply $\\rho = 2 N r$.',
    teach: '$N = n \\sin\\tfrac{180^\\circ}{n}$, so $\\rho = 2 N r$.',
    ask: 'What is N?',
    answer: 'N = n sin(180°/n), a number that depends only on how many sides the polygon has. With it, the perimeter is ρ = 2Nr.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(morphX(S.eq, 'rho', '\\rho = 2 N r', { key: [['n', 'N']], runTime: 1.3 }));
    S.eq.add('N', `N = n \\sin ${HALF_EQ}`);
    await ctx.play(S.eq.show(['N']));
  });

  // ================================================================== the theorem, for every regular polygon
  // the bottom edge of a card in px (its HTML is measured in the label layer, as CH8 does, when it is not on the stage yet)
  const cardBottom = (ctx, card) => {
    const el = card.el, out = !el.isConnected, keep = el.style.visibility;
    if (out) { el.style.visibility = 'hidden'; (ctx.scene.labels || document.body).appendChild(el); }
    const h = el.getBoundingClientRect().height;
    if (out) { el.remove(); el.style.visibility = keep; }
    return card.mob.y + h;
  };
  beat('theorem', {
    learn: 'No step used five, so this holds for every regular polygon: the *Regular Polygon Perimeter Theorem*. Watch it at radius 10.',
    teach: 'The Regular Polygon Perimeter Theorem.',
    ask: 'Why does the work on the pentagon prove the formula for every regular polygon?',
    answer: 'No step depended on the number of sides: the apothem, the half central angle 180°/n and the sine work the same way for any n. So every regular polygon with n sides and radius r has perimeter ρ = 2Nr. On screen, at radius 10, n times the side measured on the drawing always equals 2Nr.',
  }, async (ctx) => {
    tints(ctx, [['radius 10', K.gold, 'text']]);
    ctx.say();
    const parts = [...S.eq.mobs, S.ab, S.sLab, S.oa, S.rLab, S.ob, S.og, ...arcMobs(S.ogMark), ...S.G.mobs, ...S.tAG.mobs, ...S.tGB.mobs, ...arcMobs(S.cAOG)];
    await ctx.play(fadeAll(parts, 0.5));
    S.eq = S.ab = S.sLab = S.oa = S.rLab = S.ob = S.og = S.ogMark = S.G = S.tAG = S.tGB = S.cAOG = null;
    const card = (S.card = CH8.card(ctx.scene, {
      title: 'Regular Polygon Perimeter Theorem',
      text: 'A regular polygon with n sides and radius r has perimeter $\\rho = 2 N r$, where $N = n \\sin\\tfrac{180^\\circ}{n}$.',
      place: ctx.narrow ? 'bottom' : 'right', width: ctx.narrow ? undefined : 300,
    }));
    // a polygon of radius 10 cm, with its gold radius, takes the pentagon's place and changes its number of sides; the side is
    // measured from the drawing
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: PENT.r, n: 5, width: lw(ctx), circle: { color: K.muted }, radii: [0], z: 4 }));
    S.rTen = label(ctx, tc(K.gold, '10'), [ctx.narrow ? 0.75 : 0.65, 1.7], K.gold, { size: ctx.narrow ? 14 : 17 });
    const k = PENT.cm / PENT.r;
    const rows = [
      { id: 'n', label: '\\text{sides } n', value: () => ng.n(), dp: 0 },
      { id: 'ns', label: 'n s \\text{ (measured)}', value: () => ng.n() * ng.s() * k, dp: 2, color: K.pink },
      { id: 'f', label: '2 N r', value: () => 2 * CH14.N(ng.n()) * PENT.cm, dp: 2, color: K.pink },
    ];
    // on a wide stage the card sits at the right, so the readout goes under it there, in the same column
    if (ctx.narrow) {
      S.read = CH7.readout(ctx.scene, rows, { place: 'top' });
      await ctx.play(frame(ctx, PENT.box, merge(card.inset(), S.read.inset()), 0.8));
    } else {
      S.read = CH7.readout(ctx.scene, rows, { place: 'top-right', offset: cardBottom(ctx, card) - ctx.scene.baseInsets.top });
      await ctx.play(frame(ctx, PENT.box, { right: Math.max(card.inset().right, S.read.inset().right) }, 0.8));
    }
    await ctx.play(card.show());
    await ctx.play(ng.show({ runTime: 0 }));
    ctx.scene.remove(...S.pent.mobs().filter(live));
    await ctx.play(Write(S.rTen, { runTime: 0.4 }));
    await ctx.play(S.read.show());
    for (const n of [6, 8, 3, 10, 5]) {
      await ctx.play(ng.toN(n, { runTime: 0.8 }));
      await ctx.wait(0.5);
    }
  });

  // ================================================================== a check: the regular hexagon LBSTER with radius 7
  const HP = HEX.P;
  beat('hexagon', {
    learn: 'A check: a regular hexagon LBSTER with radius 7. Its side equals its radius, as we saw for the snowflake, so $\\rho = n s = 6 \\cdot 7 = 42$.',
    teach: 'Hexagon, radius 7: $\\rho = 6 \\cdot 7 = 42$.',
    ask: 'What is the perimeter of a regular hexagon whose radius is 7?',
    answer: '42. A regular hexagon’s side equals its radius (its six central triangles are equilateral), so LB = 7 and ρ = 6 · 7 = 42.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['OL', K.gold], ['radius 7', K.gold, 'text']]);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('h1', '\\rho = n s = 6 \\cdot 7 = 42');
    frameNow(ctx, HEX.box, q.inset());
    S.hex = poly(['B', 'L', 'R', 'E', 'T', 'S'].map((n) => HP[n]), { width: lw(ctx) });
    S.hexPts = [['B', 90], ['L', 150], ['R', 210], ['E', 270], ['T', 330], ['S', 30]].map(([n, a]) => point(ctx, HP[n], n, a, { r: 4, gap: ctx.narrow ? 13 : 15 }));
    S.hO = point(ctx, [0, 0], 'O', 300, { r: 4, gap: ctx.narrow ? 14 : 16 });
    await ctx.play(Create(S.hex, { runTime: 1 }));
    await ctx.play(AnimGroup([...S.hexPts.map((p) => p.show(0.4)), S.hO.show(0.4)]));
    S.ol = seg([0, 0], HP.L, { stroke: K.gold, width: 2.5, z: 8 });
    S.olLab = label(ctx, tc(K.gold, '7'), [-1.72, 0.35], K.gold, { size: ctx.narrow ? 15 : 18 });
    await ctx.play(AnimGroup([Create(S.ol, { runTime: 0.6 }), Write(S.olLab, { runTime: 0.5 })]));
    const ring = ['B', 'L', 'R', 'E', 'T', 'S'];
    const slices = ring.map((n, i) => fill([[0, 0], HP[n], HP[ring[(i + 1) % 6]]], K.white, 0.18));
    for (const f of slices) { await ctx.play(FadeIn(f, { runTime: 0.18 })); await ctx.play(FadeOut(f, { runTime: 0.18 })); }
    S.lbLab = label(ctx, '7', [-1.72, 2.98], K.white, { size: ctx.narrow ? 15 : 18 });
    await ctx.play(Write(S.lbLab, { runTime: 0.5 }));
    await ctx.play(q.show(['h1']));
  });

  beat('hexagon-check', {
    learn: 'By the theorem: $\\tfrac{180^\\circ}{6} = 30^\\circ$, so $N = 6 \\sin 30^\\circ = 6 \\cdot \\tfrac12 = 3$, and $\\rho = 2 N r = 2 \\cdot 3 \\cdot 7 = 42$. Both ways give 42.',
    teach: 'The theorem also gives 42.',
    ask: 'Does ρ = 2Nr give the same perimeter for the hexagon with radius 7?',
    answer: 'Yes. For n = 6, 180°/n = 30° and N = 6 sin 30° = 3, so ρ = 2 · 3 · 7 = 42, as before.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    q.add('h2', '\\rho = 2 N r');
    await ctx.play(frame(ctx, HEX.box, q.inset(), 0.5));
    await ctx.play(q.show(['h2']));
    await ctx.wait(0.3);
    await ctx.play(morphX(q, 'h2', '\\rho = 2 (6 \\sin 30^\\circ)(7)', { labels: [S.olLab], key: [['N', null], ['r', null]], runTime: 1.3 }));
    q.add('h3', '= 2 \\cdot 3 \\cdot 7 = 42');
    await ctx.play(frame(ctx, HEX.box, q.inset(), 0.4));
    await ctx.play(q.show(['h3']));
    await ctx.play(Indicate([q.line('h1'), q.line('h3')], { scale: 1.08, runTime: 0.9 }));
  });

  // ================================================================== the turtle's walk, answered
  beat('turtle-plug', {
    learn: 'Now the turtle’s pentagon. It has $n = 5$, so $\\tfrac{180^\\circ}{n} = 36^\\circ$ and $N = 5 \\sin 36^\\circ$. Its radius r is 10 cm.',
    teach: 'n = 5, r = 10: $\\rho = 2(5 \\sin 36^\\circ)(10)$.',
    ask: 'What are n, 180°/n, N and r for the turtle’s pentagon?',
    answer: 'n = 5, so 180°/n = 36° and N = 5 sin 36°; r = 10 cm. So ρ = 2(5 sin 36°)(10).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['10 cm', K.gold, 'text']]);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('p', '\\rho = 2 N r');
    frameNow(ctx, PENT.boxLine, q.inset());
    S.pent = pentFig(ctx);
    S.rad = radius10(ctx);
    await ctx.play(S.pent.show(0.8));
    await ctx.play(AnimGroup([Create(S.rad.r, { runTime: 0.5 }), Write(S.rad.lab, { runTime: 0.5 })]));
    S.line = walkLine(ctx);
    await ctx.play(S.line.show());
    const w = (S.walkW = walkMarker(S.line.nl));
    w.setDraft(S.walk === undefined ? 60 : S.walk);
    w.lock();
    await ctx.play(q.show(['p']));
    await ctx.wait(0.3);
    await ctx.play(morphX(q, 'p', '\\rho = 2 (5 \\sin 36^\\circ)(10)', { labels: [S.rad.lab], key: [['N', null], ['r', null]], runTime: 1.3 }));
  });

  const RES_CLOSE = 'Close! $2 \\cdot 5 \\cdot 10 = 100$, so the turtle walks $100 \\sin 36^\\circ \\approx 100(0.5878) = 58.78$ cm; $\\sin 36^\\circ$ is from a calculator.';
  const RES_FAR = '$2 \\cdot 5 \\cdot 10 = 100$, so the walk is $100 \\sin 36^\\circ \\approx 100(0.5878) = 58.78$ cm, with $\\sin 36^\\circ$ from a calculator: each side is about 11.76 cm, not 10.';
  beat('resolve', {
    learn: RES_FAR,
    teach: 'The turtle walks about 58.78 cm.',
    ask: 'How far does the turtle walk around a regular pentagon with a radius of 10 cm?',
    answer: 'ρ = 2(5 sin 36°)(10) = 100 sin 36° ≈ 100(0.5878) = 58.78 cm. Each side is about 11.76 cm, longer than the 10 cm of the first pentagon, so the walk is longer than 50 cm.',
  }, async (ctx) => {
    const g = S.walk === undefined ? 60 : S.walk;
    tints(ctx, []);
    say(ctx, Math.abs(g - LINE.truth) <= LINE.tol ? RES_CLOSE : RES_FAR, 'The turtle walks about 58.78 cm.');
    const q = S.eq;
    // 2, 5 and 10 merge into 100; then the value of sin 36° and the product
    await ctx.play(morphX(q, 'p', '\\rho = 100 \\sin 36^\\circ', { key: [['2', '1'], ['5', '0'], ['10', '0']], runTime: 1.3 }));
    q.add('sv', '\\sin 36^\\circ \\approx 0.5878', { color: K.muted });
    q.add('pv', '\\rho \\approx 100(0.5878) = 58.78');
    await ctx.play(frame(ctx, PENT.boxLine, q.inset(), 0.4));
    await ctx.play(q.show(['sv']));
    await ctx.play(q.show(['pv']));
    // the turtle walks the pentagon from D, clockwise
    const tu = (S.tu = CH14.turtle(ctx.scene, { at: P.D, heading: -36, unit: PENT.r / PENT.cm, size: 0.75, turnArcs: false, z: 10 }));
    await ctx.play(tu.show({ runTime: 0.6 }));
    await ctx.play(tu.run([['fd', PENT.side], ['rt', 72]], { repeat: 5, speed: 7, turn: { runTime: 0.3 } }));
    // home again: the turtle steps aside (it would hide D) and leaves its pink trail
    await ctx.play(AnimGroup([FadeOut(tu.body, { runTime: 0.4 }), S.walkW.reveal(LINE.truth, { tol: LINE.tol })]));
  });

  // ================================================================== doubling the number of sides
  const DCOLS = (ctx) => [
    { id: 'n', head: 'n', fmt: (v) => String(v) },
    { id: 'a', head: `$${HALF}$`, color: K.lav, fmt: (v) => `${CH14.fmt(v, Number.isInteger(v) ? 0 : 1)}°` },
    { id: 'N', head: '$N$', fmt: (v) => CH14.fmt(v, 4) },
    { id: 'p', head: '$\\rho = 2 N r$', color: K.pink, fmt: (v) => CH14.fmt(v, 2) },
  ];
  const D_DONE = 'All four rows are in. Compare the perimeters in the pink column from one row to the next.';
  beat('doubling', {
    learn: 'Now double the number of sides again and again, in the same circle with radius 10. Slide the white dot to 10, 20 and 40 and watch ρ.',
    teach: 'Slide the white dot to 10, 20 and 40 sides.',
    ask: 'What happens to N and to the perimeter as the number of sides doubles from 5 to 10, 20 and 40, with the radius kept at 10?',
    answer: 'Both grow: N goes 2.9389, 3.0902, 3.1287, 3.1384 and ρ goes 58.78, 61.80, 62.57, 62.77.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['radius 10', K.gold, 'text']]);
    ctx.say();
    const st = ctx.store;
    st.seen = st.seen || [5];
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: DOUBLE.r, n: 5, width: lw(ctx), circle: { color: K.muted }, radii: [0], z: 4 }));
    S.rTen = label(ctx, tc(K.gold, '10'), [ctx.narrow ? 0.75 : 0.65, 1.7], K.gold, { size: ctx.narrow ? 14 : 17 });
    const tb = (S.table = CH14.table(ctx.scene, { cols: DCOLS(ctx), maxRows: 4, reserve: 4 }));
    const sl = (S.slider = CH14.slider(ctx.scene, { id: 'n', values: DOUBLE.stops, start: 5, label: 'Slide to choose the number of sides n' }));
    S.count = words(ctx, 'rows: 1 of 4', [0, -3.85], K.muted, { size: ctx.narrow ? 13 : 15 });
    frameNow(ctx, DOUBLE.box, merge(tb.inset(), sl.inset()));
    await ctx.play(ng.show({ runTime: 1 }));
    await ctx.play(Write(S.rTen, { runTime: 0.4 }));
    await ctx.play(tb.addRow(DOUBLE.row(5)));
    await ctx.play(AnimGroup([sl.show(), Write(S.count, { runTime: 0.5 })]));
    const rows = () => DOUBLE.stops.filter((n) => st.seen.includes(n)).map(DOUBLE.row);
    if (ctx.rebuilding) {
      st.seen = DOUBLE.stops.slice();
      const v = st.n || 40;
      ng.setN(v); sl.setDraft(v); sl.lock();
      tb.setRows(rows());
      S.count.setContent('rows: 4 of 4');
      say(ctx, D_DONE, 'All four rows are filled.');
      return;
    }
    sl.on(({ value }) => {
      st.n = value;
      ctx.scene.play(ng.toN(value));
      if (!st.seen.includes(value)) {
        const top = Math.max(...st.seen);
        st.seen.push(value);
        if (value > top) ctx.scene.play(tb.addRow(DOUBLE.row(value)));
        else tb.setRows(rows());
        S.count.setContent(`rows: ${st.seen.length} of 4`);
        if (st.seen.length === 4) say(ctx, D_DONE, 'All four rows are filled.');
      }
      ctx.poke();
    });
    await ctx.explore({ done: () => st.seen.length >= 4 });
    sl.lock();
    await leave(ctx);
  });

  const DB_SAY = {
    smaller: 'Yes: it grows by 3.02, then 0.77, then 0.20. The polygon already hugs its circle, so there is little room left to grow.',
    doubles: 'It went from 58.78 to 61.80, nowhere near double. The gains are 3.02, 0.77 and 0.20: smaller and smaller.',
    equal: 'The gains are 3.02, 0.77 and 0.20, far from equal. Each is about a quarter of the one before.',
  };
  beat('doubling-q', {
    learn: 'As the number of sides is doubled again and again, what does the perimeter do? Tap a box below.',
    teach: 'Tap the box for what ρ does as n doubles.',
    ask: 'When a regular polygon in a fixed circle gets twice as many sides, again and again, what happens to its perimeter?',
    answer: 'It grows by smaller and smaller amounts: 3.02, then 0.77, then 0.20. The polygon is already close to its circle, so there is little room left to grow.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.slider.mobs, S.count], 0.5), S.ng.toN(40, { runTime: 0.6 })]));
    S.slider = S.count = null;
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'doubles', text: 'It doubles each time' }, { id: 'equal', text: 'It grows by equal amounts' },
      { id: 'smaller', text: 'It grows by smaller and smaller amounts' }], { layout: 'column' });
    await ctx.play(frame(ctx, DOUBLE.box, merge(S.table.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'smaller' });
    say(ctx, DB_SAY[g] || DB_SAY.smaller, 'ρ grows by smaller and smaller amounts.');
    await ctx.play(w.reveal('smaller'));
    S.opts = since(ctx, before);
    const gains = DOUBLE.gains();
    await ctx.play(LaggedStart(gains.map((d, i) => S.table.note(i, `+${d}`, { color: K.pink })), { lagRatio: 0.5 }));
  });

  // ================================================================== your turn
  const YT_SAY = {
    c: 'Yes: 50 sides and radius 12 gives about 75.35, three times the others. The radius counts for far more than the number of sides.',
    b: 'More sides helps, but barely: 200 sides and radius 4 gives 25.13, just above 25.12. Radius 12 gives 75.35, three times as much.',
    a: '50 sides and radius 4 gives only 25.12. Tripling the radius to 12 triples the perimeter: about 75.35.',
  };
  const YL = (ctx) => (ctx.narrow ? YT.narrow : YT.wide);
  beat('your-turn', {
    learn: 'Your turn. Which of these regular polygons has the greatest perimeter? Think of $\\rho = 2 N r$, then tap a box below.',
    teach: 'Your turn: tap the box with the greatest ρ.',
    ask: 'Which regular polygon has the greatest perimeter: 50 sides with radius 4, 200 sides with radius 4, or 50 sides with radius 12?',
    answer: '50 sides and radius 12: about 75.35, against 25.12 and 25.13. N hardly changes past 50 sides, but ρ = 2Nr grows in step with r.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const L = YL(ctx);
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, YT.items.map((it) => ({ id: it.id, text: `${it.n} sides, radius ${it.r}` })), { markWrong: true, layout: ctx.narrow ? 'column' : 'auto' });
    frameNow(ctx, L.box, { bottom: w.inset().bottom });
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c' });
    say(ctx, YT_SAY[g] || YT_SAY.c, 'Radius 12 wins: about 75.35.');
    await ctx.play(w.reveal('c'));
    S.opts = since(ctx, before);
    // the three polygons, drawn to one scale (radius 4 as 1 unit), each with its perimeter in pink
    S.yt = YT.items.map((it, i) => {
      const c = L.centers[i], rr = it.r * YT.scale;
      const ng = CH14.ngon(ctx.scene, { c, r: rr, n: it.n, width: lw(ctx), z: 4 });
      const name = words(ctx, `${it.n} sides, radius ${it.r}`, [c[0], c[1] - rr - 0.42], K.white, { size: ctx.narrow ? 12 : 14 });
      const rho = label(ctx, `${tc(K.pink, '\\rho')} \\approx ${tc(K.pink, CH14.fmt(it.rho, 2))}`, [c[0], c[1] - rr - 0.9], K.white, { size: ctx.narrow ? 13 : 16 });
      return { ng, name, rho };
    });
    await ctx.play(LaggedStart(S.yt.map((y) => AnimGroup([y.ng.show({ runTime: 0.8 }), Write(y.name, { runTime: 0.5 })])), { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(S.yt.map((y) => Write(y.rho, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  beat('your-turn-why', {
    learn: 'Past 50 sides, N hardly changes: 3.1395 at 50, 3.1415 at 200. But $\\rho = 2 N r$ grows in step with r: triple the radius, triple the perimeter.',
    teach: 'N barely moves; triple the radius, triple ρ.',
    ask: 'Why does the radius matter so much more than the number of sides here?',
    answer: 'N = n sin(180°/n) is already about 3.14 at 50 sides (3.1395) and barely more at 200 (3.1415). In ρ = 2Nr the perimeter is proportional to r, so tripling the radius from 4 to 12 triples it.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = CH8.eqs(ctx.scene, { place: 'top', width: ctx.narrow ? narrowW(ctx) : 360, size: ctx.narrow ? 16 : 18 }));
    q.add('n50', `50 \\text{ sides: } N \\approx ${CH14.fmt(FIG.N(50), 4)}`);
    q.add('n200', `200 \\text{ sides: } N \\approx ${CH14.fmt(FIG.N(200), 4)}`);
    q.add('rule', '\\rho = 2 N r');
    await ctx.play(AnimGroup([fadeAll(S.opts, 0.4), frame(ctx, YL(ctx).box, q.inset(), 0.7)]));
    S.opts = null;
    await ctx.play(q.show(['n50', 'n200']));
    await ctx.play(Indicate([S.yt[0].ng.part('outline'), S.yt[1].ng.part('outline')], { scale: 1.08, runTime: 0.8 }));
    await ctx.play(q.show(['rule']));
    await ctx.play(AnimGroup([Indicate(q.line('rule'), { scale: 1.1, runTime: 0.9 }), Indicate(S.yt[2].ng.part('outline'), { scale: 1.04, runTime: 0.9 })]));
  });

  // ================================================================== takeaway
  const KEEP = [
    'The perimeter of a regular polygon with n sides of length s is ${\\rho = n s}.$',
    '*Regular Polygon Perimeter Theorem*: with radius r, ${\\rho = 2 N r}$, where ${N = n \\sin\\tfrac{180^\\circ}{n}}.$',
    'The apothem makes a right triangle, and its sine turns the radius into the side: ${s = 2 r \\sin\\tfrac{180^\\circ}{n}}.$',
  ];
  beat('takeaway', {
    learn: 'Keep these: $\\rho = n s$ when you know the side, $\\rho = 2 N r$ when you know the radius, and the right triangle that links them.',
    teach: 'Takeaway: $\\rho = n s$ and $\\rho = 2 N r$.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A regular polygon’s perimeter is ρ = ns; from its radius it is ρ = 2Nr with N = n sin(180°/n) (the Regular Polygon Perimeter Theorem); the apothem’s right triangle and the sine give s = 2r sin(180°/n).',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: a map on twenty triangles
  beat('teaser', {
    learn: 'Next: a map of the world printed on twenty triangles. How much paper does it cover? Its area hides the same right triangle.',
    teach: 'Next: the area of a regular polygon.',
    ask: 'How could we find the area of a regular polygon?',
    answer: 'The next lesson cuts it into triangles from its center; the apothem is the height of each, and the same right triangle with the cosine turns the radius into the apothem.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, TEASER.box);
    S.net = TEASER.tris.map((t) => poly(t, { width: lw(ctx), join: 'round' }));
    await ctx.play(LaggedStart(S.net.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.12 }));
    S.note = words(ctx, TEASER.noteText, TEASER.note, K.muted, { size: ctx.narrow ? 12 : 14, width: ctx.narrow ? 240 : null });
    await ctx.play(Write(S.note, { runTime: 0.8 }));
  });

  root.LESSON = {
    title: 'The Perimeter of a Regular Polygon', beats,
    tint: [['\\rho', K.pink], ['ρ', K.pink, 'text'], ['r', K.gold], ['OA', K.gold], ['OG', K.teal], ['apothem', K.teal, 'text'],
      [HALF, K.lav], [HALF_EQ, K.lav], ['180°/n', K.lav, 'text']],
  };
})(window);
