// "Modeling with Equations": the opening quote, then the beats, written for someone meeting the ideas for the first time: a word
// problem becomes an equation in four steps (name the unknown, write every quantity with it, find the fact that ties them, solve
// and answer the question asked), run on a bill, a split investment, a garden, two shadows, a drink, a round trip, a lot and two
// spillways. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what
// later beats reuse; the first real beat (reservoir) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors, for the whole lesson: white the first thing in each example (spillway A, the daily charge, the 5% account, the drink,
// the outbound flight) and settled results; lavender the second thing beside it (spillway B, the mileage charge, the 3% account,
// the juice, the return flight); gold the across lengths and the shadows on the ground; pink the up lengths and the heights;
// violet (periwinkle) exponents; gray step chips not in use, notes, rays of sunlight and the gauge's ticks. The learner's guess
// yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession, Indicate } = E;
  const FIG = root.FIG, K = FIG.K;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // A row the kit would set wider than the room between the Back and Continue zones (an upright phone in teaching mode, where the
  // text is a quarter larger) caps each box at its share of that room, so the words wrap instead of running under a zone. As the
  // kit sizes a box: its text plus 12 px a side, at most min(300, the stage minus the zones, 24 and 68); 10 px between boxes; all
  // × uiScale.
  const options = (ctx, items, o = {}) => {
    const opts = Object.assign({ size: ctx.narrow ? 15 : 17, layout: 'auto' }, o);
    if (opts.layout === 'row' && opts.maxBox == null) {
      const ui = ctx.scene.uiScale || 1, b = ctx.scene.baseInsets, between = ctx.size.w - b.left - b.right;
      const kitMax = Math.min(300 * ui, between - 24 - 68 * ui), gaps = 10 * ui * (items.length - 1);
      const rowW = items.reduce((sum, it) => sum + Math.min(W.measure(it.text, { tex: it.tex, size: opts.size * ui }).w + 24 * ui, kitMax), 0) + gaps;
      if (rowW > between - 8) opts.maxBox = Math.floor((between - 8 - gaps) / items.length / ui);
    }
    return W.options(ctx.scene, items, opts);
  };
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no label sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra || {});
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  // fade everything out (but the mobs in keep) and take it off the stage
  async function wipe(ctx, runTime = 0.6, keep = []) {
    const ks = new Set(keep);
    const list = ctx.scene.mobs.filter((m) => !ks.has(m));
    if (list.length) await ctx.play(E.FadeOut(list, { runTime }));
    if (!keep.length) ctx.scene.clear(); else ctx.scene.remove(...list);
  }
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), lav = (s) => col(K.lav, s), blue = (s) => col(K.truth, s), vio = (s) => col(K.violet, s), gray = (s) => col(K.muted, s);
  const sq = (base, color) => `${col(color, `${base.slice(0, -1)}`)}${col(color, ')')}^{${vio('2')}}`; // (…)² with a violet exponent
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  const tx = (s) => `\\text{${s}}`;
  const num = (v) => CH10.num(v, { dp: 0, tex: true });
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['0.20x', '0.03(50,000 − x)', 'x + 8', 'h', 'x', 's + 100', '1/6', '2 hours', '50 − x'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TL = (p) => [p, K.lav], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  // equation lines beside a figure (right on a laptop, above it on a phone) or above it everywhere (top: true), always under
  // the step chips when they are on; and the lines of a beat with no figure
  const eqsOf = (ctx, o = {}) => {
    const top = !!o.top || ctx.narrow, chipH = () => (S.chips ? S.chips.height() : 0);
    const q = CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 },
      o.top && !ctx.narrow ? { place: 'top', align: 'center' } : {}, top ? { offset: { top: chipH } } : {}, o.eq || {}));
    q.atTop = top;
    return q;
  };
  const topEqs = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ place: 'top', align: 'center', size: ctx.narrow ? 24 : 30, gap: ctx.narrow ? 8 : 12, offset: { top: () => 0.22 * ctx.size.h } }, o));
  // a card sits at the bottom (on a phone too, where the chips or the lines hold the top)
  const cardOf = (ctx, c) => CH10.card(ctx.scene, c, { place: 'bottom', width: ctx.narrow ? 560 : 640 });
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  const anim = (runTime, update, rateFunc = E.rate.linear) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  const rect = (b, o = {}) => E.Poly(FIG.pts(b), Object.assign({ closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0, z: 4 }, o));
  const fill = (b, color, op, z = 3) => rect(b, { stroke: 'none', width: 0, fill: color, fillOpacity: op, z });
  const fade = (list, runTime = 0.5) => { const l = [list].flat(Infinity).filter((m) => m && m.scene); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };
  // a label in the same place as lab, with new content: a number dropping onto a figure label flies in from an equation line
  const twin = (lab, tex, color) => new Label(tex, { at: lab.at, dx: lab.dx, dy: lab.dy, align: lab.align, valign: lab.valign, size: lab.size, color: color ?? lab.color, z: lab.z });
  const drop = (lab, tex, color, extra, runTime = 1) => E.TransformMatchingTex(lab, twin(lab, tex, color), { extra, runTime });

  // ---------------------------------------------------------------- the step chips (a HUD row; off in the beats outside an example)
  async function chipsAt(ctx, k) {
    if (S.chips && S.chips.mobs[0].scene) {
      if (S.chips.lit() !== k) await ctx.play(S.chips.light(k));
      return S.chips;
    }
    S.chips = FIG.steps(ctx, k);
    await ctx.play(S.chips.show());
    return S.chips;
  }
  const keepChips = () => (S.chips ? S.chips.mobs : []);
  // insets that keep a figure clear of the chips, of the equation lines and of anything else (the lines already sit under the
  // chips when they are at the top)
  const figIns = (eq, ...rest) => ins(eq && eq.atTop ? {} : S.chips && S.chips.mobs[0].scene ? S.chips.inset() : {}, eq ? eq.inset() : {}, ...rest);

  // ---------------------------------------------------------------- cards
  const CARD_LOOP = { name: 'Four steps for modeling', text: '1. Name the unknown the question asks for. 2. Write every quantity in terms of it. 3. Set up an equation from the fact that ties them together. 4. Solve, check, and answer in a sentence.' };
  const CARD_INT = { name: 'Simple interest', text: '$I = Prt$: the interest $I$ earned by a principal $P$ at a yearly rate $r$ (as a decimal: 4% is 0.04) for $t$ years.' };
  const CARD_WORK = { name: 'Rates of work', text: 'If a job takes $H$ hours, then $1/H$ of it is done each hour. When workers or machines work together, these rates add.' };

  // ================================================================== the hook: two spillways
  // the reservoir, its gates and their labels, the gauge (filled by S.filled sixths), the water (its surface at S.lvl) and a
  // "not to scale" note; S.hours feeds the time readout
  function reservoir(ctx) {
    const R = (S.R = FIG.res(ctx.narrow)), u = ctx.uiScale, ls = sz(ctx, 17, 12);
    S.filled = S.filled || 0; S.lvl = FIG.res().level(S.filled); S.hours = S.filled / 3;
    const r = {};
    r.bank = E.Poly(R.bank, { stroke: K.text, width: 2, z: 5 });
    r.floor = E.Line(R.floor[0], R.floor[1], { stroke: K.text, width: 2, z: 5 });
    r.dam = rect(R.dam, { fill: K.text, fillOpacity: 0.06, z: 6 });
    r.water = E.Poly(FIG.water(R, S.lvl), { closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.12, z: 3 });
    r.water.addUpdater((m) => { m.pts = FIG.water(R, S.lvl); });
    r.surf = E.Line([R.bankX(S.lvl), S.lvl], [R.dam[0], S.lvl], { stroke: K.text, width: 2, z: 4 });
    r.surf.addUpdater((m) => { m.pts = [[R.bankX(S.lvl), S.lvl], [R.dam[0], S.lvl]]; });
    r.gA = rect(R.gateA, { fill: K.black, fillOpacity: 1, z: 7 });
    r.gB = rect(R.gateB, { stroke: K.lav, fill: K.black, fillOpacity: 1, z: 7 });
    r.lA = wl(tx('A: 3 h'), R.labA, ls, K.text, { align: 'right' });
    r.lB = wl(tx('B: 6 h'), R.labB, ls, K.lav, { align: 'right' });
    r.gauge = rect(R.gauge, { z: 7 });
    r.ticks = R.ticks.map(([p, q]) => E.Line(p, q, { stroke: K.muted, width: 1.5, z: 7 }));
    r.ft = wl(tx('1 ft'), [(R.gauge[0] + R.gauge[2]) / 2, R.gauge[3]], sz(ctx, 15, 12), K.muted, { dy: -12 * u });
    r.sixths = R.sixths.map((b, j) => {
      const m = fill(b, R.fill[j] === 'A' ? K.text : K.lav, 0.55, 6);
      m.addUpdater((mm) => { const f = Math.max(0, Math.min(1, S.filled - j)); mm.pts = FIG.pts([b[0], b[1], b[2], b[1] + f]); });
      return m;
    });
    r.note = wl(tx('not to scale'), [R.box[2], R.box[1]], sz(ctx, 13, 11), K.muted, { align: 'right', dy: -8 * u });
    r.sA = FIG.streams(R, 'A').map((pts) => E.Poly(pts, { stroke: K.text, width: 2, z: 4 }));
    r.sB = FIG.streams(R, 'B').map((pts) => E.Poly(pts, { stroke: K.lav, width: 2, z: 4 }));
    S.res = r;
    return r;
  }
  const resShow = (r) => LaggedStart([Create([r.bank, r.floor], { runTime: 0.8 }), Create(r.dam, { runTime: 0.6 }), FadeIn([r.water, r.surf], { runTime: 0.6 }),
    Create([r.gA, r.gB], { runTime: 0.5 }), Write(r.lA, { runTime: 0.4 }), Write(r.lB, { runTime: 0.4 }),
    Create([r.gauge, ...r.ticks], { runTime: 0.6 }), FadeIn(r.sixths, { runTime: 0.1 }), Write(r.ft, { runTime: 0.4 }), FadeIn(r.note, { runTime: 0.4 })], { lagRatio: 0.25 });
  const pour = (list) => LaggedStart(list.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.2 });
  const timeRO = (ctx, o = {}) => CH10.readout(ctx.scene, [{ id: 't', tex: tx('time'), value: () => S.hours, dp: 1, unit: 'h' }], Object.assign({ size: ctx.narrow ? 16 : 19, place: 'top' }, o));
  // one hour with both gates open: A's two sixths and B's one fill together, the surface drops, the clock runs
  const hour = (to, runTime = 2.4) => {
    const from = S.filled;
    return anim(runTime, (t) => { S.filled = from + (to - from) * t; S.lvl = FIG.res().level(S.filled); S.hours = S.filled / 3; });
  };

  beat('reservoir', {
    learn: 'A storm is coming. Spillway A alone lowers the reservoir 1 foot in 3 hours; spillway B alone takes 6 hours.',
    teach: 'Watch each spillway open in turn.',
    ask: 'What does the picture show?',
    answer: 'A reservoir with two spillways: A lowers it 1 ft in 3 hours, B in 6 hours.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx);
    ctx.say();
    const r = reservoir(ctx);
    S.ro = timeRO(ctx);
    camNow(ctx, S.R.box, S.ro.inset());
    await ctx.play(resShow(r));
    await ctx.play(S.ro.show());
    for (const [g, s] of [[r.gA, r.sA], [r.gB, r.sB]]) {
      await ctx.play(AnimGroup([Indicate(g, { runTime: 0.6, scale: 1.15 }), pour(s)]));
      await ctx.wait(0.6);
      await ctx.play(fade(s, 0.4));
    }
  });

  const BOTH = [{ id: 'h15', text: '1½ hours' }, { id: 'h2', text: '2 hours' }, { id: 'h45', text: '4½ hours' }];
  beat('both-guess', {
    learn: 'With both spillways open, how long does it take to lower the water 1 foot?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How long do spillways that take 3 and 6 hours alone need together?',
    answer: 'Held until the end: 2 hours, since together they lower 1/3 + 1/6 = 1/2 ft per hour.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = options(ctx, BOTH, { layout: 'row' });
    await ctx.play(cam(ctx, S.R.box, ins(S.ro.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.bGuess = await ctx.ask(w, { default: 'h2' });
    ctx.say('Saved. We\'ll build an equation for it at the end of the lesson.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== what a model is; the four steps
  beat('model-loop', {
    learn: 'A model is an equation that describes something real. We make it from the words, then use it to answer the question.',
    teach: 'Read the card.',
    ask: 'What is a mathematical model, and how do we make one?',
    answer: 'An equation that describes a real situation. Name the unknown, write the quantities with it, set up an equation from the key fact, then solve and check.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const card = cardOf(ctx, CARD_LOOP);
    S.chips = FIG.steps(ctx, 0);
    const L = FIG.loop, u = ctx.uiScale, n = ctx.narrow;
    // on an upright phone the loop stands on its side: the real world above the model, the arcs down the right and up the left
    const B = n ? { world: [0, 10, 10, 13], model: [0, 0, 10, 3], make: FIG.curve([10.2, 11.5], [12.6, 6.5], [10.2, 1.5]), use: FIG.curve([-0.2, 1.5], [-2.6, 6.5], [-0.2, 11.5]), makeAt: [10, 8], useAt: [0, 5], box: [-2.2, -0.6, 12.2, 13.6] }
      : { world: L.world, model: L.model, make: L.make, use: L.use, makeAt: L.makeAt, useAt: L.useAt, box: FIG.box('loop') };
    camNow(ctx, B.box, ins(S.chips.inset(), card.inset()));
    const ts = sz(ctx, 22, 17), ns = sz(ctx, 16, 13);
    const boxes = [B.world, B.model].map((b) => E.Poly(FIG.rounded(b, 0.5), { closed: true, stroke: K.text, width: 2, z: 5 }));
    const names = [[B.world, 'real world'], [B.model, 'model']].map(([b, t]) => wl(tx(t), FIG.center(b), ts, K.text));
    const arcs = [B.make, B.use].map((p) => E.Poly(p, { stroke: K.muted, width: 2, z: 4 }));
    const heads = [B.make, B.use].map((p) => { const a = p[p.length - 2], b = p[p.length - 1]; return W.chevron(b, [b[0] - a[0], b[1] - a[1]], { stroke: K.muted, z: 4 }); });
    const make = n ? wl(tx('make a model'), B.makeAt, ns, K.muted, { align: 'right' }) : wl(tx('make a model'), B.makeAt, ns, K.muted, { dy: -12 * u });
    const use = n ? wl(tx('use the model'), B.useAt, ns, K.muted, { align: 'left' }) : wl(tx('use the model'), B.useAt, ns, K.muted, { dy: 12 * u });
    await ctx.play(LaggedStart([Create(boxes[0], { runTime: 0.6 }), Write(names[0], { runTime: 0.4 }), AnimGroup([Create(arcs[0], { runTime: 0.8 }), Create(heads[0], { runTime: 0.8 })]), Write(make, { runTime: 0.5 }),
      Create(boxes[1], { runTime: 0.6 }), Write(names[1], { runTime: 0.4 }), AnimGroup([Create(arcs[1], { runTime: 0.8 }), Create(heads[1], { runTime: 0.8 })]), Write(use, { runTime: 0.5 })], { lagRatio: 0.5 }));
    await ctx.play(card.show());
    await ctx.play(S.chips.show());
  });

  // ================================================================== a linear model: the rental bill
  function bill(ctx) {
    const L = FIG.bill(ctx.narrow), ls = sz(ctx, 20, 15), as = sz(ctx, 20, 15), u = ctx.uiScale;
    const b = {};
    b.out = rect(L.outline, { z: 5 });
    b.rule = E.Line([L.outline[0] + 0.5, L.rule], [L.outline[2] - 0.5, L.rule], { stroke: K.muted, width: 1.5, z: 5 });
    b.days = wl(tx('3 days at \\$40 a day'), L.days, ls, K.text, { align: 'left' });
    b.miles = wl(`x${tx(' miles at 20¢ a mile')}`, L.miles, ls, K.text, { align: 'left' });
    b.total = wl(tx('total \\$186'), L.total, ls, K.text, { align: 'left' });
    b.milesAlg = wl('0.20x', L.milesAlg, as, K.lav, { align: 'left' });
    b.daysAlg = wl('3 \\cdot 40 = 120', L.daysAlg, as, K.text, { align: 'left' });
    b.note = wl(`${tx('20¢')} = \\$0.20`, L.note, sz(ctx, 15, 12), K.muted, { align: 'left', dy: ctx.narrow ? 0 : -2 * u });
    S.bill = b;
    return b;
  }

  beat('rental', {
    learn: 'Dana rents a car for 3 days at 40 dollars a day plus 20¢ a mile. The bill is 186 dollars. How far did she drive? Call it x miles.',
    teach: 'Watch the mileage line turn into algebra.',
    ask: 'What is the unknown, and how is the mileage cost written with it?',
    answer: 'x, the miles driven. At 20¢ = $0.20 a mile, the mileage costs 0.20x dollars.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('0.20x')]);
    ctx.say();
    await wipe(ctx, 0.6, keepChips());
    const b = bill(ctx);
    camNow(ctx, FIG.box('bill', ctx.narrow), figIns(null));
    await ctx.play(LaggedStart([Create([b.out, b.rule], { runTime: 0.8 }), Write(b.days, { runTime: 0.5 }), Write(b.miles, { runTime: 0.5 }), Write(b.total, { runTime: 0.5 })], { lagRatio: 0.35 }));
    // step 1: name the unknown (the miles row turns lavender)
    await chipsAt(ctx, 1);
    const lavMiles = twin(b.miles, b.miles.content, K.lav);
    await ctx.play(AnimGroup([fade(b.miles, 0.5), FadeIn(lavMiles, { runTime: 0.5 })]));
    b.miles = lavMiles;
    // step 2: translate (the mileage row's algebra)
    await chipsAt(ctx, 2);
    await ctx.play(LaggedStart([Write(b.milesAlg, { runTime: 0.6 }), FadeIn(b.note, { runTime: 0.5 })], { lagRatio: 0.6 }));
  });

  const RENT = [{ id: 'r', text: '0.20x + 120 = 186', tex: true }, { id: 'w1', text: '20x + 120 = 186', tex: true }, { id: 'w2', text: '0.20x + 40 = 186', tex: true }];
  const RENT_SAY = {
    r: 'Right: mileage cost plus daily cost equals the total, 0.20x + 120 = 186.',
    w1: '20 is in cents. In dollars a mile costs 0.20, so the mileage is 0.20x dollars.',
    w2: 'That charges one day. Three days at $40 cost 120 dollars: 0.20x + 120 = 186.',
  };
  beat('rental-guess', {
    learn: 'Which equation models the bill?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which equation models the bill?',
    answer: '0.20x + 120 = 186: the mileage cost plus the daily cost is the total bill, all in dollars.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('0.20x')]);
    ctx.say();
    await chipsAt(ctx, 3);
    const w = (S.rW = options(ctx, RENT));
    await ctx.play(cam(ctx, FIG.box('bill', ctx.narrow), figIns(null, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(RENT_SAY[g] || RENT_SAY.r, '0.20x + 120 = 186, all in dollars.');
    await ctx.play(w.reveal('r'));
  });

  beat('rental-solve', {
    learn: 'Solve: 0.20x = 66, so x = 330. Check: 66 + 120 = 186. Answer in a sentence: Dana drove 330 miles.',
    teach: 'Watch the equation solve, then the check.',
    ask: 'How far did Dana drive?',
    answer: '330 miles: 0.20x = 186 − 120 = 66 and 66/0.20 = 330; check 0.20 · 330 + 120 = 186.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('0.20x')]);
    ctx.say();
    const b = S.bill;
    await ctx.play(S.rW.hide());
    await chipsAt(ctx, 2);
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([cam(ctx, FIG.box('bill', ctx.narrow), figIns(S.eq), 0.8), Write(b.daysAlg, { runTime: 0.8 })]));
    await chipsAt(ctx, 4);
    const L = `${lav('0.20x')} + 120 = 186`;
    await ctx.play(S.eq.add('=', { id: 'a', runTime: 0.3 }).anim);
    await ctx.play(S.eq.replace('a', L, { key: [['=', '=']], extra: [b.milesAlg, b.daysAlg, b.total], runTime: 1.4 }));
    await ctx.play(S.eq.add(L, { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('b', `${lav('0.20x')} = 186 - 120`, { key: [['120', '120'], ['186', '186']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('b', `${lav('0.20x')} = 66`, { runTime: 1 }));
    await ctx.play(S.eq.add(`${lav('0.20x')} = 66`, { id: 'c', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('c', `x = \\dfrac{66}{0.20}`, { key: [['66', '66'], ['0.20', '0.20']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('c', `x = ${blue('330')}`, { runTime: 1 }));
    // 330 drops into the bill's mileage row, then the check replaces the oldest line
    const m = drop(b.milesAlg, `0.20 \\cdot ${blue('330')} = 66`, K.lav, [S.eq.line('c')]);
    await ctx.play(AnimGroup([m, fade(b.note, 0.4)]));
    await ctx.play(S.eq.remove('a'));
    await ctx.play(S.eq.add(gray('0.20(330) + 120 = 66 + 120 = 186'), { id: 'k' }).anim);
  });

  // ================================================================== simple interest; the split investment
  beat('interest', {
    learn: 'Simple interest: I = Prt. 2,000 dollars at 4% for 3 years earns 2000 · 0.04 · 3 = 240 dollars. Write the rate as a decimal.',
    teach: 'Read the card.',
    ask: 'How much simple interest do 2,000 dollars at 4% earn in 3 years?',
    answer: '240 dollars: I = Prt = 2000 · 0.04 · 3, with 4% written as 0.04.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.chips = null;
    S.eq = topEqs(ctx);
    const card = cardOf(ctx, CARD_INT);
    await ctx.play(S.eq.add('I = Prt', { id: 'i' }).anim);
    await ctx.play(card.show());
    await ctx.play(S.eq.add('I = Prt', { id: 'j', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('j', 'I = 2000 \\cdot 0.04 \\cdot 3', { key: [['I =', 'I =']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('j', 'I = 2000 \\cdot 0.04 \\cdot 3 = 240', { key: [['I = 2000 \\cdot 0.04 \\cdot 3', 'I = 2000 \\cdot 0.04 \\cdot 3']], runTime: 1 }));
  });

  // the bar: the 5% piece [0, x] white and the 3% piece [x, 50] lavender, gray ticks every $10,000 (in thousands on an upright
  // phone, with a note), and the handle's track under it; S.x is the divider (thousands of dollars)
  function splitBar(ctx) {
    const n = ctx.narrow, L = FIG.split.layout(n), u = ctx.uiScale, y0 = L.y0, y1 = L.y0 + L.h;
    S.x = S.x ?? FIG.split.start;
    const s = {};
    s.p5 = E.Poly(FIG.pts([0, y0, S.x, y1]), { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.25, z: 5 });
    s.p3 = E.Poly(FIG.pts([S.x, y0, 50, y1]), { closed: true, stroke: K.lav, width: 2, fill: K.lav, fillOpacity: 0.25, z: 5 });
    s.p5.addUpdater((m) => { m.pts = FIG.pts([0, y0, S.x, y1]); });
    s.p3.addUpdater((m) => { m.pts = FIG.pts([S.x, y0, 50, y1]); });
    const ls = sz(ctx, 16, 12);
    s.l5 = wl(tx('at 5\\%'), () => [S.x / 2, (y0 + y1) / 2], ls, K.text);
    s.l3 = wl(tx('at 3\\%'), () => [(S.x + 50) / 2, (y0 + y1) / 2], ls, K.lav);
    s.ticks = [0, 10, 20, 30, 40, 50].map((v) => E.Line([v, y0], [v, y0], { stroke: K.muted, width: 1.5, z: 4 }));
    s.ticks.forEach((m, k) => m.addUpdater((mm, sc) => { const d = (6 * (sc.uiScale || 1)) / sc.cam.s; mm.pts = [[10 * k, y0], [10 * k, y0 - d]]; }));
    s.nums = [0, 10, 20, 30, 40, 50].map((v) => wl(n ? `${v}` : v ? `\\$${v}{,}000` : '\\$0', [v, L.track], 13, K.muted, { valign: 'top', dy: 12 * u }));
    s.unit = n ? wl(tx('thousands of dollars'), [25, L.track], 12, K.muted, { valign: 'top', dy: 30 * u }) : null;
    s.goal = wl(tx('total interest: \\$2,100 a year'), [25, y1], sz(ctx, 17, 13), K.text, { valign: 'bottom', dy: -8 * u });
    S.bar = s; S.barL = L;
    return s;
  }
  const barShow = (s) => LaggedStart([Create([s.p5, s.p3], { runTime: 0.8 }), Create(s.ticks, { runTime: 0.4 }), LaggedStart(s.nums.map((l) => FadeIn(l, { runTime: 0.3 })), { lagRatio: 0.15 }),
    s.unit ? FadeIn(s.unit, { runTime: 0.3 }) : E.Wait(0.01), Write(s.l5, { runTime: 0.4 }), Write(s.l3, { runTime: 0.4 }), Write(s.goal, { runTime: 0.5 })], { lagRatio: 0.3 });

  const SPLIT = [{ id: 'more', text: 'More than half at 5%' }, { id: 'half', text: 'Exactly half at each' }, { id: 'less', text: 'Less than half at 5%' }];
  const SPLIT_SAY = {
    more: 'Right: half and half earns 1250 + 750 = 2000 dollars, short of 2100. More must sit at the higher rate.',
    half: 'Half and half earns 1250 + 750 = 2000 dollars, not 2100. More of it must earn 5%.',
    less: 'Less at 5% would earn under 2000 dollars. To reach 2100, more than half must be at 5%.',
  };
  beat('split-guess', {
    learn: 'Sam splits 50,000 dollars between a 5% and a 3% account and earns 2,100 dollars a year. Is more than half at 5%?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Is more than half of the 50,000 dollars at 5%?',
    answer: 'Yes: an even split earns 2,000 dollars, less than 2,100, so more than half is at the higher rate.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.chips = null;
    await chipsAt(ctx, 3);
    const s = splitBar(ctx);
    const w = (S.sW = options(ctx, SPLIT));
    camNow(ctx, FIG.box('split', ctx.narrow), figIns(null, { bottom: w.inset().bottom }));
    await ctx.play(barShow(s));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'more' });
    ctx.say(SPLIT_SAY[g] || SPLIT_SAY.more, 'Half and half earns only 2,000 dollars.');
    await ctx.play(w.reveal('more'));
  });

  // the explore: move the divider
  const valsText = () => `values: ${S.vals.size} of ${FIG.split.need}`;
  const SPLIT_DONE = 'Each 1,000 dollars moved to 5% adds 20 dollars. From 2,000 to 2,100 takes 5,000 more: 30,000 dollars at 5%.';
  const dollars = (v) => `\\$${num(v)}`;
  beat('split-explore', {
    learn: 'Drag the divider and watch the total. How much changes when you move 1,000 dollars into the 5% account?',
    teach: 'Drag the white dot along the bar.',
    ask: 'How does the total interest change as money moves to the 5% account?',
    answer: 'It rises 20 dollars for every 1,000 dollars moved (5% − 3% of 1,000), so 2,100 dollars needs 30,000 dollars at 5%.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.sW.hide(), fade(S.bar.goal, 0.4)]));
    await chipsAt(ctx, 3);
    const { need, snap } = FIG.split, L = S.barL;
    S.vals = new Set();
    S.ro = CH10.readout(ctx.scene, [
      { id: 'a', tex: tx('interest at 5\\%'), value: () => dollars(FIG.split.a(S.x)) },
      { id: 'b', tex: lav(tx('interest at 3\\%')), value: () => lav(dollars(FIG.split.b(S.x))) },
      { id: 't', tex: tx('total'), value: () => dollars(FIG.split.t(S.x)) },
      { id: 'g', tex: tx('goal'), value: '\\$2{,}100', color: K.muted },
    ], { size: ctx.narrow ? 15 : 18, place: 'top', offset: { top: () => (S.chips ? S.chips.height() : 0) } });
    S.count = counter(ctx, valsText());
    await ctx.play(cam(ctx, FIG.box('split', ctx.narrow), ins(S.ro.inset(), counterIns(ctx)), 0.6));
    const seg = CH10.onSegment([0, L.track], [50, L.track], { snapT: snap / 50 });
    S.h = CH10.handle(ctx.scene, [S.x, L.track], { id: 'x', project: seg, valueText: (p) => `$${Math.round(p[0])},000 at 5%` });
    S.h.on('change', (ev) => { S.x = ev.p[0]; });
    S.h.on('release', () => {
      S.x = Math.round(S.h.p()[0]);
      S.vals.add(S.x);
      S.count.setContent(valsText());
      Object.assign(ctx.store, { x: S.x, vals: [...S.vals] });
      if (S.vals.size >= need) { try { ctx.say(SPLIT_DONE, '+20 dollars for each 1,000 moved to 5%.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show()]));
    const done = () => S.vals.size >= need;
    if (ctx.rebuilding) {
      if (ctx.store.vals) for (const v of ctx.store.vals) S.vals.add(v);
      if (ctx.store.x !== undefined) { S.x = ctx.store.x; S.h.setDraft([S.x, L.track]); }
      S.count.setContent(valsText());
      if (done()) ctx.say(SPLIT_DONE, '+20 dollars for each 1,000 moved to 5%.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.vals.size });
    S.h.lock();
    await moveOn(ctx);
  });

  const SPLIT_EQ = `0.05x + ${lav('0.03(50{,}000 - x)')} = 2{,}100`;
  beat('split-solve', {
    learn: 'x at 5% leaves 50,000 − x at 3%. Total interest: 0.05x + 0.03(50,000 − x) = 2,100, so x = 30,000.',
    teach: 'Watch the equation solve.',
    ask: 'How much is at each rate?',
    answer: '30,000 dollars at 5% and 20,000 dollars at 3%: 0.02x + 1500 = 2100 gives x = 30,000; check 1500 + 600 = 2100.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('0.03(50,000 − x)')]);
    ctx.say();
    const L = S.barL, x0 = S.x;
    await ctx.play(anim(0.8, (t) => { S.x = x0 + (30 - x0) * t; S.h.setDraft([S.x, L.track]); }, E.rate.smooth));
    S.x = 30;
    await ctx.play(AnimGroup([S.ro.hide(), fade(S.count, 0.4), S.h.hide()]));
    await chipsAt(ctx, 4);
    S.eq = eqsOf(ctx, { top: true });
    await ctx.play(cam(ctx, FIG.box('split', ctx.narrow), figIns(S.eq), 0.8));
    await ctx.play(S.eq.add(SPLIT_EQ, { id: 'a' }).anim);
    // 0.03 reaches both terms inside the parentheses
    const arcs = [['50{,}000', 0], ['x', 1]].map(([f, k], i) => AP.sym.arrow(S.eq, { id: 'a', frag: '0.03' }, { id: 'a', frag: f, nth: k }, { side: 'above', bend: 0.35 + 0.15 * i, color: K.lav }));
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.5 }));
    await ctx.play(S.eq.add(SPLIT_EQ, { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(AnimGroup([...arcs.map((a) => a.hide()), S.eq.replace('b', `0.05x + ${lav('1{,}500 - 0.03x')} = 2{,}100`, { key: [['0.05x', '0.05x'], ['2{,}100', '2{,}100']], runTime: 1.4 })]));
    await ctx.play(S.eq.replace('b', '0.02x + 1{,}500 = 2{,}100', { key: [['1{,}500', '1{,}500'], ['2{,}100', '2{,}100']], runTime: 1.2 }));
    await ctx.play(S.eq.add('0.02x + 1{,}500 = 2{,}100', { id: 'c', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('c', '0.02x = 600', { key: [['0.02x', '0.02x']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('c', `x = ${blue('30{,}000')}`, { runTime: 1 }));
    // the amounts drop onto the bar's pieces
    const u = ctx.uiScale, y1 = L.y0 + L.h, ds = sz(ctx, 17, 13);
    const d5 = wl(blue('\\$30{,}000'), [15, y1], ds, K.text, { valign: 'bottom', dy: -8 * u });
    const d3 = wl(lav('\\$20{,}000'), [40, y1], ds, K.lav, { valign: 'bottom', dy: -8 * u });
    const fall = (l) => { const d = l.dy; return AnimGroup([FadeIn(l, { runTime: 0.6 }), anim(0.6, (t) => { l.dy = d - 14 * u * (1 - t); }, E.rate.smooth)]); };
    await ctx.play(LaggedStart([fall(d5), fall(d3)], { lagRatio: 0.5 }));
    await ctx.play(S.eq.note(tx('\\$20,000 at 3\\%'), { id: 'n', near: 'c' }).anim);
  });

  // ================================================================== an area model: the garden
  function garden(ctx) {
    const G = FIG.garden, u = ctx.uiScale, ls = sz(ctx, 18, 13);
    const g = {};
    g.walk = G.walk.map((b) => fill(b, K.muted, 0.15, 3));
    g.whole = rect(G.whole, { z: 5 });
    g.plant = rect(G.planted, { fill: K.text, fillOpacity: 0.12, z: 4 });
    g.xA = wl('x', G.xAcross, ls, K.gold);
    g.xU = wl('x', G.xUp, ls, K.pink);
    S.ft4 = { at: G.ft4.slice(), lead: G.leader.map((p) => p.slice()) };
    g.ft4 = wl(tx('4 ft'), () => S.ft4.at, ls, K.text);
    g.lead = E.Poly(S.ft4.lead, { stroke: K.muted, width: 1.5, z: 6 });
    g.lead.addUpdater((m) => { m.pts = S.ft4.lead; });
    g.total = wl(`${tx('10,000 ft')}^2${tx(' in all')}`, G.total, ls, K.text);
    S.gd = g;
    return g;
  }

  beat('garden', {
    learn: 'A square garden has a 4-foot walkway all around its edge. With the walkway it covers 10,000 square feet.',
    teach: 'Find the walkway and the planted square.',
    ask: 'What does the picture show?',
    answer: 'A square planted area x ft on a side inside a 4 ft walkway; the whole square, walkway included, has area 10,000 ft².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6, keepChips());
    await chipsAt(ctx, 2);
    const g = garden(ctx);
    camNow(ctx, FIG.box('garden'), figIns(null));
    await ctx.play(LaggedStart([Create(g.whole, { runTime: 0.8 }), Create(g.plant, { runTime: 0.8 }), FadeIn(g.walk, { runTime: 0.5 }),
      Write(g.total, { runTime: 0.5 }), AnimGroup([Create(g.lead, { runTime: 0.4 }), Write(g.ft4, { runTime: 0.4 })]), Write(g.xA, { runTime: 0.4 }), Write(g.xU, { runTime: 0.4 })], { lagRatio: 0.35 }));
  });

  const GARD = [{ id: 'g92', text: '92 ft' }, { id: 'g96', text: '96 ft' }, { id: 'g100', text: '100 ft' }];
  const GARD_SAY = {
    g92: 'Right: the whole garden is 100 ft across, and the walkway takes 4 ft off each side: 100 − 8 = 92.',
    g96: 'That takes the walkway off one side only. It runs along both: x + 4 + 4 = 100, so x = 92.',
    g100: '100 ft is the whole garden with the walkway. The planted square is 8 ft less: 92 ft.',
  };
  beat('garden-guess', {
    learn: 'How long is a side of the planted square?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How long is a side of the planted square?',
    answer: '92 ft: the whole side is x + 8, and (x + 8)² = 10,000 gives x + 8 = 100.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await chipsAt(ctx, 3);
    const w = (S.gW = options(ctx, GARD, { layout: 'row' }));
    await ctx.play(cam(ctx, FIG.box('garden'), figIns(null, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'g92' });
    ctx.say(GARD_SAY[g] || GARD_SAY.g92, '100 − 4 − 4 = 92 ft.');
    await ctx.play(w.reveal('g92'));
  });

  beat('garden-solve', {
    learn: 'The whole side is x + 8, so (x + 8)² = 10,000. Then x + 8 = 100 (a length isn\'t −100) and x = 92 feet.',
    teach: 'Watch the side labels fly into the equation.',
    ask: 'What equation models the garden, and what does it give?',
    answer: '(x + 8)² = 10,000, so x + 8 = 100 and x = 92 ft; the negative root −108 is not a length.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x + 8')]);
    ctx.say();
    const g = S.gd, G = FIG.garden, u = ctx.uiScale, ls = sz(ctx, 18, 13);
    await ctx.play(S.gW.hide());
    await chipsAt(ctx, 4);
    S.eq = eqsOf(ctx);
    await ctx.play(cam(ctx, FIG.box('garden'), figIns(S.eq), 0.8));
    // the "4 ft" label moves aside with its leader; the outer sides get their labels
    const a0 = S.ft4.at.slice(), l0 = S.ft4.lead.map((p) => p.slice());
    await ctx.play(anim(0.8, (t) => {
      S.ft4.at = [a0[0] + (G.ft4End[0] - a0[0]) * t, a0[1] + (G.ft4End[1] - a0[1]) * t];
      S.ft4.lead = l0.map((p, k) => [p[0] + (G.leaderEnd[k][0] - p[0]) * t, p[1] + (G.leaderEnd[k][1] - p[1]) * t]);
    }, E.rate.smooth));
    g.oA = wl('x + 8', G.outAcross, ls, K.gold);
    g.oU = wl('x + 8', G.outUp, ls, K.pink, { align: 'right', dx: 4 * u });
    await ctx.play(LaggedStart([Write(g.oA, { runTime: 0.5 }), Write(g.oU, { runTime: 0.5 })], { lagRatio: 0.5 }));
    await ctx.play(S.eq.add('=', { id: 'a', runTime: 0.3 }).anim);
    await ctx.play(S.eq.replace('a', `${sq('(x + 8)', K.gold)} = 10{,}000`, { key: [['=', '=']], extra: [g.oA, g.total], runTime: 1.4 }));
    await ctx.play(S.eq.add(`${sq('(x + 8)', K.gold)} = 10{,}000`, { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('b', `${gold('x + 8')} = 100`, { key: [['x + 8', 'x + 8']], runTime: 1.2 }));
    await ctx.play(S.eq.note(tx('or −100, but a length is positive'), { id: 'n', near: 'b' }).anim);
    await ctx.play(S.eq.add(`${gold('x + 8')} = 100`, { id: 'c', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('c', `x = ${blue('92')}`, { key: [['x', 'x']], runTime: 1.2 }));
    await ctx.play(drop(g.xA, `${blue('92')}${tx(' ft')}`, K.text, [S.eq.line('c')]));
  });

  // ================================================================== similar triangles: two shadows
  function shadow(ctx) {
    const H = FIG.shadow, u = ctx.uiScale, ls = sz(ctx, 18, 13), P = H.person;
    const s = {};
    s.ground = E.Line(H.ground[0], H.ground[1], { stroke: K.text, width: 2, z: 4 });
    s.bld = rect(H.building, { fill: K.text, fillOpacity: 0.06, z: 5 });
    s.shade = E.Line(H.shade[0], H.shade[1], { stroke: K.gold, width: 4, z: 6 });
    s.ray = E.Line(H.ray[0], H.ray[1], { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 });
    s.h = wl('h', H.hLab, sz(ctx, 22, 16), K.pink, { align: 'right', dx: -8 * u });
    s.f36 = wl(tx('36 ft'), H.ft36, ls, K.gold, { valign: 'top', dy: 8 * u });
    s.head = new E.Arc(P.head, P.r, 0, 360, { stroke: K.text, width: 2, z: 7 });
    s.body = [E.Line(P.neck, P.hip, {}), E.Poly([P.feet[0], P.hip, P.feet[1]], {}), E.Poly([P.hands[0], P.shoulder, P.hands[1]], {})];
    s.body.forEach((m) => { m.style.stroke = K.text; m.style.width = 2; m.z = 7; });
    s.f5 = wl(tx('5 ft'), H.ft5, ls, K.pink, { align: 'right', dx: -6 * u });
    s.l5 = E.Line(H.ft5Leader[0], H.ft5Leader[1], { stroke: K.muted, width: 1.5, z: 6 });
    s.pshade = E.Line(H.pshade[0], H.pshade[1], { stroke: K.gold, width: 4, z: 6 });
    s.pray = E.Line(H.pray[0], H.pray[1], { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 });
    s.f4 = wl(tx('4 ft'), H.ft4, ls, K.gold, { align: 'left', dx: 2 * u });
    s.l4 = E.Line(H.ft4Leader[0], H.ft4Leader[1], { stroke: K.muted, width: 1.5, z: 6 });
    S.sh = s;
    return s;
  }

  beat('shadow', {
    learn: 'A 5-foot person casts a 4-foot shadow. At the same moment a building casts a 36-foot shadow. How tall is it?',
    teach: 'Find the two shadows on the ground.',
    ask: 'What does the picture show?',
    answer: 'A person 5 ft tall with a 4 ft shadow and a building of height h with a 36 ft shadow; the sun\'s rays are parallel.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('h')]);
    ctx.say();
    await wipe(ctx, 0.6, keepChips());
    await chipsAt(ctx, 2);
    const s = shadow(ctx);
    camNow(ctx, FIG.box('shadow'), figIns(null));
    await ctx.play(LaggedStart([Create(s.ground, { runTime: 0.6 }), Create(s.bld, { runTime: 0.7 }), Write(s.h, { runTime: 0.4 }),
      AnimGroup([Create([s.head, ...s.body], { runTime: 0.7 }), Create(s.l5, { runTime: 0.5 }), Write(s.f5, { runTime: 0.5 })]),
      Create(s.ray, { runTime: 0.8 }), AnimGroup([Create(s.shade, { runTime: 0.7 }), Write(s.f36, { runTime: 0.5 })]),
      Create(s.pray, { runTime: 0.5 }), AnimGroup([Create(s.pshade, { runTime: 0.5 }), Create(s.l4, { runTime: 0.5 }), Write(s.f4, { runTime: 0.5 })])], { lagRatio: 0.45 }));
  });

  const SHAD = [{ id: 'b45', text: '45 ft' }, { id: 'b37', text: '37 ft' }, { id: 'b29', text: '28.8 ft' }];
  const SHAD_SAY = {
    b45: 'Right: the person is 5/4 as tall as their shadow, and so is the building: 36 · 5/4 = 45.',
    b37: 'That adds 1 ft, as if heights and shadows differed by a fixed amount. Similar shapes keep ratios: 5/4.',
    b29: 'That flips the ratio: 36 · 4/5. Height over shadow is 5/4 for the person, so for the building too.',
  };
  beat('shadow-guess', {
    learn: 'How tall is the building?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How tall is the building?',
    answer: '45 ft: h/36 = 5/4, because the two triangles are similar.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('h')]);
    ctx.say();
    await chipsAt(ctx, 3);
    const w = (S.hW = options(ctx, SHAD, { layout: 'row' }));
    await ctx.play(cam(ctx, FIG.box('shadow'), figIns(null, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'b45' });
    ctx.say(SHAD_SAY[g] || SHAD_SAY.b45, '36 · 5/4 = 45 ft.');
    await ctx.play(w.reveal('b45'));
  });

  beat('shadow-solve', {
    learn: 'Same sun, same angle: the triangles are similar, so height over shadow matches. h/36 = 5/4, and h = 45 feet.',
    teach: 'Watch the small triangle grow.',
    ask: 'Why is h/36 = 5/4?',
    answer: 'Parallel rays make the two right triangles similar, so their height-to-shadow ratios are equal; h = 36 · 5/4 = 45.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('h')]);
    ctx.say();
    const s = S.sh, H = FIG.shadow;
    await ctx.play(S.hW.hide());
    await chipsAt(ctx, 4);
    S.eq = eqsOf(ctx);
    await ctx.play(cam(ctx, FIG.box('shadow'), figIns(S.eq), 0.8));
    const tri = E.Poly(H.small, { closed: true, stroke: K.text, width: 2, z: 9 });
    await ctx.play(Create(tri, { runTime: 0.5 }));
    await ctx.play(anim(2, (t) => { tri.pts = H.morph(t); }, E.rate.smooth));
    await ctx.play(S.eq.add('=', { id: 'a', runTime: 0.3 }).anim);
    await ctx.play(S.eq.replace('a', `\\dfrac{${pink('h')}}{${gold('36')}} = \\dfrac{${pink('5')}}{${gold('4')}}`, { key: [['=', '=']], extra: [s.h, s.f36, s.f5, s.f4], runTime: 1.4 }));
    await ctx.play(S.eq.add(`\\dfrac{${pink('h')}}{${gold('36')}} = \\dfrac{${pink('5')}}{${gold('4')}}`, { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('b', `${pink('h')} = ${gold('36')} \\cdot \\dfrac{${pink('5')}}{${gold('4')}}`, { key: [['h', 'h'], ['36', '36']], runTime: 1.2 }));
    await ctx.play(S.eq.add(`${pink('h')} = ${gold('36')} \\cdot \\dfrac{${pink('5')}}{${gold('4')}}`, { id: 'c', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('c', `h = ${blue('45')}`, { key: [['h', 'h']], runTime: 1 }));
    await ctx.play(AnimGroup([fade(tri, 0.6), drop(s.h, `${blue('45')}${tx(' ft')}`, K.text, [S.eq.line('c')])]));
  });

  // ================================================================== a mixture: juice in a drink
  function mixture(ctx) {
    const M = FIG.mix(ctx.narrow), n = ctx.narrow, u = ctx.uiScale, ls = sz(ctx, 17, 13);
    const m = {};
    m.t1 = rect(M.tank1, { z: 5 });
    m.b1 = fill([M.tank1[0], M.tank1[1], M.tank1[2], M.tank1[1] + M.band1], K.lav, 0.6, 4);
    m.jug = rect(M.jug, { stroke: K.lav, fill: K.lav, fillOpacity: 0.6, z: 5 });
    m.t3 = rect(M.tank3, { z: 5 });
    m.b3 = fill([M.tank3[0], M.tank3[1], M.tank3[2], M.tank3[1] + M.band3], K.lav, 0.6, 4);
    const ss = sz(ctx, 26, 20);
    m.plus = wl('+', M.plus, ss); m.eq = wl('=', M.eq, ss);
    const inTank = (b, k) => [(b[0] + b[2]) / 2, b[3] - 1.1 - 1.25 * k];
    m.l1 = [wl(tx('600 gal'), inTank(M.tank1, 0), ls), wl(tx('4\\% juice'), inTank(M.tank1, 1), ls)];
    m.l3 = [wl(`600 + ${lav('x')}${tx(' gal')}`, inTank(M.tank3, 0), ls), wl(tx('10\\% juice'), inTank(M.tank3, 1), ls)];
    const jl = n ? (k) => ({ at: [M.jug[2] + 0.5, M.jug[3] - 0.9 - 1.25 * k], o: { align: 'left' } }) : (k) => ({ at: [(M.jug[0] + M.jug[2]) / 2, M.jug[1]], o: { valign: 'top', dy: (8 + 22 * k) * u } });
    m.lj = [wl(`x${tx(' gal')}`, jl(0).at, ls, K.lav, jl(0).o), wl(tx('pure juice'), jl(1).at, ls, K.lav, jl(1).o)];
    // the juice in each (written in mixture-solve)
    m.a1 = wl(tx('24 gal'), inTank(M.tank1, 2.6), ls, K.lav);
    m.a3 = wl(`0.10(600 + x)${tx(' gal')}`, inTank(M.tank3, 2.6), ls, K.lav);
    m.note = wl(tx('not to scale'), n ? [M.tank3[2], M.tank3[1]] : [M.tank3[2], M.tank3[3]], sz(ctx, 13, 11), K.muted, n ? { align: 'right', valign: 'top', dy: 6 * u } : { align: 'right', valign: 'bottom', dy: -6 * u });
    S.mx = m;
    return m;
  }

  beat('mixture', {
    learn: 'A drink company has 600 gallons of drink that is 4% juice. How much pure juice must it add to make it 10% juice?',
    teach: 'Read the three labels.',
    ask: 'What does the picture show?',
    answer: '600 gal of a 4% juice drink plus x gal of pure juice make 600 + x gal of a 10% juice drink.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('x')]);
    ctx.say();
    await wipe(ctx, 0.6, keepChips());
    await chipsAt(ctx, 2);
    const m = mixture(ctx);
    camNow(ctx, FIG.box('mix', ctx.narrow), figIns(null));
    await ctx.play(LaggedStart([AnimGroup([Create(m.t1, { runTime: 0.6 }), FadeIn(m.b1, { runTime: 0.6 })]), LaggedStart(m.l1.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.4 }),
      Write(m.plus, { runTime: 0.3 }), Create(m.jug, { runTime: 0.6 }), LaggedStart(m.lj.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.4 }),
      Write(m.eq, { runTime: 0.3 }), AnimGroup([Create(m.t3, { runTime: 0.6 }), FadeIn(m.b3, { runTime: 0.6 })]), LaggedStart(m.l3.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.4 }),
      FadeIn(m.note, { runTime: 0.4 })], { lagRatio: 0.4 }));
  });

  const MIX = [{ id: 'j40', text: '40 gallons' }, { id: 'j36', text: '36 gallons' }, { id: 'j60', text: '60 gallons' }];
  const MIX_SAY = {
    j40: 'Right: 24 + 40 = 64 gallons of juice in 640 gallons of drink, exactly 10%.',
    j36: '36 gal is the missing 6% of 600. But the added juice adds volume too: 60 in 636 is only about 9.4%.',
    j60: '60 gal is 10% of 600, but 24 gal of juice is already there. 84 in 660 is about 12.7%.',
  };
  beat('mixture-guess', {
    learn: 'How many gallons of pure juice must be added?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How much pure juice must be added?',
    answer: '40 gal: then 24 + 40 = 64 gal of juice in 640 gal of drink, which is 10%.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('x')]);
    ctx.say();
    await chipsAt(ctx, 3);
    const w = (S.mW = options(ctx, MIX));
    await ctx.play(cam(ctx, FIG.box('mix', ctx.narrow), figIns(null, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'j40' });
    ctx.say(MIX_SAY[g] || MIX_SAY.j40, '64 gal of juice in 640 gal: 10%.');
    await ctx.play(w.reveal('j40'));
  });

  beat('mixture-solve', {
    learn: 'Juice before mixing equals juice after: 24 + x = 0.10(600 + x). So 0.90x = 36 and x = 40 gallons.',
    teach: 'Watch the juice amounts move.',
    ask: 'What fact gives the mixture equation?',
    answer: 'The juice is conserved: 24 gal in the drink plus x gal added equals 10% of the 600 + x gal mixed; x = 40.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('x')]);
    ctx.say();
    const m = S.mx;
    await ctx.play(S.mW.hide());
    await chipsAt(ctx, 4);
    S.eq = eqsOf(ctx);
    await ctx.play(cam(ctx, FIG.box('mix', ctx.narrow), figIns(S.eq), 0.8));
    await ctx.play(LaggedStart([Write(m.a1, { runTime: 0.5 }), Indicate(m.lj[0], { runTime: 0.6 }), Write(m.a3, { runTime: 0.6 })], { lagRatio: 0.5 }));
    const A = `24 + ${lav('x')} = 0.10(600 + ${lav('x')})`;
    await ctx.play(S.eq.add('=', { id: 'a', runTime: 0.3 }).anim);
    await ctx.play(S.eq.replace('a', A, { key: [['=', '=']], extra: [m.a1, m.lj[0], m.a3], runTime: 1.4 }));
    await ctx.play(S.eq.add(A, { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('b', `24 + ${lav('x')} = 60 + 0.10${lav('x')}`, { key: [['24', '24']], runTime: 1.2 }));
    await ctx.play(S.eq.add(`24 + ${lav('x')} = 60 + 0.10${lav('x')}`, { id: 'c', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('c', `0.90${lav('x')} = 36`, { runTime: 1.2 }));
    await ctx.play(S.eq.replace('c', `x = ${blue('40')}`, { runTime: 1 }));
    await ctx.play(drop(m.lj[0], `${blue('40')}${tx(' gal')}`, K.lav, [S.eq.line('c')]));
    await ctx.play(S.eq.remove('a'));
    await ctx.play(S.eq.add(gray('\\dfrac{64}{640} = 10\\%'), { id: 'k' }).anim);
  });

  // ================================================================== distance, rate and time: a round trip
  function jetTable(ctx) {
    const J = FIG.jet(ctx.narrow), n = ctx.narrow, u = ctx.uiScale;
    const hs = sz(ctx, 16, 13), cs = sz(ctx, 24, 20);
    const t = {};
    const heads = ['distance (km)', 'speed (km/h)', 'time (h)'];
    t.heads = heads.map((h, k) => wl(tx(h), J.heads[k], hs, K.muted, n ? { align: 'left' } : {}));
    t.rows = [['out', K.text], ['back', K.lav]].map(([s, c], r) => wl(tx(s), J.rows[r], sz(ctx, 20, 16), c, n ? {} : { align: 'left' }));
    const cells = [['2000', 's', '\\dfrac{2000}{s}'], ['2000', 's + 100', '\\dfrac{2000}{s + 100}']];
    t.cells = cells.map((row, r) => row.map((c, k) => wl(r ? lav(c) : c, J.cells[r][k], cs, r ? K.lav : K.text)));
    S.jt = t;
    return t;
  }

  beat('jet', {
    learn: 'A jet flies 2,000 km out and 2,000 km back, 100 km/h faster on the way back. In all it flies 9 hours. Call its speed out s.',
    teach: 'Watch the table fill column by column.',
    ask: 'How is each leg\'s time written with s?',
    answer: 'Time is distance over speed: 2000/s hours out and 2000/(s + 100) hours back.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('s + 100')]);
    ctx.say();
    await wipe(ctx, 0.6, keepChips());
    await chipsAt(ctx, 2);
    const t = jetTable(ctx);
    camNow(ctx, FIG.box('jet', ctx.narrow), figIns(null));
    await ctx.play(LaggedStart([...t.heads, ...t.rows].map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.2 }));
    for (let k = 0; k < 3; k++) await ctx.play(LaggedStart([Indicate(t.heads[k], { runTime: 0.5 }), Write(t.cells[0][k], { runTime: 0.5 }), Write(t.cells[1][k], { runTime: 0.5 })], { lagRatio: 0.35 }));
  });

  const JET = [
    { id: 'r', text: '\\dfrac{2000}{s} + \\dfrac{2000}{s + 100} = 9', tex: true },
    { id: 'w1', text: '\\dfrac{4000}{s + 50} = 9', tex: true },
    { id: 'w2', text: '2000s + 2000(s + 100) = 9', tex: true },
  ];
  const JET_SAY = {
    r: 'Right: time out plus time back equals 9 hours.',
    w1: 'That uses the average speed, s + 50. But the jet spends longer at the slower speed. Add the two times instead.',
    w2: 'Distance times speed isn\'t a time. Time is distance ÷ speed: 2000/s out and 2000/(s + 100) back.',
  };
  beat('jet-guess', {
    learn: 'Which equation says the whole trip took 9 hours?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which equation models the trip?',
    answer: '2000/s + 2000/(s + 100) = 9: the two flying times add up to the total time.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('s + 100')]);
    ctx.say();
    await chipsAt(ctx, 3);
    const w = (S.jW = options(ctx, JET));
    await ctx.play(cam(ctx, FIG.box('jet', ctx.narrow), figIns(null, { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(JET_SAY[g] || JET_SAY.r, 'Time out + time back = 9 hours.');
    await ctx.play(w.reveal('r'));
  });

  beat('jet-solve', {
    learn: 'Clear the fractions and it\'s a quadratic: (s − 400)(9s + 500) = 0. A speed can\'t be negative, so s = 400 km/h.',
    teach: 'Watch the fractions clear.',
    ask: 'How fast did the jet fly out?',
    answer: '400 km/h: 9s² − 3100s − 200,000 = 0 factors as (s − 400)(9s + 500) = 0; −500/9 is rejected. Check: 5 h + 4 h = 9 h.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('s + 100')]);
    ctx.say();
    const t = S.jt;
    await ctx.play(S.jW.hide());
    await chipsAt(ctx, 4);
    S.eq = eqsOf(ctx, { top: true, eq: { size: ctx.narrow ? 18 : 22 } });
    await ctx.play(cam(ctx, FIG.box('jet', ctx.narrow), figIns(S.eq), 0.8));
    const A = `\\dfrac{2000}{s} + \\dfrac{${lav('2000')}}{${lav('s + 100')}} = 9`;
    await ctx.play(S.eq.add('= 9', { id: 'a', runTime: 0.3 }).anim);
    await ctx.play(S.eq.replace('a', A, { key: [['= 9', '= 9']], extra: [t.cells[0][2], t.cells[1][2]], runTime: 1.4 }));
    await ctx.play(S.eq.add(A, { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('b', `2000${lav('(s + 100)')} + ${lav('2000')}s = 9s${lav('(s + 100)')}`, { runTime: 1.4 }));
    await ctx.play(S.eq.note(tx('multiply by s(s + 100)'), { id: 'n', near: 'b' }).anim);
    await ctx.play(AnimGroup([S.eq.remove('n'), S.eq.replace('b', `9s^{${vio('2')}} - 3100s - 200{,}000 = 0`, { runTime: 1.4 })]));
    await ctx.play(S.eq.add(`9s^{${vio('2')}} - 3100s - 200{,}000 = 0`, { id: 'c', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('c', '(s - 400)(9s + 500) = 0', { key: [['= 0', '= 0']], runTime: 1.4 }));
    await ctx.play(S.eq.remove('a'));
    await ctx.play(S.eq.add(`s = ${blue('400')}`, { id: 'd' }).anim);
    await ctx.play(S.eq.note(tx('or −500/9 ≈ −55.6, not a speed'), { id: 'm', near: 'd' }).anim);
    // the speed and the times drop into the table
    await ctx.play(AnimGroup([drop(t.cells[0][1], blue('400'), K.text, [S.eq.line('d')]), drop(t.cells[1][1], lav('500'), K.lav, []),
      drop(t.cells[0][2], '5', K.text, []), drop(t.cells[1][2], lav('4'), K.lav, [])]));
  });

  // ================================================================== your turn: the lot
  // AP.answer writes the first try to the ledger as 'right' or 'tried' (the summary's your-turn row lists both)
  beat('your-turn', {
    learn: 'Your turn. A rectangular lot is 6 feet longer than it is wide, and its area is 1,216 square feet. How long is it?',
    teach: 'Type the answer, then press Check.',
    ask: 'How long is a lot 6 ft longer than wide with area 1,216 ft²?',
    answer: '38 ft: with width w, w(w + 6) = 1216 gives (w − 32)(w + 38) = 0, so w = 32 and the length is 38.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    S.chips = null;
    ctx.say();
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'A lot is 6 ft longer than it is wide; its area is 1216 ft². How long is it?', answer: '38', vars: [], form: ['exact'],
      keys: { drop: ['x', 'π', '√', '^'] },
      hints: [['32', '32 ft is the width w. The question asks for the length, w + 6.'],
        ['-38', '−38 solves the equation for w, but a width can’t be negative. Use the positive root.']],
      fallback: 'Let w be the width. Then w(w + 6) = 1216. Factor, keep the positive root, then find the length.',
    }));
    // the two facts, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    const lines = ctx.narrow ? ['6 ft longer than', 'it is wide', 'area 1216 ft²'] : ['6 ft longer than it is wide', 'area 1216 ft²'];
    const fs = ctx.narrow ? 24 : 30, lh = fs * 1.45 * ctx.uiScale, cx = i.left + (w - i.left - i.right) / 2, cy = i.top + (h - i.top - i.bottom) / 2;
    S.ytL = lines.map((t, k) => Text(t, { space: 'hud', at: [cx, cy + (k - (lines.length - 1) / 2) * lh], size: fs, color: K.text, z: 20 }));
    await ctx.play(LaggedStart(S.ytL.map((l) => Write(l, { runTime: 0.6 })), { lagRatio: 0.4 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: '32 is tempting: it solves the equation. But w is the width. Step 4 answers the question asked: the length, 32 + 6 = 38 feet.',
    teach: 'Compare the two sides of the lot.',
    ask: 'Why isn\'t 32 the answer?',
    answer: '32 is the width w, the root of (w − 32)(w + 38) = 0. The question asks for the length, w + 6 = 38 ft; check 32 · 38 = 1216.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = eqsOf(ctx);
    // (on an upright phone a little more room left of the lot, where its side's name grows to w = 32, clear of the Back zone, and
    // less on its right, where nothing is written)
    camNow(ctx, FIG.box('lot', ctx.narrow), figIns(S.eq, ctx.narrow ? { left: Math.round(22 * ctx.uiScale) } : {}));
    const A = AP.area(ctx.scene, { at: [0, 0], across: [{ tex: 'w + 6', len: FIG.lot.across }], up: [{ tex: 'w', len: FIG.lot.up }], tile: () => '1216\\ \\text{ft}^2' });
    await ctx.play(A.show({ runTime: 1.4 }));
    const P = `${pink('w')}${gold('(w + 6)')} = 1216`;
    await ctx.play(S.eq.add('=', { id: 'a', runTime: 0.3 }).anim);
    await ctx.play(S.eq.replace('a', P, { key: [['=', '=']], extra: [A.side('up', 0), A.side('across', 0), A.tile(0, 0).label], runTime: 1.4 }));
    await ctx.play(S.eq.add(P, { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('b', `w^{${vio('2')}} + 6w - 1216 = 0`, { key: [['1216', '1216']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('b', '(w - 32)(w + 38) = 0', { key: [['= 0', '= 0']], runTime: 1.2 }));
    await ctx.play(S.eq.add('w = 32', { id: 'c' }).anim);
    await ctx.play(S.eq.remove('a'));
    await ctx.play(S.eq.add(`w + 6 = ${blue('38')}`, { id: 'd' }).anim);
    await ctx.play(AnimGroup([drop(A.side('across', 0), `w + 6 = ${blue('38')}`, K.gold, [S.eq.line('d')]), drop(A.side('up', 0), 'w = 32', K.pink, [S.eq.line('c')])]));
  });

  // ================================================================== the hook, modeled and resolved
  beat('rates', {
    learn: 'A lowers 1/3 foot each hour and B 1/6. Together they lower 1/x each hour: 1/3 + 1/6 = 1/x.',
    teach: 'Watch one hour of the gauge fill.',
    ask: 'What equation models the two spillways together?',
    answer: '1/3 + 1/6 = 1/x: in one hour A does 1/3 of the job, B 1/6, and both together 1/x. Multiplying by 6x gives 3x = 6.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('1/6')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.chips = null;
    S.filled = 0;
    const r = reservoir(ctx);
    S.eq = eqsOf(ctx);
    S.ro = timeRO(ctx, ctx.narrow ? { offset: { top: () => S.eq.inset().top } } : {});
    const card = (S.wCard = cardOf(ctx, CARD_WORK));
    const roIns = () => (ctx.narrow ? S.ro.inset() : ins(S.ro.inset(), S.eq.inset()));
    camNow(ctx, S.R.box, ins(roIns(), card.inset()));
    await ctx.play(resShow(r));
    await ctx.play(S.ro.show());
    // one hour, both gates open
    await ctx.play(AnimGroup([pour(r.sA), pour(r.sB)]));
    await ctx.play(hour(3));
    await ctx.play(fade([...r.sA, ...r.sB], 0.4));
    const A = `\\dfrac{1}{3} + \\dfrac{${lav('1')}}{${lav('6')}} = \\dfrac{1}{x}`;
    await ctx.play(S.eq.add(A, { id: 'a' }).anim);
    await ctx.play(S.eq.add(A, { id: 'b', runTime: 0.4 }).anim);
    // (an upright phone's eqs count a note as a line, rule D2's three: there the note sits at the end of its line, smaller)
    if (ctx.narrow) await ctx.play(S.eq.replace('b', `2x + ${lav('x')} = 6 \\quad {\\footnotesize ${gray(tx('multiply by 6x'))}}`, { runTime: 1.2 }));
    else {
      await ctx.play(S.eq.replace('b', `2x + ${lav('x')} = 6`, { runTime: 1.2 }));
      await ctx.play(S.eq.note(tx('multiply by 6x'), { id: 'n', near: 'b' }).anim);
    }
    await ctx.play(S.eq.add(`2x + ${lav('x')} = 6`, { id: 'c', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('c', '3x = 6', { key: [['= 6', '= 6']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('c', `x = ${blue('2')}`, { runTime: 1 }));
    await ctx.play(card.show());
  });

  const RESOLVE_SAY = {
    h2: 'You picked 2 hours: right. Together they lower 1/3 + 1/6 = 1/2 foot each hour, so 1 foot takes 2 hours.',
    h45: 'You picked 4½ hours, the average of 3 and 6. But A alone takes 3 hours, and adding B can only speed it up: 2 hours.',
    h15: 'You picked 1½ hours, half of A\'s time. That would need B as fast as A. Together they lower 1/2 foot an hour: 2 hours.',
  };
  beat('resolve', {
    learn: 'Half a foot each hour, so 1 foot takes 2 hours. Not the average, 4½ hours: that\'s slower than A alone.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'How long do both spillways take, and why not 4½ hours?',
    answer: '2 hours: together they lower 1/3 + 1/6 = 1/2 ft per hour. Any answer over 3 hours is slower than A alone, so it can\'t be right.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TB('2 hours')]);
    ctx.say();
    const r = S.res;
    const w = (S.bW = options(ctx, BOTH, { layout: 'row' }));
    w.setDraft(S.bGuess); w.lock();
    const roIns = () => (ctx.narrow ? S.ro.inset() : ins(S.ro.inset(), S.eq.inset()));
    await ctx.play(AnimGroup([S.wCard.hide(), cam(ctx, S.R.box, ins(roIns(), { bottom: w.inset().bottom }), 0.8)]));
    await ctx.play(AnimGroup([pour(r.sA), pour(r.sB)]));
    await ctx.play(hour(6));
    await ctx.play(fade([...r.sA, ...r.sB], 0.4));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    ctx.say(RESOLVE_SAY[S.bGuess] || RESOLVE_SAY.h2, '2 hours: 1/3 + 1/6 = 1/2 ft an hour.');
    await ctx.play(w.reveal('h2'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A model is an equation for a real situation. Name the unknown the question asks for, and write every quantity with it.',
    'Find the fact that ties them: a total, equal ratios, juice before = juice after, rates that add.',
    'Solve, throw out answers that make no sense, check in the words, and answer the question that was asked.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'Name the unknown and translate every quantity; set up an equation from the fact that ties them; solve, reject impossible roots, check, and answer the question asked.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: 100 feet of fence makes a rectangle x feet long and 50 − x wide. Which lengths give at least 600 square feet?',
    teach: 'Next: Inequalities',
    ask: 'What question does the next lesson start from?',
    answer: 'Which lengths x make x(50 − x) at least 600: the answer is a whole range of lengths, not one number, so it needs an inequality.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x'), TP('50 − x')]);
    await wipe(ctx);
    ctx.say();
    const Fn = FIG.fence, u = ctx.uiScale, ls = sz(ctx, 18, 14);
    S.fx = 25;
    // (on an upright phone a little more room left of the fence, for its side's name 50 − x, clear of the Back zone)
    camNow(ctx, FIG.box('fence'), ctx.narrow ? { left: Math.round(12 * ctx.uiScale) } : undefined);
    const out = E.Poly(FIG.pts(Fn.rect(S.fx)), { closed: true, stroke: K.text, width: 2, z: 5 });
    out.addUpdater((m) => { m.pts = FIG.pts(Fn.rect(S.fx)); });
    const posts = Fn.posts(S.fx).map((_, k) => {
      const m = E.Line([0, 0], [0, 0], { stroke: K.muted, width: 2, z: 4 });
      m.addUpdater((mm, sc) => { const q = Fn.posts(S.fx)[k], d = (6 * (sc.uiScale || 1)) / sc.cam.s; mm.pts = [[q.p[0] - q.n[0] * d * 0.3, q.p[1] - q.n[1] * d * 0.3], [q.p[0] + q.n[0] * d, q.p[1] + q.n[1] * d]]; });
      return m;
    });
    const xL = wl('x', () => [S.fx / 2, 0], ls, K.gold, { valign: 'top', dy: 10 * u });
    const yL = wl('50 - x', () => [0, (50 - S.fx) / 2], ls, K.pink, { align: 'right', dx: -10 * u });
    const fL = wl(tx('100 ft of fence'), () => [S.fx / 2, 50 - S.fx], sz(ctx, 16, 12), K.muted, { valign: 'bottom', dy: -10 * u });
    await ctx.play(LaggedStart([Create(out, { runTime: 0.9 }), FadeIn(posts, { runTime: 0.4 }), Write(xL, { runTime: 0.4 }), Write(yL, { runTime: 0.4 }), Write(fL, { runTime: 0.5 })], { lagRatio: 0.35 }));
    const path = Fn.path;
    await ctx.play(anim(2.4, (t) => {
      const s = t * (path.length - 1), k = Math.min(path.length - 2, Math.floor(s)), f = E.rate.smooth(s - k);
      S.fx = path[k] + (path[k + 1] - path[k]) * f;
    }));
    S.fx = 25;
    const q = ctx.narrow ? [wl(tx('at least'), [12.5, 14.5], ls), wl(`600${tx(' ft')}^2${tx('?')}`, [12.5, 10.5], ls)] : [wl(`${tx('at least 600 ft')}^2${tx('?')}`, [12.5, 12.5], ls)];
    await ctx.play(LaggedStart(q.map((l) => Write(l, { runTime: 0.6 })), { lagRatio: 0.4 }));
  });

  root.LESSON = { title: 'Modeling with Equations', beats, tint: [] };
})(window);
