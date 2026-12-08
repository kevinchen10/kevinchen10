// "Similar Polygons": the opening quote, then the beats, written for someone meeting similarity for the first time: every
// object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its
// own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real
// beat (cartoon) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: pink the photo's lengths (3, 4; the framed photo's 36, 28), gold the poster's (27, 36) and the frame's
// outside (48, 40), teal the scale factor (the ×9 tag on the growing poster and in the resolve); in △ABC ∼ △EFD gold ∡A and ∡E, pink ∡B and ∡F, violet ∡C and ∡D; gold ∡P and pink ∡F in
// the rhombuses; gold the pentagons' sharpest corners A and H, violet ∡C and ∡J. White letters and sides, a gray sketch in the
// photo. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Line, Poly, Dot, Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash } = E;
  const SM = root.SIM, FIG = root.FIG, K = FIG.K;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const centerY = (ctx) => ctx.insets.top + (ctx.size.h - ctx.insets.top - ctx.insets.bottom) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const pt = (p) => (typeof p === 'function' ? p() : p);
  // TeX colored like the figure
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), vio = (s) => col(K.vio, s), teal = (s) => col(K.teal, s), gray = (s) => col(K.muted, s);
  const mA = (v) => `\\measuredangle ${v}`;
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  // (at most three tinted symbols in any caption)
  const PATTERNS = ['27', '36', '3', '4', '9', '48', '40', '28', ...['A', 'B', 'C', 'D', 'E', 'F', 'H', 'J', 'P'].map(mA)];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TV = (p) => [p, K.vio], TT = (p) => [p, K.teal];
  const TGa = (v) => [mA(v), K.gold, 'tex'], TPa = (v) => [mA(v), K.pink, 'tex'], TVa = (v) => [mA(v), K.vio, 'tex'];
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // the equation column beside a figure (right on a laptop, above it on a phone)
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 20 : 23, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, { place: 'bottom', width });
  };
  const n2 = (v) => CH10.num(v, { dp: 2 });
  // a world label with a halo
  const wlab = (tex, at, o = {}) => FIG.halo(new Label(tex, Object.assign({ at, size: 17, color: K.text, z: 22 }, o)));
  // a gray ring around a world point (for pointing at a corner)
  const ring = (p, o = {}) => new Dot(pt(p), { r: o.r || 11, style: { fill: K.black, fillOpacity: 0, stroke: o.color || K.muted, width: o.width || 2 }, z: o.z || 18 });

  // ================================================================== the photo and the poster (hook)
  const CART_BOX = [-6, -4, 6, 4.2];
  beat('cartoon', {
    learn: 'A man brings a photo 3 inches wide and 4 inches tall to a shop. He wants it blown up, that is, made larger, to the size of a poster.',
    teach: 'Watch the man and his photo draw on.',
    ask: 'What does the man want done with his photo?',
    answer: 'He wants his 3-by-4-inch photo blown up (enlarged) to poster size.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    camNow(ctx, CART_BOX);
    S.man = FIG.man(ctx, [-3.4, -3.6], 6.6);
    const h = S.man.hand, r = () => [h[0] - 0.15, h[1] - 0.2, h[0] + 1.05, h[1] + 1.4];
    S.cPhoto = FIG.rect(r, { stroke: K.text, width: 2, z: 9 });
    S.cSketch = FIG.sketch(r, { width: 1.2, z: 10 });
    S.shop = FIG.shop(ctx, [1.6, -3.6, 5.4, -0.6]);
    await ctx.play(S.shop.show());
    await ctx.play(S.man.show());
    await ctx.play(Create(S.cPhoto, { runTime: 0.6 }));
    await ctx.play(S.cSketch.show(0.5));
  });

  // the photo itself, 1 unit = 1 inch; S.g.s is its growth (1 = the photo, 9 = the poster)
  const photoRect = () => [0, 0, SM.PHOTO.w, SM.PHOTO.h];
  beat('photo', {
    learn: 'Up close: the photo is 3 inches wide and 4 inches tall. The shop\'s machine can make a copy that is 9 times as wide.',
    teach: 'Read the photo\'s width and height.',
    ask: 'How big is the photo, and how much wider can the shop make it?',
    answer: '3 inches wide and 4 inches tall; the machine can make it 9 times as wide.',
  }, async (ctx) => {
    paint(ctx, [TP('3'), TP('4')]);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, SM.PHOTO_BOX);
    S.g = { s: 1 };
    const grow = () => [0, 0, SM.PHOTO.w * S.g.s, SM.PHOTO.h * S.g.s];
    S.photo = FIG.rect(photoRect, { stroke: K.pink, width: 2.5, z: 8 });
    S.sketch = FIG.sketch(grow);
    const u = ctx.uiScale, sz = ctx.narrow ? 15 : 17;
    S.pw = wlab('3\\text{ in}', [1.5, 0], { valign: 'top', dy: 7 * u, color: K.pink, size: sz });
    S.ph = wlab('4\\text{ in}', [0, 2], { align: 'right', dx: -8 * u, color: K.pink, size: sz });
    await ctx.play(Create(S.photo, { runTime: 0.8 }));
    await ctx.play(S.sketch.show(0.6));
    await ctx.play(AnimGroup([Write(S.pw, { runTime: 0.5 }), Write(S.ph, { runTime: 0.5 })]));
  });

  const SIZE_OPTS = [{ id: 'p2736', text: '27 by 36 inches' }, { id: 'p1213', text: '12 by 13 inches' }, { id: 'p274', text: '27 by 4 inches' }];
  const SIZE_SAY = {
    p2736: ['Right: 27 by 36. Both sides become 9 times as long, so the picture grows evenly in both directions.', []],
    p1213: ['12 by 13 adds 9 to each side instead of multiplying. The photo is clearly taller than wide, but 12 by 13 is nearly a square.', []],
    p274: ['27 by 4 stretches only the width, so the house and the tree come out 9 times as fat. Both sides must grow 9 times.', []],
  };
  beat('nine-times', {
    learn: 'The poster will be 9 times as wide as the photo. What size must it be, so that the picture keeps its shape?',
    teach: 'Tap one of the three poster sizes below.',
    ask: 'The poster is 9 times as wide as the 3-by-4-inch photo. What size must it be to keep the picture\'s shape?',
    answer: '27 by 36 inches: both sides 9 times as long. 12 by 13 adds 9 instead of multiplying; 27 by 4 stretches only the width.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, SIZE_OPTS));
    await ctx.play(cam(ctx, SM.PHOTO_BOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = (S.sizeGuess = await ctx.ask(w, { default: 'p2736' }));
    const a = SIZE_SAY[g] || SIZE_SAY.p2736;
    paint(ctx, a[1]);
    ctx.say(a[0], 'The poster is 27 by 36 inches.');
    await ctx.play(w.reveal('p2736'));
    // the truth in blue, the pick in yellow (dashed over the truth when they are the same)
    const u = ctx.uiScale, sz = ctx.narrow ? 15 : 17;
    const [tw, th] = SM.SIZES.p2736, [gw, gh] = SM.SIZES[g] || SM.SIZES.p2736;
    S.truth = FIG.rect(() => [0, 0, tw, th], { stroke: K.truth, width: 2.5, z: 5 });
    S.tw = wlab('27\\text{ in}', [tw / 2, 0], { valign: 'top', dy: 7 * u, color: K.truth, size: sz });
    S.th = wlab('36\\text{ in}', [0, th / 2], { align: 'right', dx: -8 * u, color: K.truth, size: sz });
    S.pick = FIG.rect(() => [0, 0, gw, gh], { stroke: K.guess, width: 2.5, dash: '8 6', z: 6 });
    // a wrong size squashes or stretches the sketch inside it
    S.pickSketch = g !== 'p2736' ? FIG.sketch(() => [0, 0, gw, gh], { width: 1.3 }) : null;
    await ctx.play(cam(ctx, SM.POSTER_BOX, { bottom: w.inset().bottom }, 1.2));
    await ctx.play(AnimGroup([Create(S.truth, { runTime: 0.9 }), Write(S.tw, { runTime: 0.5 }), Write(S.th, { runTime: 0.5 })]));
    await ctx.play(Create(S.pick, { runTime: 0.8 }));
    if (S.pickSketch) await ctx.play(S.pickSketch.show(0.5));
  });

  beat('same-shape', {
    learn: 'Grown evenly, every part of the photo becomes 9 times as long, the house and tree too. So the poster has exactly the photo\'s shape.',
    teach: 'Watch the photo grow into the poster.',
    ask: 'Why does the 27-by-36 poster have the photo\'s shape?',
    answer: 'Every length of the picture, the house and the tree included, becomes 9 times as long; the picture grows evenly in both directions.',
  }, async (ctx) => {
    paint(ctx, [TT('9')]);
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), fadeOf([S.pick, S.pickSketch && S.pickSketch.mobs, S.tw, S.th], 0.5)]));
    await ctx.play(cam(ctx, SM.POSTER_BOX, null, 0.6));
    const u = ctx.uiScale, sz = ctx.narrow ? 15 : 17;
    const grow = () => [0, 0, SM.PHOTO.w * S.g.s, SM.PHOTO.h * S.g.s];
    S.diag = Line([0, 0], [SM.POSTER.w, SM.POSTER.h], { stroke: K.muted, width: 1.5, dash: '6 6', z: 4 });
    S.poster = FIG.rect(grow, { stroke: K.text, width: 2.5, z: 7 });
    const wLab = wlab('', () => [SM.PHOTO.w * S.g.s / 2, 0], { valign: 'top', dy: 7 * u, color: K.gold, size: sz });
    const hLab = wlab('', () => [0, SM.PHOTO.h * S.g.s / 2], { align: 'right', dx: -8 * u, color: K.gold, size: sz });
    wLab.addUpdater(() => wLab.setContent(`${Math.round(SM.PHOTO.w * S.g.s)}\\text{ in}`));
    hLab.addUpdater(() => hLab.setContent(`${Math.round(SM.PHOTO.h * S.g.s)}\\text{ in}`));
    S.pw2 = wLab; S.ph2 = hLab;
    // the teal scale tag rides the growing corner along the diagonal, counting ×1 up to ×9
    const tag = (S.tag = wlab('\\times 1', () => [SM.PHOTO.w * S.g.s, SM.PHOTO.h * S.g.s], { align: 'left', valign: 'bottom', dx: 5 * u, dy: -3 * u, color: K.teal, size: sz }));
    tag.addUpdater(() => { const c = `\\times ${Math.max(1, Math.round(S.g.s))}`; if (c !== tag.content) tag.setContent(c); });
    await ctx.play(Create(S.diag, { runTime: 0.9 }));
    ctx.scene.add(S.poster);
    await ctx.play(AnimGroup([FadeIn(wLab, { runTime: 0.3 }), FadeIn(hLab, { runTime: 0.3 }), FadeIn(tag, { runTime: 0.3 })]));
    await ctx.play(E.tween(S.g, { s: SM.PHOTO.k }, { runTime: 2.6 }));
    await ctx.play(AnimGroup([fadeOf([S.truth], 0.5), E.Transform(S.poster, { stroke: K.gold }, { runTime: 0.6 })]));
    S.poster.set({ stroke: K.gold });
  });

  beat('ratios', {
    learn: 'Compare matching sides by dividing, photo over poster: the widths and the heights both give $\\tfrac{1}{9}$. So the sides are proportional.',
    teach: 'Read the two ratios.',
    ask: 'How do the photo\'s sides compare with the poster\'s?',
    answer: '3/27 = 1/9 and 4/36 = 1/9: the ratios are equal, so the sides are proportional.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, SM.POSTER_BOX, eq.inset(), 0.8));
    await ctx.play(eq.add(`\\dfrac{${pink('3')}}{${gold('27')}} = \\dfrac{${pink('4')}}{${gold('36')}}`, { id: 'r' }).anim);
    await ctx.play(eq.note('\\text{both equal } \\tfrac{1}{9}', { id: 'n', near: 'r' }).anim);
  });

  beat('other-way', {
    learn: 'Swap the means, 27 and 4: $\\tfrac{3}{4} = \\tfrac{27}{36}$ still holds, since $3 \\cdot 36 = 4 \\cdot 27$. Each fraction is one picture\'s width over its height.',
    teach: 'Watch 27 and 4 trade places.',
    ask: 'What happens when the means of 3/27 = 4/36 trade places?',
    answer: 'It becomes 3/4 = 27/36, still a proportion (3 · 36 = 4 · 27 = 108): each picture\'s width over its height is the same.',
  }, async (ctx) => {
    paint(ctx, [['27', K.gold, 'text'], ['4', K.pink, 'text']]);
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.remove('n'));
    await ctx.play(eq.replace('r', `\\dfrac{${pink('3')}}{${pink('4')}} = \\dfrac{${gold('27')}}{${gold('36')}}`, { runTime: 1.4 }));
    await ctx.play(eq.add(`${pink('3')}\\cdot ${gold('36')} = ${pink('4')}\\cdot ${gold('27')} = 108`, { id: 'p' }).anim);
  });

  beat('angles', {
    learn: 'And the angles? Every corner of the photo and of the poster is a right angle. So matching angles are equal too.',
    teach: 'Watch the right-angle marks appear.',
    ask: 'How do the angles of the photo and the poster compare?',
    answer: 'All are right angles, so every pair of matching angles is equal.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.sqPhoto = FIG.rectSquares(ctx, photoRect, { rpx: 5, color: K.text });
    S.sqPoster = FIG.rectSquares(ctx, () => [0, 0, SM.POSTER.w, SM.POSTER.h], { rpx: 13, color: K.text });
    await ctx.play(LaggedStart(S.sqPhoto.map((m) => m.show()), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.sqPoster.map((m) => m.show()), { lagRatio: 0.3 }));
  });

  // ================================================================== proportional sides are not enough
  // FORD's corner D rides a circle about F; S.st.a is ∡F
  const narrowPick = (ctx) => SM.pick(ctx.narrow);
  const fordPt = (k) => () => SM.ford(S.st.a)[k];
  const rhBox = (ctx) => (ctx.narrow ? SM.RHOMBUS_BOX_NARROW : SM.RHOMBUS_BOX);
  const makeRhombuses = (ctx) => {
    const P = narrowPick(ctx);
    S.PICK = CH10.poly(ctx.scene, ['P', 'I', 'C', 'K'].map((id) => ({ id, p: P[id] })), { nameSize: ctx.narrow ? 17 : 19 });
    S.FORD = CH10.poly(ctx.scene, ['F', 'O', 'R', 'D'].map((id) => ({ id, p: fordPt(id) })), { nameSize: ctx.narrow ? 17 : 19 });
  };
  beat('confess', {
    learn: 'I have to confess: with the car and its model, I said that proportional lengths give the same shape. For a polygon\'s sides, that isn\'t enough.',
    teach: 'Watch two new shapes appear.',
    ask: 'What did the lesson on the car and its model say that must now be taken back?',
    answer: 'That proportional lengths alone give the same shape: for the sides of a polygon they don\'t, as the two rhombuses show.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.st = { a: SM.FORD_START };
    camNow(ctx, rhBox(ctx));
    // the gray reminder: the car and its model from above, the model 20 times smaller (drawn bigger here, to be seen)
    const n = ctx.narrow;
    const car = FIG.carTop(n ? [-1.2, -0.4] : [-3.6, -0.4], 5.6);
    const model = FIG.carTop(n ? [4.8, 0.3] : [2.6, 0.3], 1.4);
    S.car = [...car, ...model];
    await ctx.play(LaggedStart(S.car.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.08 }));
    await ctx.wait(0.8);
    await ctx.play(fadeOf(S.car, 0.6));
    makeRhombuses(ctx);
    await ctx.play(AnimGroup([S.PICK.show({ runTime: 0.9 }), S.FORD.show({ runTime: 0.9 })]));
  });

  // the value is a full-size fraction, as large as the ratios it equals
  const RATIO_ROW = '\\dfrac{PI}{FO} = \\dfrac{IC}{OR} = \\dfrac{CK}{RD} = \\dfrac{KP}{DF}';
  const rhReadout = (ctx) => CH10.readout(ctx.scene, [
    { id: 's', tex: RATIO_ROW, value: '\\dfrac{2}{3}' },
    { id: 'p', tex: gold(mA('P')), value: 60, dp: 0, unit: '°', hidden: true },
    { id: 'f', tex: pink(mA('F')), value: () => S.st.a, dp: 0, unit: '°', hidden: true },
    { id: 'io', tex: `${mA('I')} = ${mA('O')}`, value: 120, dp: 0, unit: '°', hidden: true },
  ], { size: ctx.narrow ? 16 : 19 });
  beat('rhombuses', {
    learn: 'Two rhombuses: PICK has four sides of 2 and FORD four sides of 3. Every side ratio is $\\tfrac{2}{3}$, yet FORD is a square and PICK is squashed.',
    teach: 'Read the side lengths and the ratios.',
    ask: 'Are the sides of PICK and FORD proportional? Do the two rhombuses have the same shape?',
    answer: 'Yes, every side ratio is 2/3; but no, FORD is a square and PICK is squashed (60° corners).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    for (const s of ['PI', 'IC', 'CK', 'KP']) S.PICK.setSide(s, { label: '2' });
    for (const s of ['FO', 'OR', 'RD', 'DF']) S.FORD.setSide(s, { label: '3' });
    const labs = [...['PI', 'IC', 'CK', 'KP'].map((s) => S.PICK.side(s).label), ...['FO', 'OR', 'RD', 'DF'].map((s) => S.FORD.side(s).label)];
    await ctx.play(LaggedStart(labs.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.15 }));
    const ro = (S.ro = rhReadout(ctx));
    await ctx.play(AnimGroup([cam(ctx, rhBox(ctx), ro.inset(), 0.8), ro.show()]));
  });

  const RH_TODO = (d) => `∡F = 60°: ${d.at60 ? 'done' : 'not yet'} · another angle: ${d.other ? 'done' : 'not yet'}`;
  beat('rhombus-drag', {
    learn: 'Drag the white dot at D to tilt FORD until $\\measuredangle F$ equals $\\measuredangle P$, then to another angle. Its sides stay 3. Which tilt gives FORD PICK\'s shape?',
    teach: 'Drag the white dot at D to tilt FORD.',
    ask: 'As FORD tilts, when does it have PICK\'s shape?',
    answer: 'Only when ∡F = 60° = ∡P: then every angle matches. At any other tilt the sides are still proportional, but the shape differs.',
  }, async (ctx) => {
    paint(ctx, [TPa('F'), TGa('P')]);
    ctx.say();
    const ro = S.ro, n = ctx.narrow;
    S.arcP = S.PICK.mark('P', { color: K.gold, radius: n ? 22 : 28 });
    S.arcF = S.FORD.mark('F', { color: K.pink, radius: n ? 22 : 28 });
    await ctx.play(AnimGroup([ro.showRow('p'), ro.showRow('f'), S.arcP.show(), S.arcF.show()]));
    const done = { at60: false, other: false };
    S.counter = T(RH_TODO(done), counterAt(ctx), { size: n ? 13 : 15, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, rhBox(ctx), ins(ro.inset(), counterIns(ctx)), 0.6), FadeIn(S.counter, { runTime: 0.4 })]));
    const proj = CH10.onCircle(SM.FORD_F, SM.FORD_SIDE, { from: SM.FORD_RANGE[0], to: SM.FORD_RANGE[1], snapDeg: 5 });
    const h = (S.hD = CH10.handle(ctx.scene, fordPt('D')(), { id: 'D', project: proj, valueText: (p) => `angle F is ${Math.round(proj.deg(p))} degrees` }));
    const mark = () => { if (Math.abs(S.st.a - 60) < 1e-6) ro.mark('f'); else ro.unmark('f'); };
    const finish = () => {
      S.counter.setContent(RH_TODO(done));
      if (done.at60 && done.other) {
        paint(ctx, [TPa('F'), TGa('P')]);
        try { ctx.say('Only at $\\measuredangle F$ = 60°, equal to $\\measuredangle P$, does FORD take PICK\'s shape. Other tilts keep the sides proportional, not the shape.', 'FORD matches PICK only at 60°.'); } catch (e) { /* moved on */ }
      }
      ctx.store.a = S.st.a; ctx.store.done = Object.assign({}, done);
      ctx.poke();
    };
    h.on('change', (v) => { S.st.a = proj.deg(v.p); mark(); ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) { if (Math.abs(S.st.a - 60) < 1e-6) done.at60 = true; else done.other = true; }
      finish();
    });
    if (ctx.rebuilding) {
      if (ctx.store.a !== undefined) { S.st.a = ctx.store.a; h.setDraft(fordPt('D')()); }
      if (ctx.store.done) Object.assign(done, ctx.store.done);
      mark();
      S.counter.setContent(RH_TODO(done));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => done.at60 && done.other, progress: () => (done.at60 ? 1 : 0) + (done.other ? 1 : 0) });
    h.lock();
    await moveOn(ctx);
  });

  beat('all-angles', {
    learn: 'At 60° the other corners match too: in a rhombus, neighboring angles add to 180° and opposite angles are equal, so $\\measuredangle I = \\measuredangle O$ = 120°.',
    teach: 'Watch the arcs appear at all eight corners.',
    ask: 'Once ∡F = ∡P = 60°, why do the other angles of FORD and PICK match too?',
    answer: 'Both are rhombuses, so parallelograms, and by the Parallelogram Angles Property consecutive angles add to 180° and opposite angles are equal: ∡I = ∡O = ∡K = ∡D = 120° and ∡C = ∡R = 60°.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.hD.mobs, S.counter], 0.4), E.tween(S.st, { a: 60 }, { runTime: 1 })]));
    S.ro.mark('f');
    // 60° at P and C (gold, like ∡P) and at F and R (pink, like ∡F); 120° in gray at the other four corners
    const r = ctx.narrow ? 22 : 28; // the radius of the arcs at P and F
    const sixty = [S.PICK.mark('C', { color: K.gold, radius: r }), S.FORD.mark('R', { color: K.pink, radius: r })];
    const wide = [...['I', 'K'].map((v) => S.PICK.mark(v, { color: K.muted, radius: r })), ...['O', 'D'].map((v) => S.FORD.mark(v, { color: K.muted, radius: r }))];
    S.allArcs = [...sixty, ...wide];
    // neighbors of a 60° corner make 120°; then the opposite corners repeat 60°
    await ctx.play(AnimGroup([S.ro.showRow('io'), cam(ctx, rhBox(ctx), S.ro.inset(), 0.6), ...wide.map((m) => m.show())]));
    await ctx.play(LaggedStart(sixty.map((m) => m.show()), { lagRatio: 0.3 }));
  });

  beat('fits', {
    learn: 'A copy of PICK, made 1.5 times as large, now fits FORD exactly: equal angles and proportional sides give the same shape.',
    teach: 'Watch a copy of PICK grow onto FORD.',
    ask: 'What happens when a copy of PICK is made 1.5 times as large and laid on FORD at 60°?',
    answer: 'It fits FORD exactly: every angle and every side lands on its partner, so the two rhombuses have the same shape.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    // a dashed gray copy of PICK grows and turns onto FORD: at 60° it fits exactly
    const P = narrowPick(ctx);
    const ghost = (S.ghost = S.PICK.copy({ color: K.muted }));
    for (const sd of ['PI', 'IC', 'CK', 'KP']) ghost.side(sd).set({ dash: '6 5' });
    await ctx.play(ghost.show({ runTime: 0.5 }));
    await ctx.play(ghost.moveTo(CH10.sim(P.P, P.I, SM.FORD_F, SM.FORD_O), { runTime: 1.6 }));
    await ctx.play(S.FORD.flash());
  });

  const DEF = { name: 'Similar polygons', text: 'Two polygons are similar iff their vertices can be paired so that every pair of corresponding angles is equal and the corresponding sides are proportional.' };
  beat('definition', {
    learn: 'So angles count too. Polygons are *similar* when their corners pair up so that matching angles are equal and matching sides are proportional.',
    teach: 'Read the Similar polygons card.',
    ask: 'When are two polygons similar?',
    answer: 'When their vertices can be paired so that corresponding angles are equal and corresponding sides are proportional; both conditions are needed.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const c = (S.card = cardOf(ctx, DEF.name, DEF.text));
    // on a phone the card needs the room: the 120° row goes (its arcs stay on the figure)
    if (ctx.narrow) await ctx.play(S.ro.hideRow('io'));
    await ctx.play(cam(ctx, rhBox(ctx), ins(S.ro.inset(), c.inset()), 0.8));
    await ctx.play(c.show());
  });

  beat('symbol', {
    learn: 'The sign ∼ means "is similar to." The congruence sign ≅ is ∼ over =: the same shape, and the same size as well.',
    teach: 'Watch ≅ split into ∼ and =.',
    ask: 'What does ∼ mean, and how is it related to ≅?',
    answer: '∼ means "is similar to"; ≅ is ∼ (same shape) over = (same size), so congruent figures are similar and equal in size.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const u = ctx.uiScale, n = ctx.narrow, cx = centerX(ctx), cy = centerY(ctx), big = (n ? 64 : 84);
    // side by side on a laptop; on a phone ∼ sits above ≅, which moves left to leave room for "same shape" and "same size"
    const lx = n ? cx : cx - 150 * u, ly = n ? cy - 150 * u : cy, rx = n ? cx - 45 * u : cx + 130 * u, ry = n ? cy + 70 * u : cy;
    const sim = new Label('\\sim', { space: 'hud', at: [lx, ly - 12 * u], size: big, color: K.text, z: 30 });
    const simT = T('is similar to', [lx, ly + 42 * u], { size: n ? 15 : 18, color: K.muted });
    await ctx.play(Write(sim, { runTime: 0.8 }));
    await ctx.play(FadeIn(simT, { runTime: 0.5 }));
    const cong = new Label('\\cong', { space: 'hud', at: [rx, ry - 12 * u], size: big, color: K.text, z: 30 });
    await ctx.play(Write(cong, { runTime: 0.8 }));
    await ctx.wait(0.4);
    const top = new Label('\\sim', { space: 'hud', at: [rx, ry - 12 * u], dy: -0.17 * big * u, size: big, color: K.text, z: 30 });
    const bot = new Label('=', { space: 'hud', at: [rx, ry - 12 * u], dy: 0.13 * big * u, size: big, color: K.text, z: 30 });
    await ctx.play(AnimGroup([FadeOut(cong, { runTime: 0.3 }), FadeIn(top, { runTime: 0.3 }), FadeIn(bot, { runTime: 0.3 })]));
    await ctx.play(AnimGroup([E.tween(top, { dy: -0.55 * big * u }, { runTime: 0.9 }), E.tween(bot, { dy: 0.45 * big * u }, { runTime: 0.9 })]));
    const tT = T('same shape', [rx, ry - 12 * u - 0.55 * big * u], { align: 'left', dx: 0.42 * big * u, size: n ? 14 : 17, color: K.muted });
    const bT = T('same size', [rx, ry - 12 * u + 0.45 * big * u], { align: 'left', dx: 0.42 * big * u, size: n ? 14 : 17, color: K.muted });
    S.sym = [sim, simT, top, bot, tT, bT];
    await ctx.play(AnimGroup([FadeIn(tT, { runTime: 0.5 }), FadeIn(bT, { runTime: 0.5 })]));
  });

  // ================================================================== △ABC ∼ △EFD: the letter order pairs the corners
  const triBox = (ctx) => (ctx.narrow ? SM.TRI_BOX_NARROW : SM.TRI_BOX);
  const makeTriangles = (ctx) => {
    const A = SM.abc(ctx.narrow), sz = ctx.narrow ? 17 : 19;
    S.ABC = CH10.poly(ctx.scene, ['A', 'B', 'C'].map((id) => ({ id, p: A[id] })), { nameSize: sz });
    S.EFD = CH10.poly(ctx.scene, ['E', 'F', 'D'].map((id) => ({ id, p: SM.EFD[id] })), { nameSize: sz });
    S.triPts = Object.assign({}, A, SM.EFD);
  };
  // point at each pair of letters in turn: a white bar under both letters of line `id` while their corners are ringed, then all
  // of it fades, so nothing is left on screen once the pairing is shown
  async function pairUp(ctx, eq, id, pairs, pts) {
    for (const [a, b] of pairs) {
      const bars = [FIG.underline(ctx, eq, id, a), FIG.underline(ctx, eq, id, b)];
      const r1 = ring(pts[a], { color: K.text }), r2 = ring(pts[b], { color: K.text });
      await ctx.play(AnimGroup([...bars.map((m) => Create(m, { runTime: 0.4 })), FadeIn(r1, { runTime: 0.3 }), FadeIn(r2, { runTime: 0.3 })]));
      await ctx.play(AnimGroup([Indicate(r1, { scale: 1.5, runTime: 0.6 }), Indicate(r2, { scale: 1.5, runTime: 0.6 })]));
      await ctx.play(fadeOf([...bars, r1, r2], 0.3));
    }
  }
  beat('order', {
    learn: 'These triangles are similar: △EFD is △ABC made 1.5 times as large and turned. We write △ABC ∼ △EFD.',
    teach: 'Watch the two triangles draw on.',
    ask: 'How is △EFD made from △ABC, and how do we write that?',
    answer: '△EFD is △ABC made 1.5 times as large and turned around; we write △ABC ∼ △EFD.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, triBox(ctx), eq.inset());
    makeTriangles(ctx);
    await ctx.play(S.ABC.show());
    await ctx.play(S.EFD.show());
    await ctx.play(eq.add('\\triangle ABC \\sim \\triangle EFD', { id: 'o' }).anim);
  });

  beat('pairs', {
    learn: 'As with congruence, the order of the letters pairs the corners: A with E, B with F, and C with D.',
    teach: 'Watch the letters pair up.',
    ask: 'In △ABC ∼ △EFD, which corners are paired?',
    answer: 'The letters in the same places: A with E, B with F, C with D.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await pairUp(ctx, S.eqs, 'o', [['A', 'E'], ['B', 'F'], ['C', 'D']], S.triPts);
  });

  beat('angle-eqs', {
    learn: 'So each pair of matching angles is equal: $\\measuredangle A = \\measuredangle E$, and in the same way B with F, and C with D.',
    teach: 'Watch each pair of angles light up.',
    ask: 'Which angle equations does △ABC ∼ △EFD give?',
    answer: '∡A = ∡E, ∡B = ∡F and ∡C = ∡D.',
  }, async (ctx) => {
    paint(ctx, [TGa('A'), TGa('E')]);
    ctx.say();
    const eq = S.eqs, r = ctx.narrow ? 22 : 30;
    const steps = [['A', 'E', K.gold, gold], ['B', 'F', K.pink, pink], ['C', 'D', K.vio, vio]];
    for (const [a, b, c, f] of steps) {
      const m1 = S.ABC.mark(a, { color: c, radius: r }), m2 = S.EFD.mark(b, { color: c, radius: r });
      await ctx.play(AnimGroup([m1.show(), m2.show()]));
      await ctx.play(eq.add(`${f(mA(a))} = ${f(mA(b))}`, { id: `a${a}` }).anim);
    }
  });

  const SIDE_OPTS = [{ id: 'fd', text: '\\overline{FD}', tex: true }, { id: 'ef', text: '\\overline{EF}', tex: true }, { id: 'ed', text: '\\overline{ED}', tex: true }];
  const SIDE_SAY = {
    fd: 'Right: $\\overline{FD}$. B pairs with F and C with D, so $\\overline{BC}$ pairs with $\\overline{FD}$.',
    ef: '$\\overline{EF}$ is the partner of $\\overline{AB}$, since A goes with E and B with F. The partner of $\\overline{BC}$ is $\\overline{FD}$.',
    ed: '$\\overline{ED}$ joins the partners of A and C, so it pairs with $\\overline{AC}$. $\\overline{BC}$ pairs with $\\overline{FD}$.',
  };
  beat('side-guess', {
    learn: 'Now the sides. $\\overline{AB}$ pairs with $\\overline{EF}$, since A goes with E and B with F. Which side of △EFD pairs with $\\overline{BC}$?',
    teach: 'Tap FD, EF or ED below.',
    ask: 'In △ABC ∼ △EFD, which side of △EFD pairs with BC?',
    answer: 'FD: B pairs with F and C with D.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const flash = (seg) => ShowPassingFlash(seg.line, { color: K.text, strokeWidth: 7, runTime: 0.9 });
    await ctx.play(AnimGroup([flash(S.ABC.side('AB')), flash(S.EFD.side('EF'))]));
    const w = (S.opts = options(ctx, SIDE_OPTS));
    await ctx.play(cam(ctx, triBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'fd' });
    ctx.say(SIDE_SAY[g] || SIDE_SAY.fd, 'BC pairs with FD.');
    await ctx.play(w.reveal('fd'));
    await ctx.play(AnimGroup([flash(S.ABC.side('BC')), flash(S.EFD.side('FD'))]));
  });

  beat('side-eqs', {
    learn: 'So matching sides are proportional: $\\tfrac{AB}{EF} = \\tfrac{BC}{FD} = \\tfrac{AC}{ED}$. The letter order writes this proportion for us.',
    teach: 'Read the three ratios.',
    ask: 'Which proportion does △ABC ∼ △EFD give for the sides?',
    answer: 'AB/EF = BC/FD = AC/ED: each side of △ABC over its partner in △EFD.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.opts.hide());
    await ctx.play(cam(ctx, triBox(ctx), S.eqs.inset(), 0.5));
    await ctx.play(S.eqs.add('\\dfrac{AB}{EF} = \\dfrac{BC}{FD} = \\dfrac{AC}{ED}', { id: 's' }).anim);
    const flash = (seg) => ShowPassingFlash(seg.line, { color: K.text, strokeWidth: 7, runTime: 0.8 });
    for (const [a, b] of [['AB', 'EF'], ['BC', 'FD'], ['AC', 'ED']]) await ctx.play(AnimGroup([flash(S.ABC.side(a)), flash(S.EFD.side(b))]));
  });

  const SD = SM.sides();
  beat('why-letters', {
    learn: 'Measured, each of these ratios is about 0.67. Pair the sides in another order, as $\\tfrac{AB}{ED}$, and you get about 0.61: the order matters.',
    teach: 'Compare the gray ratio with the rest.',
    ask: 'Why must the sides be paired by the letter order?',
    answer: 'The matched ratios are all about 0.67; a mismatched pair such as AB/ED is about 0.61, so it does not fit the proportion.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.clear());
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'ab', tex: '\\dfrac{AB}{EF}', value: SD.AB / SD.EF, dp: 2 },
      { id: 'bc', tex: '\\dfrac{BC}{FD}', value: SD.BC / SD.FD, dp: 2 },
      { id: 'ac', tex: '\\dfrac{AC}{ED}', value: SD.AC / SD.ED, dp: 2 },
    ], { size: ctx.narrow ? 17 : 20 }));
    await ctx.play(AnimGroup([cam(ctx, triBox(ctx), ro.inset(), 0.6), ro.show()]));
    await ctx.wait(0.5);
    await ctx.play(ro.add({ id: 'x', tex: gray('\\dfrac{AB}{ED}'), value: SD.AB / SD.ED, dp: 2, color: K.muted }));
    await ctx.play(cam(ctx, triBox(ctx), ro.inset(), 0.4));
    await ctx.play(ro.strike('x'));
  });

  beat('shrink', {
    learn: 'The ratios were about 0.67, that is $\\tfrac{2}{3}$. Shrink △EFD to $\\tfrac{2}{3}$ of its size and each side equals its partner: the ratio becomes 1.',
    teach: 'Watch △EFD shrink to the size of △ABC.',
    ask: 'What happens to the ratio of matching sides when △EFD is shrunk to 2/3 of its size?',
    answer: 'It becomes 1: each side of the shrunk triangle equals its partner in △ABC.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.ro.hide());
    await ctx.play(cam(ctx, triBox(ctx), null, 0.5));
    const target = SM.shrunk();
    // a gray copy of △ABC slides and turns (no change of size) to where the shrunk triangle will land
    const A = SM.abc(ctx.narrow);
    const copy = (S.copy = S.ABC.copy({ color: K.muted }));
    for (const s of ['AB', 'BC', 'CA']) copy.side(s).set({ dash: '6 5' });
    await ctx.play(copy.show({ runTime: 0.4 }));
    const toTarget = CH10.sim(A.A, A.B, target.E, target.F);
    await ctx.play(copy.moveTo(toTarget, { runTime: 1.4 }));
    await ctx.play(S.EFD.moveTo([target.E, target.F, target.D], { runTime: 1.6 }));
  });

  beat('ratio-one', {
    learn: 'Similar with ratio 1 means equal angles and equal sides: congruent. So congruent figures are similar figures whose ratio is 1.',
    teach: 'Read the line on screen.',
    ask: 'How are congruent figures related to similar ones?',
    answer: 'Congruent figures are similar with ratio 1: equal angles and sides in the ratio 1, that is, equal sides.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, triBox(ctx), eq.inset(), 0.6));
    await ctx.play(eq.add('\\cong \\text{ is } \\sim \\text{ with ratio } 1', { id: 'c' }).anim);
    await ctx.play(S.EFD.flash());
  });

  // ================================================================== the pentagons: finding the correspondence
  const pentBox = (ctx) => (ctx.narrow ? SM.PENT_BOX_NARROW : SM.PENT_BOX);
  beat('pentagons', {
    learn: 'These two pentagons are similar: the big one is the small one made 1.5 times as large and turned around.',
    teach: 'Watch the two pentagons draw on.',
    ask: 'How is the big pentagon made from the small one?',
    answer: 'It is the small one made 1.5 times as large and turned around, so the two are similar.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, pentBox(ctx));
    const P = (S.pentPts = SM.pent(ctx.narrow)), sz = ctx.narrow ? 17 : 19;
    S.small = CH10.poly(ctx.scene, SM.PENT_IDS.map((id) => ({ id, p: P[id] })), { nameSize: sz });
    S.big = CH10.poly(ctx.scene, SM.BIG_IDS.map((id) => ({ id, p: SM.BIG[id] })), { nameSize: sz });
    await ctx.play(S.small.show());
    await ctx.play(S.big.show());
  });

  const FALL_SAY = {
    H: 'H. A is the small pentagon\'s sharpest corner, and H is the big one\'s. Equal angles must land on each other.',
    other: 'Not there: A is the sharpest corner, about 60°, and only H is that sharp. Equal angles must land on each other.',
  };
  beat('fall-on', {
    learn: 'Imagine the small pentagon enlarged and laid on the big one so that the shapes match. Which corner of the big one would A land on?',
    teach: 'Tap a corner of the big pentagon.',
    ask: 'If the small pentagon were enlarged and laid on the big one, which corner would A land on?',
    answer: 'H: A is the sharpest corner of the small pentagon (about 60°) and H of the big one; equal angles must land on each other.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const items = SM.BIG_IDS.map((id) => {
      const p = SM.BIG[id];
      const mob = ring(p, { r: 9, color: K.muted });
      const hit = new Dot(p, { r: 24, style: { fill: K.black, fillOpacity: 0, stroke: 'none', width: 0 }, z: 19 });
      return { id, mob, hit, label: `corner ${id}` };
    });
    ctx.scene.add(...items.map((it) => it.mob));
    const w = (S.choice = W.choice(ctx.scene, items));
    S.rings = items.flatMap((it) => [it.mob, it.hit]);
    const g = await ctx.ask(w, { default: 'H' });
    paint(ctx, g === 'H' ? [TGa('A')] : []);
    ctx.say(g === 'H' ? FALL_SAY.H : FALL_SAY.other, 'A lands on H.');
    const truth = ring(SM.BIG.H, { r: 15, color: K.truth, width: 2.5 });
    S.rings.push(truth);
    const marks = [FadeIn(truth, { runTime: 0.4 })];
    if (g === 'H') { const m = W.mark(SM.BIG.H, true, { dx: 34 * ctx.uiScale, dy: -30 * ctx.uiScale }); S.rings.push(m); marks.push(FadeIn(m, { runTime: 0.4 })); }
    await ctx.play(AnimGroup(marks));
    const r = ctx.narrow ? 22 : 28;
    S.arcA = S.small.mark('A', { color: K.gold, radius: r, label: '60.5^\\circ' });
    S.arcH = S.big.mark('H', { color: K.gold, radius: r, label: '60.5^\\circ' });
    await ctx.play(AnimGroup([S.arcA.show(), S.arcH.show()]));
    // the small pentagon, enlarged and turned, lands on the big one
    const P = S.pentPts;
    const ghost = (S.ghost = S.small.copy({ color: K.muted }));
    for (const s of ['AB', 'BC', 'CD', 'DE', 'EA']) ghost.side(s).set({ dash: '6 5' });
    await ctx.play(ghost.show({ runTime: 0.4 }));
    await ctx.play(ghost.moveTo(CH10.sim(P.A, P.B, SM.BIG.H, SM.BIG.I), { runTime: 2 }));
  });

  beat('correspondence', {
    learn: 'Matching corner by corner gives ABCDE ∼ HIJFG: A with H, B with I, and so on, in the same order around both pentagons.',
    teach: 'Watch the first corners pair up.',
    ask: 'Write the similarity of the two pentagons with its letters in matching order.',
    answer: 'ABCDE ∼ HIJFG: A with H, B with I, C with J, D with F, E with G.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(fadeOf([S.rings, S.ghost.mobs], 0.5));
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, pentBox(ctx), eq.inset(), 0.6));
    await ctx.play(eq.add('ABCDE \\sim HIJFG', { id: 'p' }).anim);
    // only the first two pairs: the third is the learner's to read in the next beat
    await pairUp(ctx, eq, 'p', [['A', 'H'], ['B', 'I']], Object.assign({}, S.pentPts, SM.BIG));
  });

  const PG_OPTS = [{ id: 'j', text: '\\measuredangle J', tex: true }, { id: 'i', text: '\\measuredangle I', tex: true }, { id: 'f', text: '\\measuredangle F', tex: true }];
  const PG_SAY = {
    j: ['Right: $\\measuredangle J$. C is the third letter of ABCDE, and J is the third letter of HIJFG.', [TVa('J')]],
    f: ['F comes after C in the alphabet, but it is fourth in HIJFG, so $\\measuredangle F$ pairs with $\\measuredangle D$. $\\measuredangle C$ pairs with $\\measuredangle J$.', [TVa('C'), TVa('J')]],
    i: ['I is second in HIJFG, so $\\measuredangle I$ pairs with $\\measuredangle B$. $\\measuredangle C$ pairs with the third letter: $\\measuredangle J$.', [TVa('C'), TVa('J')]],
  };
  beat('pentagon-guess', {
    learn: 'Use the letter order: which angle of HIJFG equals $\\measuredangle C$?',
    teach: 'Tap ∡J, ∡I or ∡F below.',
    ask: 'In ABCDE ∼ HIJFG, which angle equals ∡C?',
    answer: '∡J: C and J are both third in their names.',
  }, async (ctx) => {
    paint(ctx, [TVa('C')]);
    ctx.say();
    const w = (S.opts = options(ctx, PG_OPTS));
    await ctx.play(cam(ctx, pentBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'j' });
    const a = PG_SAY[g] || PG_SAY.j;
    paint(ctx, a[1]);
    ctx.say(a[0], '∡C = ∡J.');
    await ctx.play(w.reveal('j'));
    const r = ctx.narrow ? 22 : 28;
    S.arcC = S.small.mark('C', { color: K.vio, radius: r });
    S.arcJ = S.big.mark('J', { color: K.vio, radius: r });
    await ctx.play(AnimGroup([S.arcC.show(), S.arcJ.show()]));
    await ctx.play(S.eqs.add(`${vio(mA('C'))} = ${vio(mA('J'))}`, { id: 'cj' }).anim);
  });

  // ================================================================== families that are always similar
  const eqBox = (ctx) => (ctx.narrow ? SM.EQUI_BOX_NARROW : SM.EQUI_BOX);
  const neyPt = (k) => () => SM.ney(S.eq.s)[k];
  beat('equilateral', {
    learn: 'Two equilateral triangles, △CAG and △NEY. All three sides of each are equal, so each angle is 60°, by the Equilateral Triangle Corollary.',
    teach: 'Watch two equilateral triangles appear.',
    ask: 'What are the angles of an equilateral triangle, and why?',
    answer: 'Each is 60°, by the Equilateral Triangle Corollary: the three angles are equal and add up to 180°.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.eq = { s: SM.NE_START };
    camNow(ctx, eqBox(ctx));
    const C = SM.cag(ctx.narrow), sz = ctx.narrow ? 17 : 19;
    S.CAG = CH10.poly(ctx.scene, ['C', 'A', 'G'].map((id) => ({ id, p: C[id] })), { nameSize: sz, sides: { CA: { ticks: 1 }, AG: { ticks: 1 }, GC: { ticks: 1 } } });
    S.NEY = CH10.poly(ctx.scene, ['N', 'E', 'Y'].map((id) => ({ id, p: neyPt(id) })), { nameSize: sz, sides: { NE: { ticks: 2 }, EY: { ticks: 2 }, YN: { ticks: 2 } } });
    await ctx.play(AnimGroup([S.CAG.show(), S.NEY.show()]));
    const r = ctx.narrow ? 18 : 22, lab = '60^\\circ';
    // every corner gets an arc; only the top corners carry the "60°" (three labels inside a small triangle pile up at its middle)
    const at = (v) => ({ color: K.text, radius: r, label: v === 'G' || v === 'Y' ? lab : '' });
    S.eqArcs = [...['C', 'A', 'G'].map((v) => S.CAG.mark(v, at(v))), ...['N', 'E', 'Y'].map((v) => S.NEY.mark(v, at(v)))];
    for (const m of S.eqArcs) m.set({ size: ctx.narrow ? 12 : 14 });
    await ctx.play(LaggedStart(S.eqArcs.map((m) => m.show()), { lagRatio: 0.12 }));
  });

  const EQ_TODO = (n) => `sizes tried: ${Math.min(n, 2)} of 2`;
  beat('equi-drag', {
    learn: 'Drag the white dot at E to resize △NEY. As it changes size, do the three side ratios stay equal to each other?',
    teach: 'Drag the white dot at E, twice.',
    ask: 'As △NEY changes size, what happens to CA/NE, AG/EY and GC/YN?',
    answer: 'They change together and stay equal to each other, and every angle stays 60°: any two equilateral triangles are similar.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const n = ctx.narrow, rat = () => 2 / S.eq.s;
    // △NEY gets too small for a label at its top, so its 60° goes; △CAG keeps its own (it does not change size)
    for (const m of S.eqArcs.slice(3)) m.set({ label: '' });
    // each value is a full-size fraction, as large as the ratio it belongs to
    const big = () => CH10.ratioTex(rat()).replace('\\tfrac', '\\dfrac');
    const ro = (S.ro = CH10.readout(ctx.scene, [
      { id: 'a', tex: '\\dfrac{CA}{NE}', value: big },
      { id: 'b', tex: '\\dfrac{AG}{EY}', value: big },
      { id: 'c', tex: '\\dfrac{GC}{YN}', value: big },
    ], { size: n ? 16 : 19, place: n ? 'top' : 'right' }));
    const sizes = new Set();
    S.counter = T(EQ_TODO(0), counterAt(ctx), { size: n ? 14 : 16, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, eqBox(ctx), ins(ro.inset(), counterIns(ctx)), 0.8), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    const proj = CH10.onSegment([SM.NE_RANGE[0], -1], [SM.NE_RANGE[1], -1], { snapT: 0.125 });
    const h = (S.hE = CH10.handle(ctx.scene, neyPt('E')(), { id: 'E', project: proj, valueText: (p) => `side NE is ${CH10.num(p[0], { dp: 1 })} units` }));
    const finish = () => {
      S.counter.setContent(EQ_TODO(sizes.size));
      if (sizes.size >= 2) {
        try { ctx.say('Each ratio is 2 over NE, as each triangle\'s sides are all equal, so the three stay equal. With every angle 60°, they are always similar.', 'The three ratios stay equal.'); } catch (e) { /* moved on */ }
      }
      ctx.store.s = S.eq.s; ctx.store.sizes = [...sizes];
      ctx.poke();
    };
    h.on('change', (v) => { S.eq.s = v.p[0]; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved) sizes.add(Math.round(S.eq.s * 100));
      finish();
    });
    if (ctx.rebuilding) {
      if (ctx.store.s !== undefined) { S.eq.s = ctx.store.s; h.setDraft(neyPt('E')()); }
      for (const x of ctx.store.sizes || []) sizes.add(x);
      S.counter.setContent(EQ_TODO(sizes.size));
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: () => sizes.size >= 2, progress: () => sizes.size });
    h.lock();
    await moveOn(ctx);
  });

  beat('squares', {
    learn: 'So all equilateral triangles are similar. For the same reason all squares are similar: right angles, and all four sides in one ratio.',
    teach: 'Watch the big square resize.',
    ask: 'Why are any two squares similar?',
    answer: 'All their angles are right angles, so matching angles are equal; and all four sides of each are equal, so every side ratio is the same.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.ro.hide(), fadeOf([S.hE.mobs, S.counter], 0.4)]));
    const Q = ctx.narrow ? SM.SQUARES_NARROW : SM.SQUARES, n = ctx.narrow;
    // the big square's side S.sq.s runs 3 → 1.6 → 3 (it stays the bigger one); its corners, side label, right-angle marks and the
    // ratio follow it
    S.sq = { s: Q.big.s };
    const corner = (k, i) => (k === 'big' ? () => SM.square({ at: Q.big.at, s: S.sq.s })[i] : SM.square(Q.small)[i]);
    S.sqs = ['small', 'big'].map((k) => CH10.poly(ctx.scene, [0, 1, 2, 3].map((i) => ({ id: `${k}${i}`, p: corner(k, i), name: false })),
      { names: false, sides: { [`${k}0${k}1`]: { label: k === 'big' ? () => CH10.num(S.sq.s, { dp: 1 }) : CH10.num(Q.small.s) } } }));
    const ro = (S.sqRo = CH10.readout(ctx.scene, [
      { id: 'r', tex: '\\dfrac{\\text{small side}}{\\text{big side}}', value: () => 1.5 / S.sq.s, dp: 2 },
    ], { size: n ? 15 : 18, place: n ? 'top' : 'right' }));
    await ctx.play(cam(ctx, n ? SM.SQ_BOX_NARROW : SM.SQ_BOX, ro.inset(), 0.8));
    await ctx.play(AnimGroup(S.sqs.map((q) => q.show())));
    const marks = S.sqs.flatMap((q, j) => [0, 1, 2, 3].map((i) => q.mark(`${j ? 'big' : 'small'}${i}`, { color: K.text, radius: 10 })));
    await ctx.play(AnimGroup([LaggedStart(marks.map((m) => m.show()), { lagRatio: 0.1 }), ro.show()]));
    await ctx.play(E.tween(S.sq, { s: 1.6 }, { runTime: 1.6 }));
    await ctx.play(E.tween(S.sq, { s: Q.big.s }, { runTime: 1.6 }));
  });

  // ================================================================== your turn: the framed photo
  beat('frame', {
    learn: 'A photo 36 by 28 millimeters sits in a frame that is 6 millimeters wide all the way around.',
    teach: 'Read the photo\'s size and the frame\'s width.',
    ask: 'How big is the photo, and how wide is the frame?',
    answer: 'The photo is 36 mm by 28 mm; the frame is 6 mm wide on every side.',
  }, async (ctx) => {
    paint(ctx, [TP('36'), TP('28')]);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, frBox(ctx), frIns(ctx));
    S.fr = FIG.frame(ctx, SM);
    await ctx.play(S.fr.showPhoto());
    await ctx.play(S.fr.showFrame());
  });

  beat('frame-outside', {
    learn: 'The frame adds 6 millimeters on both ends: 36 + 6 + 6 = 48 wide and 28 + 6 + 6 = 40 tall.',
    teach: 'Watch the frame\'s outside light up.',
    ask: 'How big is the frame\'s outside?',
    answer: '36 + 6 + 6 = 48 mm wide and 28 + 6 + 6 = 40 mm tall.',
  }, async (ctx) => {
    paint(ctx, [TG('48'), TG('40')]);
    ctx.say();
    await ctx.play(S.fr.showOutside());
  });

  // on a phone the labels beside the frame (6 mm on the left; 40 mm, then ≈37.3 mm, on the right) need room inside the side zones
  const frIns = (ctx, more = 0) => (ctx.narrow ? { left: 14 * ctx.uiScale, right: (18 + more) * ctx.uiScale } : {});
  const frBox = (ctx) => (ctx.narrow ? SM.FRAME_BOX_NARROW : SM.FRAME_BOX);
  const YT_OPTS = [{ id: 'yesangles', text: 'Yes: all the angles are right' }, { id: 'yeseven', text: 'Yes: the border is equal all around' }, { id: 'no', text: 'No' }];
  const YT_SAY = {
    no: ['Right, no. The widths give $\\tfrac{48}{36} = \\tfrac{4}{3}$, but the heights give $\\tfrac{40}{28} = \\tfrac{10}{7}$. The angles match; the sides aren\'t proportional.', [TG('48'), TG('40')]],
    yeseven: ['An even border adds the same 12 millimeters to the width and the height. Adding doesn\'t keep a ratio; multiplying does.', []],
    yesangles: ['Equal angles are only half of the definition. The sides must be proportional too: $\\tfrac{48}{36} = \\tfrac{4}{3}$ but $\\tfrac{40}{28} = \\tfrac{10}{7}$.', [TG('48'), TG('40')]],
  };
  beat('your-turn', {
    learn: 'Your turn: is the frame\'s outside rectangle similar to the photo?',
    teach: 'Tap one of the three answers below.',
    ask: 'A 36-by-28 mm photo sits in a frame 6 mm wide, so the outside is 48 by 40 mm. Is the outside similar to the photo?',
    answer: 'No: the angles are all right angles, but 48/36 = 4/3 while 40/28 = 10/7, so the sides are not proportional.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    await ctx.play(cam(ctx, frBox(ctx), ins(frIns(ctx), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    const a = YT_SAY[g] || YT_SAY.no;
    paint(ctx, a[1]);
    ctx.say(a[0], 'No: the sides aren\'t proportional.');
    await ctx.play(w.reveal('no'));
    // the widths pulse together, then the heights: the two ratios the answer compares
    const L = S.fr.labels;
    await ctx.play(Succession([Indicate([L.ow, L.pw], { scale: 1.3, runTime: 0.9 }), Indicate([L.oh, L.ph], { scale: 1.3, runTime: 0.9 })]));
  });

  beat('your-turn-why', {
    learn: 'Grow the photo evenly to 48 wide, that is $\\tfrac{4}{3}$ as wide: its height becomes $\\tfrac{4}{3}$ of 28, about 37.3, not 40.',
    teach: 'Watch the photo grow to the frame\'s width.',
    ask: 'Why doesn\'t an even border keep the photo\'s shape?',
    answer: 'Grown evenly to 48 mm wide, the photo is only about 37.3 mm tall; the border adds the same 12 mm to both sides instead of multiplying them, so 48/36 ≠ 40/28.',
  }, async (ctx) => {
    paint(ctx, [TG('48'), TP('28'), TG('40')]);
    ctx.say();
    await ctx.play(S.opts.hide());
    const eq = (S.eqs = eqsOf(ctx, { maxNarrow: 2 }));
    await ctx.play(cam(ctx, frBox(ctx), ins(frIns(ctx, 18), eq.inset()), 0.6));
    // a blue copy of the photo slides to the outside's corner and grows evenly until it is as wide as the outside
    const Fr = SM.FRAME, [ox0, oy0] = Fr.outside, g = { t: 0, k: 1 };
    const rect = () => {
      const x0 = g.t * ox0, y0 = g.t * oy0;
      return [x0, y0, x0 + 9 * g.k, y0 + 7 * g.k];
    };
    S.grown = FIG.rect(rect, { stroke: K.truth, width: 2.5, z: 10 });
    const u = ctx.uiScale;
    S.grownLab = wlab(FIG.side('\\approx 37.3', ctx.narrow), [Fr.outside[0] + 12, Fr.outside[1] + 7 * SM.GROWN.k / 2 + 0.2], { align: 'left', dx: (ctx.narrow ? 5 : 8) * u, color: K.truth, size: ctx.narrow ? 13 : 16 });
    await ctx.play(Create(S.grown, { runTime: 0.6 }));
    await ctx.play(E.tween(g, { t: 1 }, { runTime: 0.9 }));
    await ctx.play(E.tween(g, { k: SM.GROWN.k }, { runTime: 1.6 }));
    // the gold 40 mm moves up beside the outside's top corner, making room for the blue ≈37.3 at the grown photo's mid-height
    const oh = S.fr.labels.oh, mv = { t: 0 }, [, , ox1, oy1] = Fr.outside, midY = (oy0 + oy1) / 2, topY = oy1 - (ctx.narrow ? 1.3 : 0.6);
    oh.at = () => [ox1, midY + (topY - midY) * mv.t];
    await ctx.play(E.tween(mv, { t: 1 }, { runTime: 0.6 }));
    await ctx.play(Write(S.grownLab, { runTime: 0.5 }));
    const w = `\\dfrac{${gold('48')}}{${pink('36')}}`, h = `\\dfrac{${gold('40')}}{${pink('28')}}`;
    await ctx.play(eq.add(`${w} \\ne ${h}`, { id: 'y' }).anim);
    await ctx.wait(0.3);
    // the line stays; each side's value slides in beside it
    await ctx.play(eq.replace('y', `${w} = \\dfrac{4}{3} \\ne \\dfrac{10}{7} = ${h}`, { runTime: 1.3 }));
  });

  // ================================================================== back to the poster (hook resolved)
  const RES = { man: [-22, 0], h: 64, poster: [2, 14, 29, 50], box: [-28, -3, 33, 67] };
  beat('resolve', {
    learn: 'Back to the poster: 27 by 36 has the photo\'s right angles and sides 9 times as long. So the poster is similar to the photo.',
    teach: 'Watch the poster return.',
    ask: 'Why is the 27-by-36 poster similar to the 3-by-4 photo?',
    answer: 'Matching angles are equal (all right angles) and matching sides are proportional (3/27 = 4/36 = 1/9).',
  }, async (ctx) => {
    paint(ctx, [TG('27'), TG('36'), TT('9')]);
    await wipe(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, RES.box, ins(eq.inset(), ctx.narrow ? { right: 44 * ctx.uiScale } : {})); // room for "36 in" on a phone
    const man = FIG.man(ctx, RES.man, RES.h);
    const hd = man.hand, small = () => [hd[0] - 0.5, hd[1] - 0.6, hd[0] + 2.5, hd[1] + 3.4];
    const ph = FIG.rect(small, { stroke: K.pink, width: 2, z: 9 });
    const [x0, y0, x1, y1] = RES.poster;
    const poster = FIG.rect(() => RES.poster, { stroke: K.gold, width: 2.5, z: 7 });
    const sk = FIG.sketch(() => RES.poster);
    const u = ctx.uiScale, sz = ctx.narrow ? 14 : 16;
    const wl = wlab('27\\text{ in}', [(x0 + x1) / 2, y0], { valign: 'top', dy: 7 * u, color: K.gold, size: sz });
    const hl = wlab('36\\text{ in}', [x1, (y0 + y1) / 2], { align: 'left', dx: 8 * u, color: K.gold, size: sz });
    const sqs = FIG.rectSquares(ctx, () => RES.poster, { rpx: 10, color: K.text });
    const floor = Line([RES.box[0] + 1, 0], [RES.box[2] - 1, 0], { stroke: K.dim, width: 1.5, z: 4 });
    // the teal scale tag between the small photo and the poster
    const tag = wlab('\\times 9', [(hd[0] + 2.5 + x0) / 2, hd[1] + 1.4], { color: K.teal, size: sz });
    S.res = [man.mobs, ph, poster, sk.mobs, wl, hl, sqs.map((m) => m.mobs), floor, tag];
    await ctx.play(AnimGroup([Create(floor, { runTime: 0.6 }), man.show()]));
    await ctx.play(Create(ph, { runTime: 0.5 }));
    await ctx.play(AnimGroup([Create(poster, { runTime: 1 }), Write(wl, { runTime: 0.6 }), Write(hl, { runTime: 0.6 }), Write(tag, { runTime: 0.6 })]));
    await ctx.play(sk.show(0.6));
    await ctx.play(LaggedStart(sqs.map((m) => m.show()), { lagRatio: 0.2 }));
    await ctx.play(eq.add('\\text{angles equal } \\checkmark', { id: 'a' }).anim);
    await ctx.play(eq.add(`\\text{sides proportional: } \\tfrac{${pink('3')}}{${gold('27')}} = \\tfrac{${pink('4')}}{${gold('36')}} \\;\\checkmark`, { id: 's' }).anim);
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    '\\text{Similar polygons: matching angles equal, matching sides proportional}',
    '\\triangle ABC \\sim \\triangle EFD\\text{: the letter order pairs the corners}',
    '\\text{Congruent means similar with ratio } 1',
  ];
  // on a phone the long lines break short, so all three can share one large size
  const KEEP_NARROW = [
    '\\begin{aligned}&\\text{Similar polygons:}\\\\ &\\text{matching angles equal,}\\\\ &\\text{matching sides proportional}\\end{aligned}',
    '\\begin{aligned}&\\triangle ABC \\sim \\triangle EFD\\text{: the letter}\\\\ &\\text{order pairs the corners}\\end{aligned}',
    '\\begin{aligned}&\\text{Congruent means similar}\\\\ &\\text{with ratio } 1\\end{aligned}',
  ];
  beat('takeaway', {
    learn: 'Keep these: similar polygons have equal matching angles and proportional matching sides; the letter order says which match.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'Similar polygons have equal corresponding angles and proportional corresponding sides; the letter order of a similarity pairs the corners; congruent means similar with ratio 1.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, u = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * u : Math.min(avail - 80 * u, 760 * u);
    const left = n ? i.left + 8 * u : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * u, base = n ? 19 : 25;
    const keep = n ? KEEP_NARROW : KEEP;
    // one size for all three lines: the largest at which every line fits (the phone's lines are broken short, so it stays large)
    const fit = keep.map((s) => { const m = W.measure(s, { tex: true, size: base * u }); return m.w > width - numW ? base * (width - numW) / m.w : base; });
    const size = Math.min(...fit), sizes = keep.map(() => size);
    const hs = keep.map((s, k) => W.measure(s, { tex: true, size: sizes[k] * u }).h);
    const gap = (n ? 16 : 20) * u;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (keep.length - 1);
    let y = Math.max(i.top + 10 * u, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = keep.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y + hs[k] / 2], { align: 'left', size: base - 2, color: K.muted }),
        new Label(s, { space: 'hud', at: [left + numW, y + hs[k] / 2], align: 'left', size: sizes[k], color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: measuring one of the tallest trees on Earth with nothing but a small mirror laid on the ground.',
    teach: 'Next: The A.A. Similarity Theorem',
    ask: 'How could a small mirror help to measure a very tall tree?',
    answer: 'The next lesson shows that two triangles with two pairs of equal angles are similar, which turns the mirror into a measuring tool.',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const R = (S.tree = FIG.redwood(ctx));
    camNow(ctx, R.box);
    await ctx.play(R.show());
  });

  root.LESSON = { title: 'Similar Polygons', beats, tint: [] };
})(window);
