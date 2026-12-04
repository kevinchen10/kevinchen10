// "The Protractor Postulate": the opening quote, then 13 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (landing) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Colors: ray coordinates teal, angle measures gold, the plane's altitude periwinkle, protractor bands grey, rays white;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, tween } = E;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', meas: '#f0ac5f', alt: '#8c93f5', guess: '#ffff00', truth: '#58c4dd' };
  const RAD = Math.PI / 180;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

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
  // Maths beside a figure: a column on the right of a wide stage, rows at the top of a narrow one (or when `top` asks for it).
  const sideW = (ctx) => Math.min(ctx.size.w * 0.36, 340 * ctx.uiScale);
  const hudPos = (ctx, k = 0, top = false, rows = 2) => {
    if (ctx.narrow || top) return [centerX(ctx), rowY(ctx, k)];
    const edge = ctx.size.w - ctx.insets.right, y0 = ctx.insets.top + (ctx.size.h - ctx.insets.top - ctx.insets.bottom) / 2;
    return [edge - sideW(ctx) / 2 - 6, y0 + (k - (rows - 1) / 2) * 40 * ctx.uiScale];
  };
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
  // one HUD line of maths in the top row; the previous line fades as the new one writes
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
    if (v.some((x) => Math.abs(x - m.coordNum) < 0.5)) m.vis = 0;
  }));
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
    const note = new Label('\\text{not to scale}', { at: [-2.4, 2.4], size: n ? 13 : 15, color: K.muted, z: 25 });
    return { pl, ground, strip, path, plane, arc, brace, braceLab, note };
  }

  // the altitude line of the held guess: feet f sits at x = -10 + 0.002 f
  const altLine = (ctx, y, id) => NL.line(ctx.scene, { y, at: -10, unit: 0.002, span: [0, 6000], id,
    ticks: { every: 500, label: ctx.narrow ? [0, 2000, 4000, 6000] : [0, 1000, 2000, 3000, 4000, 5000, 6000] } });
  const feetWord = (ctx, y) => new Label('\\text{feet}', { at: [2.0, y], dy: -26 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.muted, z: 25 });

  // ================================================================== 2 landing
  beat('landing', {
    learn: 'On its final approach, a big jet glides down a 3° path for four miles. How high is it when that glide begins?',
    teach: 'A plane landing at 3°.',
    ask: 'Where is the 3° angle in the picture?',
    answer: 'At the touchdown point, between the ground and the plane’s straight path down.',
  }, async (ctx) => {
    reset();
    ctx.say();
    ctx.frameNow(LAND_TOP(ctx), { pad: pad(ctx) });
    const L = (S.land = landing(ctx));
    dyn(L.ground, L.strip, L.path, L.plane, L.arc, L.brace, L.braceLab, L.note);
    await ctx.play(LaggedStart([Create(L.ground, { runTime: 0.9 }), Create(L.strip, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([Create(L.path, { runTime: 1 }), FadeIn(L.plane, { runTime: 0.8 })]));
    // the plane glides in to touchdown, then the replay rewinds it to four miles out
    await ctx.play(tween(L.pl, { x: 0, y: LIFT }, { runTime: 3.4, rateFunc: E.rate.linear }));
    await ctx.wait(0.3);
    await ctx.play(tween(L.pl, { x: FAR.x, y: FAR.y }, { runTime: 1.2 }));
    await ctx.play(AnimGroup([L.arc.show(), Write(L.note, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Create(L.brace, { runTime: 0.8 }), Write(L.braceLab, { runTime: 0.9 })]));
  });

  // ================================================================== 3 how-high
  beat('how-high', {
    learn: 'Four miles out, how high is the plane, in feet? A mile is 5,280 feet. Drag the marker to your guess.',
    teach: 'Drag the marker to your guess.',
    ask: 'Estimate the plane’s altitude four miles before touchdown.',
    answer: 'Any estimate for now; the lesson ends by measuring it (about 1,100 feet).',
  }, async (ctx) => {
    ctx.say();
    const nl = (S.alt = altLine(ctx, altY(ctx), 'alt'));
    const feet = feetWord(ctx, altY(ctx));
    dyn(feet);
    await ctx.play(AnimGroup([ctx.frame(LAND_ALL(ctx), { runTime: 1.2, pad: pad(ctx) }), nl.show()]));
    await ctx.play(Write(feet, { runTime: 0.6 }));
    const w = nl.marker({ id: 'how', range: [0, 6000], snap: 100, start: 3000, label: 'Your guess for the height in feet: slide along the line' });
    S.how = await ctx.ask(w, { default: 1100 });
    ctx.say('Hold on to your guess. To check it, we need to measure angles, and that story starts 4,000 years ago.', 'Your guess, kept for later.');
  });

  // ================================================================== 4 degree
  const RING = [-4.7, -4.7, 4.7, 4.7];
  beat('degree', {
    learn: 'Over 4,000 years ago, the Babylonians split a full turn into 360 equal angles, degrees. With 36 rays, neighbors are 10° apart.',
    teach: 'A full turn: 360 degrees.',
    ask: 'How many degrees apart are 36 evenly spaced rays?',
    answer: '360 ÷ 36 = 10°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow;
    ctx.frameNow(RING, { pad: pad(ctx) });
    S.O = whiteDot(O);
    S.r36 = Array.from({ length: 36 }, (_, k) => Line(O, polar(O, 3.2, 10 * k), { stroke: K.muted, width: 1.5, z: 4 }));
    dyn(S.O, S.r36);
    await ctx.play(AnimGroup([FadeIn(S.O, { runTime: 0.4 }), LaggedStart(S.r36.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.06 })]));
    await ctx.wait(0.3);
    // one gap, 10 degrees, splits into ten thinner gaps; one of those is a degree
    const w10 = wedge(O, 20, 30, 0, 3.2, { opacity: 0.3 });
    const l10 = new Label('10^{\\circ}', { at: polar(O, 3.65, 25), size: n ? 17 : 20, color: K.meas, z: 25 });
    dyn(w10, l10);
    await ctx.play(AnimGroup([FadeIn(w10, { runTime: 0.7 }), Write(l10, { runTime: 0.7 })]));
    await ctx.wait(0.3);
    const thin = Array.from({ length: 9 }, (_, k) => Line(O, polar(O, 3.2, 21 + k), { stroke: K.muted, width: 1, z: 4 }));
    dyn(thin);
    await ctx.play(AnimGroup([FadeOut(l10, { runTime: 0.4 }), LaggedStart(thin.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.15 })]));
    const w1 = wedge(O, 20, 21, 0, 3.2, { opacity: 0.9 });
    const l1 = new Label('1^{\\circ}', { at: polar(O, 3.65, 20.5), size: n ? 17 : 20, color: K.meas, z: 25 });
    dyn(w1, l1);
    await ctx.play(AnimGroup([FadeOut(w10, { runTime: 0.5 }), FadeIn(w1, { runTime: 0.6 }), Write(l1, { runTime: 0.7 })]));
    await ctx.wait(0.5);
    // the tiny gaps go; the 36 rays carry numbers round a ring: a circular protractor
    await ctx.play(AnimGroup([FadeOut([...thin, w1, l1], { runTime: 0.6 })]));
    S.prot = AN.protractor(ctx.scene, { at: O, kind: 'full', r: 4, base: -30, dir: 1, ticks: { every: 10, minor: 1, label: lstep(ctx.scene.cam.s) }, id: 'ring' });
    dyn(S.prot.mobs);
    await ctx.play(S.prot.show({ runTime: 1.8 }));
  });

  // ================================================================== 5 aob
  const RING5 = [-4.95, -4.95, 4.95, 4.95];
  const AOB = { B: 50, A: 160 };       // coordinates of OB and OA
  const BASE0 = -30;                   // the ring's coordinate 0 lies at heading -30
  beat('aob', {
    learn: 'Ray OB is on 50 and ray OA on 160. What is the measure of ∠AOB? Tap your answer.',
    teach: 'Tap the size of angle AOB.',
    ask: 'Find ∡AOB. What are the numbers 50 and 160 called?',
    answer: '∡AOB = 160 − 50 = 110°. The numbers are the coordinates of the rays.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    const w = (S.opts = options(ctx, [{ id: 'd50', text: '50°' }, { id: 'd110', text: '110°' }, { id: 'd160', text: '160°' }, { id: 'd250', text: '250°' }], { layout: 'row' }));
    const ins = merge(w.inset(), sideIns(ctx, 66));
    S.fan = AN.fan(ctx.scene, { at: O, name: 'O', len: 4.3, numbering: S.prot.numbering, rays: [
      { id: 'B', deg: BASE0 + AOB.B, name: 'B', at: 4.6 }, { id: 'A', deg: BASE0 + AOB.A, name: 'A', at: 4.6 }] });
    S.ro = S.prot.readout(S.fan, ['B', 'A'], { color: K.coord });
    mute(S.prot, S.ro);
    dyn(S.fan.mobs, S.ro);
    await ctx.play(ctx.frame(RING5, { insets: ins, pad: pad(ctx), runTime: 1 }));
    await ctx.play(S.fan.show({ lag: 0.4 }));
    await ctx.play(AnimGroup([S.ro.show(), w.show()]));
    const g = await ctx.ask(w, { default: 'd110' });
    ctx.say(g === 'd110' ? '110°: from 50 to 160 is eleven 10° steps. The rays’ numbers are their coordinates; subtract them: 160 − 50 = 110.'
      : g === 'd160' ? '160 only says where ray OA is. The angle runs from 50 to 160: 160 − 50 = 110°. Subtract the coordinates.'
        : g === 'd50' ? '50 only says where ray OB is. The angle runs from 50 to 160: 160 − 50 = 110°. Subtract the coordinates.'
          : '250° is the long way round. An angle here is the short way, never more than 180°: 160 − 50 = 110°.', 'From 50 to 160.');
    await ctx.play(w.reveal('d110'));
    // a gold arc sweeps from OB to OA while the measure counts through the 10-degree steps
    await ctx.play(S.fan.add({ id: 'sw', deg: BASE0 + AOB.B, color: K.meas, width: 2.5, arrow: false, len: 3.4 }));
    S.arc = S.fan.arc('B', 'sw', { label: (m) => `${Math.round(m / 10) * 10}^{\\circ}`, color: K.meas, rpx: 32, fill: 0.16, size: ctx.narrow ? 16 : 18, labelGap: 4 });
    dyn(S.arc, S.arc.parts.wedge, S.arc.parts.label);
    await ctx.play(S.arc.show({ runTime: 0.3 }));
    await ctx.play(S.fan.turn('sw', BASE0 + AOB.A, { runTime: 2.6, rateFunc: E.rate.linear }));
    S.arc.set({ label: 'measure' });
    await ctx.play(S.fan.remove('sw'));
    const eq = `${gd('\\underbrace{\\measuredangle AOB}_{\\text{the measure of }\\angle AOB}')}=${co('\\underbrace{160-50}_{\\text{coordinates}}')}=${gd('\\underbrace{110^{\\circ}}_{\\text{measure}}')}`;
    await sayLine(ctx, eq, { size: 20, dy: 6 });
  });

  // ================================================================== 6 turn
  const HALF = [-4.9, -3.3, 4.9, 4.9];
  beat('turn', {
    learn: 'Half a protractor is enough, its center on the vertex. Turn it to three different places and watch the two coordinates.',
    teach: 'Turn the protractor to three places.',
    ask: 'Does turning the protractor change ∡AOB?',
    answer: 'No. The coordinates change (150 and 40, 170 and 60, …) but their difference is always 110°.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    S.places = new Set();
    const gone = kids(S.arc, S.arc.parts.wedge, S.arc.parts.label, ...S.r36, ...S.prot.mobs, S.ro, S.line);
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    const fr = ctx.frame(HALF, { insets: sideIns(ctx, 64), pad: pad(ctx), runTime: 1.1 });
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.8 }), boxes, fr].filter(Boolean)));
    S.half = AN.protractor(ctx.scene, { fan: S.fan, kind: 'half', r: 4, base: BASE0, ticks: { every: 10, minor: 1, label: lstep(fr.target.s) }, id: 'half' });
    S.ro = S.half.readout(S.fan, ['B', 'A'], { color: K.coord });
    mute(S.half, S.ro);
    dyn(S.half.mobs, S.ro);
    // the gold line follows the readouts live
    const live = (S.live = M('', hudPos(ctx, 0, false, 2), { size: n ? 18 : 21 }));
    let lastTex = '';
    live.addUpdater(() => {
      const v = S.ro.values(), tex = `${co(String(v.A))}-${co(String(v.B))}=${gd(`${Math.round(Math.abs(v.A - v.B) * 100) / 100}^{\\circ}`)}`;
      if (tex !== lastTex) { lastTex = tex; live.setContent(tex); }
    });
    const count = (S.count = T('turns 0 of 3', hudPos(ctx, 1, false, 2), { size: n ? 14 : 15, color: K.muted }));
    dyn(live, count);
    await ctx.play(S.half.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([S.ro.show(), Write(live, { runTime: 0.8 }), Write(count, { runTime: 0.5 })]));
    await ctx.play(Indicate(S.half.mobs[0], { scale: 1.04, runTime: 0.8 }));
    const rot = S.half.rotate({ snap: 5, bounds: [-50, 20], label: 'Protractor: drag it round', onRelease: (s) => {
      if (s.base === BASE0 || S.places.has(s.base)) return;
      S.places.add(s.base);
      const k = S.places.size, v = S.ro.values();
      count.setContent(`turns ${k} of 3`);
      if (k < 3) ctx.say(`Now ${v.A} and ${v.B}: still ${v.A} − ${v.B} = 110. Turn it again.`, `Turn it ${3 - k} more time${3 - k === 1 ? '' : 's'}.`);
      else ctx.say('Three places, three pairs of coordinates, one measure: 110°. Tap the arrow to continue.', 'Three places. Continue.');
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

  // ================================================================== 7 postulate
  // a small picture for each line of the postulate, drawn in HUD pixels in a 48 x 30 box whose top-left is (x, y)
  function icon(kind, x, y, ctx) {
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
  beat('postulate', {
    learn: 'The Protractor Postulate: the rays of a half-turn get numbers 0 to 180, one each, and an angle’s measure is |a − b|.',
    teach: 'The Protractor Postulate.',
    ask: 'State the Protractor Postulate in your own words. Find ∡COD for coordinates 20 and 90.',
    answer: 'Number the rays of a half-turn 0 to 180, one number per ray and one ray per number; then every pair of rays has exactly one measure, |a − b|. ∡COD = |20\u00a0−\u00a090| = 70°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow, size = n ? 15 : 18;
    const iw = 58 * ui, tw = Math.min(stageW(ctx) - iw, 460 * ui);
    const rows = [
      { kind: 'ray', text: 'Every ray gets exactly one number.' },
      { kind: 'half', text: 'Every number from 0 to 180 gets exactly one ray.' },
      { kind: 'pair', text: 'Every pair of rays gets exactly one measure.' },
      { kind: null, tex: `${gd('\\measuredangle AOB')}=|${co('a')}-${co('b')}|` },
      { kind: 'ruler', tex: '\\text{last chapter: }AB=|a-b|', muted: true },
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
        group.push(M(r.tex, [left + iw + 4, yc], { size: n ? 16 : 19, color: K.muted, align: 'left' }));
      } else {
        if (r.kind) group.push(...icon(r.kind, left, yc - 15, ctx));
        if (r.text) group.push(T(r.text, [left + iw, yc], { size, width: tw, align: 'left' }));
        else group.push(M(r.tex, [left + iw, yc], { size: n ? 19 : 23, align: 'left' }));
      }
      made.push(group);
      y += r.h;
    }
    dyn(made);
    for (let i = 0; i < made.length; i++) {
      await ctx.play(LaggedStart(made[i].map((m) => (m instanceof Label ? Write(m, { runTime: 0.9 }) : Create(m, { runTime: 0.6 }))), { lagRatio: 0.2 }));
      await ctx.wait(i < 3 ? 0.5 : 0.3);
    }
    await ctx.wait(0.6);
    // a second angle on the protractor
    ctx.say('It’s the Ruler Postulate again, bent round a circle. The absolute value keeps it positive: |20 − 90| = 70°.', 'The postulate, at work.');
    await ctx.play(FadeOut(made, { runTime: 0.7 }));
    S.dyn = [];
    ctx.frameNow(HALF_UP, { insets: sideIns(ctx, 64), pad: pad(ctx) });
    S.f2 = AN.fan(ctx.scene, { at: O, name: 'O', len: 4.3, numbering: { base: 0, dir: 1 }, rays: [{ id: 'C', coord: 20, name: 'C', at: 4.5 }, { id: 'D', coord: 90, name: 'D', at: 4.75 }] });
    S.p0 = AN.protractor(ctx.scene, { fan: S.f2, kind: 'half', r: 4, base: 0, ticks: { every: 10, minor: 1, label: lstep(ctx.scene.cam.s) }, id: 'p0' });
    S.ro2 = S.p0.readout(S.f2, ['C', 'D'], { color: K.coord });
    mute(S.p0, S.ro2);
    S.arc2 = S.f2.arc('C', 'D', { label: 'measure', color: K.meas, rpx: n ? 38 : 56, fill: 0.16, size: n ? 17 : 20, labelGap: n ? 2 : 14 });
    dyn(S.f2.mobs, S.p0.mobs, S.ro2, S.arc2, S.arc2.parts.wedge, S.arc2.parts.label);
    await ctx.play(S.p0.show({ runTime: 1.2 }));
    await ctx.play(S.f2.show({ lag: 0.4 }));
    await ctx.play(AnimGroup([S.ro2.show(), S.arc2.show()]));
    await sayLine(ctx, `${gd('\\measuredangle COD')}=|${co('20')}-${co('90')}|=|{-70}|=${gd('70^{\\circ}')}`, { size: 21 });
  });
  const HALF_UP = [-4.75, -0.9, 4.75, 5.0];

  // ================================================================== 8 longer
  const VX = [-6, -1], VY = [2, -1];
  const LONGER = [-7, -2.3, 7.4, 4.4];
  beat('longer', {
    learn: 'A friend says ∠X is larger than ∠Y. Is the friend right? Tap the larger angle.',
    teach: 'Tap the larger angle.',
    ask: 'Why might someone think ∠X is larger? How would you set them straight?',
    answer: 'Its sides are drawn longer. But an angle’s sides are rays, which never end; its size is its measure. ∡X = 40° and ∡Y = 55°, so ∠Y is larger.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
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
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'Y' });
    ctx.say(g === 'Y' ? '∠Y: 55° against 40°. ∠X only looks bigger because its sides are drawn longer. Sides are rays; they never end.'
      : '∠X’s sides are drawn longer, but sides are rays with no end. The protractor says ∡X = 40° and ∡Y = 55°.', 'Both angles, measured.');
    await ctx.play(w.reveal('Y'));
    // one protractor slides from angle to angle
    const tipFns = { x: [polar(VX, 1, 5), polar(VX, 1, 45)], y: [polar(VY, 1, 25), polar(VY, 1, 80)] };
    void tipFns;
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
    // the sides trade lengths; both measures stay
    await ctx.play(tween(Ls, { x: 2.2, y: 5 }, { runTime: 2 }));
  });

  // ================================================================== 9 kinds
  beat('kinds', {
    learn: 'Angles are named by size: under 90°, acute; exactly 90°, right; between 90° and 180°, obtuse; exactly 180°, straight.',
    teach: 'Acute, right, obtuse, straight.',
    ask: 'Classify angles of 45°, 90°, 110° and 180°.',
    answer: 'Acute, right, obtuse, straight. (The opposite rays of the last lesson make a straight angle.)',
  }, async (ctx) => {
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
    const words = ['acute', 'right', 'obtuse', 'straight'];
    const px = n ? 18 : 22, gap = 16 * ui;
    if (n) {
      const ws = words.map((t) => W.measure(t, { size: px * ui }).w);
      const total = ws.reduce((x, y) => x + y, 0) + gap * 3;
      let x = centerX(ctx) - total / 2;
      S.words = words.map((t, i) => { const m = T(t, [x + ws[i] / 2, rowY(ctx, 0)], { size: px, color: K.text }); x += ws[i] + gap; return m; });
    } else S.words = words.map((t, i) => T(t, hudPos(ctx, i, false, 4), { size: px + 2, color: K.text }));
    dyn(S.words);
    const leg = (to, k) => ctx.play(S.f3.turn('r', to, { runTime: 1.3, rateFunc: E.rate.linear }));
    await ctx.play(S.pk.show({ runTime: 0.3 }));
    await leg(40);
    await ctx.play(Write(S.words[0], { runTime: 0.6 }));
    await leg(90);
    await ctx.play(Write(S.words[1], { runTime: 0.6 }));
    await leg(140);
    await ctx.play(Write(S.words[2], { runTime: 0.6 }));
    await leg(180);
    await ctx.play(Write(S.words[3], { runTime: 0.6 }));
  });

  // ================================================================== 10 minutes
  beat('minutes', {
    learn: 'Split one degree into 60 equal angles: each is a minute, 1′. Split a minute into 60: a second. So 20.7° = 20°42′.',
    teach: 'Degrees, minutes, seconds.',
    ask: 'Write 20.7° in degrees and minutes.',
    answer: '0.7 × 60 = 42, so 20.7° = 20°42′.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const gone = kids(S.f3.mobs, S.pk, S.pk.parts.wedge, S.pk.parts.label, S.words);
    await ctx.play(FadeOut(gone, { runTime: 0.7 }));
    S.dyn = [...S.p0.mobs];
    const half = (c, h) => [c[0] - h, c[1] - h, c[0] + h, c[1] + h];
    const zopt = { insets: sideIns(ctx, 64), pad: 8 };
    // one degree of the protractor lights gold
    const g1 = wedge(O, 20, 21, 3.0, 4.0, { opacity: 0.8 });
    const t1 = wedge(O, 20, 21, 3.47, 3.53, { opacity: 0.2 });   // the same degree as a small tile that fits the zoom frame
    const l1 = new Label('1^{\\circ}', { at: polar(O, 4.45, 20.5), size: n ? 17 : 20, color: K.meas, z: 25 });
    dyn(g1, l1);
    await ctx.play(AnimGroup([FadeIn(g1, { runTime: 0.6 }), Write(l1, { runTime: 0.6 })]));
    await ctx.wait(0.4);
    // zoom in until the one degree fills the screen; it splits into 60 thin angles
    const P1 = polar(O, 3.5, 20.5);
    dyn(t1);
    await ctx.play(AnimGroup([FadeOut(l1, { runTime: 0.4 }), FadeOut(g1, { runTime: 0.8 }), FadeIn(t1, { runTime: 0.8 }), ctx.frame(half(P1, 0.065), Object.assign({ runTime: 2.2 }, zopt))]));
    const lines1 = Array.from({ length: 59 }, (_, k) => Line(polar(O, 3.47, 20 + (k + 1) / 60), polar(O, 3.53, 20 + (k + 1) / 60), { stroke: K.text, width: 1.5, z: 6 }));
    const edge1 = [20, 21].map((h) => Line(polar(O, 3.47, h), polar(O, 3.53, h), { stroke: K.text, width: 1.5, z: 6 }));
    dyn(lines1, edge1);
    await ctx.play(AnimGroup([FadeIn(edge1, { runTime: 0.4 }), LaggedStart(lines1.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.02 })]));
    await sayLine(ctx, gd("1^{\\circ}=60'"), { size: 22 });
    await ctx.wait(0.4);
    // zoom into one of the 60: it splits into 60 more
    const m0 = 20 + 30 / 60, m1 = 20 + 31 / 60, mid = (m0 + m1) / 2;
    const g2 = wedge(O, m0, m1, 3.47, 3.53, { opacity: 0.2 });
    const t2 = wedge(O, m0, m1, 3.4995, 3.5005, { opacity: 0.2 });
    dyn(g2, t2);
    await ctx.play(FadeIn(g2, { runTime: 0.5 }));
    const P2 = polar(O, 3.5, mid);
    await ctx.play(AnimGroup([FadeOut(kids(t1, lines1, edge1, g2), { runTime: 0.8 }), FadeIn(t2, { runTime: 0.8 }), ctx.frame(half(P2, 0.00105), Object.assign({ runTime: 2.6 }, zopt))]));
    const lines2 = Array.from({ length: 59 }, (_, k) => Line(polar(O, 3.4995, m0 + (k + 1) / 3600), polar(O, 3.5005, m0 + (k + 1) / 3600), { stroke: K.text, width: 1.5, z: 6 }));
    const edge2 = [m0, m1].map((h) => Line(polar(O, 3.4995, h), polar(O, 3.5005, h), { stroke: K.text, width: 1.5, z: 6 }));
    dyn(lines2, edge2);
    await ctx.play(AnimGroup([FadeIn(edge2, { runTime: 0.4 }), LaggedStart(lines2.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.02 })]));
    await sayLine(ctx, gd("1'=60''"), { size: 22 });
    await ctx.wait(0.4);
    // back to the whole protractor, and 20.7 degrees
    const zoomMobs = [...lines1, ...edge1, g1, t1, ...lines2, ...edge2, g2, t2];
    await ctx.play(AnimGroup([FadeOut(kids(zoomMobs), { runTime: 0.6 }), ctx.frame(HALF_UP, { insets: sideIns(ctx, 64), pad: pad(ctx), runTime: 2.2 })]));
    S.dyn = [...S.p0.mobs, S.line].filter(Boolean);
    const g7 = wedge(O, 20, 20.7, 3.55, 4.0, { opacity: 0.95 });
    dyn(g7);
    await sayLine(ctx, gd('20.7^{\\circ}'), { size: 24 });
    await ctx.play(FadeIn(g7, { runTime: 0.6 }));
    await ctx.wait(0.3);
    await sayLine(ctx, gd("0.7\\times60=42'"), { size: 22 });
    await ctx.wait(0.3);
    await sayLine(ctx, gd("20.7^{\\circ}=20^{\\circ}42'"), { size: 24 });
  });

  // ================================================================== 11 your-turn
  const CALC = [-2.5, -3.3, 2.5, 3.3];
  const STRIP = [-5.2, -1.5, 5.2, 1.5];
  beat('your-turn', {
    learn: 'Your turn. Half of 19°: a calculator says 9.5. Write it in degrees and minutes. Tap your answer.',
    teach: 'Your turn: 9.5° in degrees and minutes.',
    ask: 'Write half of 19° in degrees and minutes. What goes wrong with 9°5′?',
    answer: '9.5° = 9°30′, since 0.5 × 60 = 30. 9°5′ treats the decimal as minutes, but a minute is a sixtieth of a degree, not a tenth.',
  }, async (ctx) => {
    await wipe(ctx);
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
    ctx.say(g === 'm30' ? 'Right: half a degree is half of 60 minutes, 30 minutes. 9.5° = 9°30′.'
      : g === 'm5' ? 'The .5 means half a degree, not 5 minutes. Half of 60 minutes is 30, so 9.5° = 9°30′.'
        : 'Minutes come in sixties, not hundreds: 0.5 × 60 = 30. So 9.5° = 9°30′.', 'Half a degree, in minutes.');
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
    await sayLine(ctx, gd("0.5\\times60=30'"), { size: 22, top: true });
    await sayLine(ctx, gd("9.5^{\\circ}=9^{\\circ}30'"), { size: 24, top: true });
  });

  // ================================================================== 12 confess
  beat('confess', {
    learn: 'I have to confess: that landing picture wasn’t drawn at 3°. I drew it at 15° so you could see the plane at all.',
    teach: 'The landing picture, measured.',
    ask: 'At what angle was the first picture really drawn?',
    answer: '15°, five times too steep. A true 3° path is much flatter.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    ctx.frameNow(LAND_TOP(ctx), { pad: pad(ctx) });
    const L = (S.land = landing(ctx, { arcPx: n ? 40 : 0 }));
    L.pl.x = FAR.x; L.pl.y = FAR.y;
    dyn(L.ground, L.strip, L.path, L.plane, L.arc, L.brace, L.braceLab, L.note);
    await ctx.play(LaggedStart([Create(L.ground, { runTime: 0.8 }), Create(L.strip, { runTime: 0.5 }), Create(L.path, { runTime: 0.8 }), FadeIn(L.plane, { runTime: 0.6 }), L.arc.show(), Write(L.note, { runTime: 0.6 }), Create(L.brace, { runTime: 0.6 }), Write(L.braceLab, { runTime: 0.6 })], { lagRatio: 0.25 }));
    await ctx.wait(0.4);
    // a half protractor, its base along the ground, slides onto the touchdown point
    const pr = (S.pr = AN.protractor(ctx.scene, { at: [-5.5, 0], kind: 'half', r: 3.2, base: 180, dir: -1, ticks: { every: 10, minor: 0, label: n ? [0, 90, 180] : 30 }, id: 'land' }));
    const ro = pr.readout(fake({ p: 165 }), ['p'], { color: K.coord });
    dyn(pr.mobs, ro);
    await ctx.play(AnimGroup([FadeOut(L.note, { runTime: 0.5 }), pr.show({ runTime: 1.2 })]));
    await ctx.play(pr.moveTo({ at: Z }, { runTime: 1.8 }));
    // on a phone, zoom onto the touchdown point so the protractor fills the width
    if (n) await ctx.play(ctx.frame([-4.6, -1.2, 3.6, 3.9], { pad: pad(ctx), runTime: 1.2 }));
    // on a phone the 3° label, the teal 15 and a gold 15° inside the ring would all meet in one small wedge:
    // the gold label goes just outside the ring instead, and it replaces the teal reading
    const Rpx = 3.2 * ctx.scene.cam.s;
    const a15 = AN.arc(ctx.scene, Z, [-1, 0], [-1, T15], { color: K.meas, rpx: n ? Math.round(0.6 * Rpx / ui) : 140, label: '15^{\\circ}', size: n ? 18 : 22, labelGap: n ? Math.round(0.72 * Rpx / ui) : 8 });
    dyn(a15, a15.parts.wedge, a15.parts.label);
    await ctx.play(ro.show());
    await ctx.wait(0.3);
    L.arc.set({ color: K.muted });
    await ctx.play(AnimGroup([Indicate(L.arc, { scale: 1.1, runTime: 0.5 }), a15.show(), ...(n ? [ro.hide()] : [])]));
  });

  // ================================================================== 13 resolve
  const SCALE = [-9.7, -2.9, 1.2, 1.9];
  const H3 = 8 * Math.tan(3 * RAD);       // the 3-degree path's height over 4 inches (world units = 2 per inch)
  beat('resolve', {
    learn: 'To scale, 1 inch per mile: draw 3° at touchdown, go out 4 inches, measure up. About 0.21 inch: 0.21 mile, about 1,100 feet.',
    teach: 'The 3° path, drawn to scale.',
    ask: 'How high is the plane four miles before touchdown?',
    answer: 'About 0.21 inch on the drawing, so about 0.21 mile ≈ 0.21 × 5,280 ≈ 1,100 feet.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    const top = { top: Math.ceil(52 * ui) };
    ctx.frameNow(SCALE, { insets: top, pad: pad(ctx) });
    // the ground becomes a ruler in inches, 1 inch for 1 mile, touchdown at 0
    const ruler = NL.line(ctx.scene, { look: 'ruler', y: 0, at: 0, dir: -1, unit: 2, span: [0, 4.5], ticks: { every: 1, label: 1, minor: 0.1 }, id: 'inch' });
    S.ruler = ruler;
    const pr = AN.protractor(ctx.scene, { at: Z, kind: 'half', r: 1.7, base: 180, dir: -1, ticks: { every: 10, minor: 0, label: n ? [0, 90, 180] : 30 }, id: 'scale' });
    const ro = pr.readout(fake({ p: 177 }), ['p'], { color: K.coord });
    const ray = Line(Z, polar(Z, 9.2, 177), { stroke: K.text, width: 2, z: 9 });
    const a3 = AN.arc(ctx.scene, Z, [-1, 0], polar(Z, 1, 177), { color: K.meas, rpx: 54, label: '3^{\\circ}', size: n ? 17 : 20, labelGap: 6 });
    const hseg = Line([-8, 0], [-8, H3], { stroke: K.alt, width: 5, z: 10, cap: 'butt' });
    const note = T('1 inch = 1 mile', [centerX(ctx), rowY(ctx, 0)], { size: n ? 15 : 17, color: K.muted });
    S.line = note;
    dyn(ruler.mobs, pr.mobs, ro, ray, a3, a3.parts.wedge, a3.parts.label, hseg, note);
    await ctx.play(AnimGroup([ruler.show(), Write(note, { runTime: 0.8 })]));
    await ctx.play(pr.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([ro.show(), Create(ray, { runTime: 1.4 })]));
    await ctx.play(a3.show());
    await ctx.play(Create(hseg, { runTime: 0.9 }));
    await ctx.wait(0.3);
    // zoom in; the height swings down to lie along the ruler
    await ctx.play(ctx.frame([-8.9, -1.9, -7.1, 1.0], { insets: top, pad: 8, runTime: 2 }));
    await ctx.play(Transform(hseg, { pts: [[-8, 0], [-8 + H3, 0]] }, { runTime: 1.4 }));
    const hl = new Label('0.21\\text{ in}', { at: [-8 + H3 / 2, 0], dy: -22 * ui, size: n ? 17 : 20, color: K.alt, z: 25 });
    dyn(hl);
    await ctx.play(Write(hl, { runTime: 0.8 }));
    await sayLine(ctx, `${al('0.21\\times5{,}280\\approx1{,}100\\text{ feet}')}`, { size: 22, top: true });
    await ctx.wait(0.6);
    // the held guess comes back
    const drawing = kids(ruler.mobs, pr.mobs, ro, ray, a3, a3.parts.wedge, a3.parts.label, hseg, hl);
    await ctx.play(FadeOut(drawing, { runTime: 0.7 }));
    S.dyn = [S.line];
    ctx.frameNow([-11, -1.9, 3, 1.9], { insets: top, pad: pad(ctx) });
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

  // ================================================================== 14 teaser
  beat('teaser', {
    learn: 'Next: the Earth from above the North Pole, a ray for each time zone. Which ray lies between two others? It’s not obvious.',
    teach: 'Next: Betweenness of Rays.',
    ask: 'Can you always tell by looking which of three rays is between the other two?',
    answer: 'Not always; the next lesson defines it with coordinates.',
  }, async (ctx) => {
    await wipe(ctx);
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
