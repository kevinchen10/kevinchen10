// "Linear Pairs and Vertical Angles": the opening quote, then 13 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (page) resets it, so replaying the
// beats up to any step always rebuilds the same picture.
// Colors: one angle of each equal pair gold, its neighbors pink, protractor coordinates teal, lines and right-angle squares white,
// the page frame and its Chinese words grey; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, Succession } = E;
  const P = PAIRS, PG = P.PAGE;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', gold: '#f0ac5f', pink: '#ee8fc6', guess: '#ffff00', truth: '#58c4dd' };
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const gd = (s) => tc(K.gold, s);
  const pk = (s) => tc(K.pink, s);
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const tex = (n) => String(n).replace(/-/g, '−');
  const deg = (n) => `${tex(n)}°`;
  const padOf = (ctx) => (ctx.narrow ? 12 : 20);

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // a HUD row's tex, shrunk until it fits the width
  function fitTex(t, ctx, size, maxW) {
    let px = size;
    while (px > 11 && W.measure(t, { tex: true, size: px * ctx.uiScale }).w > maxW) px -= 1;
    return px;
  }
  const rowY = (ctx, k) => ctx.insets.top + (16 + 30 * k) * ctx.uiScale;
  const hline = (ctx, t, y, size = 20) => M(t, [centerX(ctx), y], { size: fitTex(t, ctx, ctx.narrow ? Math.min(size, 18) : size, stageW(ctx)) });
  // a name beside a world point: dx, dy in px
  const tag = (p, t, dx, dy, color = K.text, size = 18) => new Label(t, { at: p, dx, dy, size, color, z: 25 });
  const away = (ctx, from, to, px) => { // a label offset pointing away from `from`
    const a = P.heading(from, to) * P.RAD;
    return [Math.cos(a) * px * ctx.uiScale, -Math.sin(a) * px * ctx.uiScale];
  };
  const dotAt = (p, r = 4, fill = K.text, z = 15) => new Dot(p, { r, style: { fill, stroke: 'none' }, z });

  // A block of equations: a column at the left of the figure on a wide stage, rows on top when narrow. Returns its insets.
  function eqBlock(ctx, rows, o = {}) {
    const ui = ctx.uiScale, narrow = ctx.narrow, size = narrow ? 17 : 20, gap = (narrow ? 30 : 36) * ui;
    const colW = o.width || 300;
    const px = rows.map((r) => fitTex(r, ctx, size, narrow ? stageW(ctx) : colW));
    let labs, inset;
    if (narrow) {
      labs = rows.map((r, i) => M(r, [centerX(ctx), ctx.insets.top + 14 * ui + i * gap], { size: px[i] }));
      inset = { top: Math.ceil(rows.length * gap + 14 * ui) };
    } else {
      const avail = ctx.size.h - ctx.insets.top - ctx.insets.bottom - (o.bottom || 0);
      const y0 = ctx.insets.top + Math.max(0, (avail - rows.length * gap) / 2) + gap / 2;
      const x0 = ctx.insets.left + 18 * ui;
      labs = rows.map((r, i) => M(r, [x0, y0 + i * gap], { size: px[i], align: 'left' }));
      inset = { left: Math.ceil(colW * ui + 40 * ui) };
    }
    return { labs, inset, show: (i) => Write(labs[i], { runTime: 1.1 }) };
  }

  // ---------------------------------------------------------------- the page in Chinese
  const pageHW = (ctx) => (ctx.narrow ? PG.halfNarrow : PG.halfWide);
  // The page as drawn at the camera now: a frame, the figure, and the text lines (math white, Chinese grey).
  // Each piece of a row is anchored at the row's left edge and pushed right by px, so the lines stay tight at any zoom.
  // On a narrow screen the two longest lines wrap into two rows (the page is taller then).
  const pageBottom = (ctx) => (ctx.narrow ? PG.bottomNarrow : PG.bottom);
  function buildPage(ctx, o = {}) {
    const sc = ctx.scene, ui = ctx.uiScale, s = sc.cam.s, hw = pageHW(ctx), upTo = o.upTo ?? 7, narrow = ctx.narrow;
    // a page cropped by the camera has no bottom edge
    const frame = o.crop === undefined
      ? Poly([[-hw, pageBottom(ctx)], [hw, pageBottom(ctx)], [hw, PG.top], [-hw, PG.top]], { closed: true, stroke: K.muted, width: 1.5, z: 2 })
      : Poly([[-hw, o.crop], [-hw, PG.top], [hw, PG.top], [hw, o.crop]], { stroke: K.muted, width: 1.5, z: 2 });
    const halves = ['A', 'B', 'C', 'D'].map((k) => Line(PG.O, PG[k], { stroke: K.text, width: 2, z: 6 }));
    const dots = [dotAt(PG.O, 3.5, K.text, 8), ...['A', 'B', 'C', 'D'].map((k) => dotAt(PG[k], 3.5, K.text, 8))];
    const names = ['A', 'B', 'C', 'D'].map((k) => { const [dx, dy] = away(ctx, PG.O, PG[k], 16); return tag(PG[k], `\\mathit{${k}}`, dx, dy, K.text, 18); });
    names.push(tag(PG.O, '\\mathit{O}', 0, 18 * ui, K.text, 18));
    const x0 = -(hw - 0.55);
    const measureAt = (pc, size) => W.measure(pc.tex !== undefined ? pc.tex : pc.zh, { tex: pc.tex !== undefined, size: size * ui }).w;
    const rows = PG.rows(narrow, upTo);
    const indentOf = (r, size) => (r.indent ? 3 * size * ui : 0);
    const widths = rows.map((r) => indentOf(r, 16) + r.pieces.reduce((a, pc) => a + measureAt(pc, 16), 0));
    const avail = (2 * hw - 1.4) * s;
    const size = Math.max(9, Math.min(18, 16 * avail / Math.max(...widths), 0.7 * 0.9 * s / ui));
    const lines = PG.lines.slice(0, upTo).map(() => []);
    const span = PG.lines.slice(0, upTo).map(() => ({ y0: null, y1: null }));
    rows.forEach((r, ri) => {
      let cum = indentOf(r, size);
      const y = PG.rowY(ri);
      if (span[r.k].y0 === null) span[r.k].y0 = y;
      span[r.k].y1 = y;
      for (const pc of r.pieces) {
        const w = measureAt(pc, size);
        const m = pc.tex !== undefined
          ? new Label(pc.tex, { at: [x0, y], dx: cum, align: 'left', size, color: K.text, z: 20 })
          : Text(pc.zh, { at: [x0, y], dx: cum, align: 'left', size, color: K.muted, z: 20 });
        cum += w;
        lines[r.k].push(m);
      }
    });
    return { frame, halves, dots, names, lines, span, size, hw, rows: rows.length, all: [frame, ...halves, ...dots, ...names, ...lines.flat()] };
  }
  const pageBox = (ctx, y0 = pageBottom(ctx), y1 = PG.top) => [-pageHW(ctx), y0, pageHW(ctx), y1];
  // draw a built page on, fast (the page was seen whole before)
  const drawPage = (pg, t = 0.7) => AnimGroup([Create(pg.frame, { runTime: t }), LaggedStart(pg.halves.map((m) => Create(m, { runTime: t })), { lagRatio: 0.15 }),
    ...pg.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...pg.names.map((n) => Write(n, { runTime: 0.5 })),
    LaggedStart(pg.lines.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: t })))), { lagRatio: 0.2 })]);

  // ================================================================== 2 page
  beat('page', {
    learn: 'A page from a geometry book in Chinese. You may not read a word of it, but the figure and the math speak a language you know.',
    teach: 'A geometry page in Chinese.',
    ask: 'Which parts of the page can you read?',
    answer: 'The figure, the letters, the angle names and the equations.',
  }, async (ctx) => {
    reset();
    await wipe(ctx);
    ctx.say();
    ctx.frameNow(pageBox(ctx, pageBottom(ctx) - 0.1, PG.top + 0.1), { pad: ctx.narrow ? 10 : 14 });
    const pg = (S.page = buildPage(ctx));
    await ctx.play(Create(pg.frame, { runTime: 1.2 }));
    await ctx.play(LaggedStart(pg.halves.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([...pg.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...pg.names.map((n) => Write(n, { runTime: 0.5 }))], { lagRatio: 0.12 }));
    await ctx.play(LaggedStart(pg.lines.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: 1.1 })))), { lagRatio: 0.4 }));
  });

  // ================================================================== 3 claim
  const CROPS = { claim: [-2.65, -3.75], two: [-3.45, -4.65] };
  const crop = (ctx, k) => CROPS[k][ctx.narrow ? 1 : 0];
  const cropBox = (ctx) => pageBox(ctx, crop(ctx, 'claim'), PG.top + 0.15);
  const arcOf = (O, a, b, color, o = {}) => AN.arc(S.sc, O, a, b, Object.assign({ color, labelColor: color, rpx: 34, label: '' }, o));
  beat('claim', {
    learn: 'The page sets out to prove these two equations. In words we know, what does it claim? Tap your answer.',
    teach: 'Tap what the page claims.',
    ask: 'Which angles does the page claim are equal? What are they called?',
    answer: '∠AOD = ∠BOC and ∠AOC = ∠BOD: the two pairs of vertical angles.',
  }, async (ctx) => {
    ctx.say();
    S.sc = ctx.scene;
    await wipe(ctx, 0.5);
    const w = (S.opts = options(ctx, [
      { id: 'vertical', text: 'Vertical angles are equal' },
      { id: 'perp', text: 'The two lines are perpendicular' },
      { id: 'pair', text: 'A linear pair makes 180°' },
    ]));
    ctx.frameNow(cropBox(ctx), { insets: w.inset(), pad: ctx.narrow ? 8 : 14 });
    const pg = (S.page = buildPage(ctx, { upTo: 3, crop: crop(ctx, 'claim') }));
    await ctx.play(drawPage(pg, 0.8));
    await ctx.play(AnimGroup([w.show(), Indicate(pg.lines[2], { scale: 1.06, runTime: 1.2 })]));
    const g = await ctx.ask(w, { default: 'vertical' });
    ctx.say(g === 'vertical'
      ? 'Yes. ∠AOD and ∠BOC face each other across O with opposite sides: vertical angles. The page says they’re equal.'
      : 'Look at the pairs: ∠AOD and ∠BOC face each other across O, sides opposite. Vertical angles, claimed equal.', 'Two pairs of vertical angles.');
    await ctx.play(w.reveal('vertical'));
    const arcs = (S.pageArcs = [arcOf(PG.O, PG.A, PG.D, K.gold), arcOf(PG.O, PG.B, PG.C, K.gold), arcOf(PG.O, PG.A, PG.C, K.pink), arcOf(PG.O, PG.B, PG.D, K.pink)]);
    await ctx.play(LaggedStart([arcs[0].show(), arcs[1].show(), arcs[2].show(), arcs[3].show()], { lagRatio: 0.4 }));
    await ctx.play(Indicate([pg.halves[0], pg.halves[1]], { scale: 1.1, runTime: 0.8 }));
    await ctx.play(Indicate([pg.halves[2], pg.halves[3]], { scale: 1.1, runTime: 0.8 }));
    S.vword = Text('vertical angles', { at: [0, 5.75], size: ctx.narrow ? 20 : 24, color: K.text, z: 30 });
    await ctx.play(Write(S.vword, { runTime: 0.9 }));
  });

  // ================================================================== 4 pair-sum
  const PS = { start: 60, range: [5, 175], need: 3 };
  const LP = { at: [0, 0], box: [-5, -1, 5, 4.7], boxN: [-3.6, -0.9, 3.6, 3.7] };
  beat('pair-sum', {
    learn: '∠AOB and ∠BOC are a linear pair: OA and OC are opposite rays. Drag ray OB to three places and watch the two measures.',
    teach: 'Drag ray OB to three places.',
    ask: 'Why do the two angles of a linear pair always add to 180°?',
    answer: 'Their outer sides are opposite rays, at 0 and 180 on a protractor; with the shared side at b, the measures are 180 − b and b, which add to 180. A linear pair is supplementary.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const live = (S.live = M('', [centerX(ctx), rowY(ctx, 0)], { size: ctx.narrow ? 22 : 26 }));
    const counter = (S.counter = T('places 0 of 3', [centerX(ctx), rowY(ctx, 1)], { size: ctx.narrow ? 15 : 17, color: K.muted }));
    const nr = ctx.narrow;
    ctx.frameNow(nr ? LP.boxN : LP.box, { insets: { top: Math.ceil(72 * ui) }, pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: LP.at, name: '\\mathit{O}', nameDeg: 270, len: nr ? 3.4 : 4.4, rays: [
      { id: 'A', deg: 180, name: '\\mathit{A}', at: nr ? 3.0 : 3.7 }, { id: 'C', deg: 0, opposite: 'A', name: '\\mathit{C}', at: nr ? 3.0 : 3.7 },
      { id: 'B', deg: PS.start, len: nr ? 3.2 : 4, name: '\\mathit{B}', at: nr ? 2.9 : 3.5 }] }));
    live.addUpdater(() => { live.setContent(`${pk(Math.round(fan.angle('A', 'B')))}+${gd(Math.round(fan.angle('B', 'C')))}=180`); });
    const arcAB = fan.arc('A', 'B', { color: K.pink, labelColor: K.pink, rpx: 42, label: 'measure' });
    const arcBC = fan.arc('B', 'C', { color: K.gold, labelColor: K.gold, rpx: 42, label: 'measure' });
    S.arcs = [arcAB, arcBC];
    await ctx.play(fan.show());
    await ctx.play(LaggedStart([arcAB.show(), arcBC.show(), Write(live, { runTime: 0.8 }), Write(counter, { runTime: 0.6 })], { lagRatio: 0.4 }));
    const places = (S.places = []);
    const tell = () => {
      const n = places.length, p = Math.round(fan.angle('A', 'B')), q = Math.round(fan.angle('B', 'C'));
      counter.setContent(`places ${n} of ${PS.need}`);
      if (n >= PS.need) ctx.say('Always 180: the two angles of a linear pair are supplementary. Tap the arrow to continue.', 'Three places. Continue.');
      else if (n > 0) ctx.say(`${p} + ${q} = 180. Try another place.`, `Drag ${PS.need - n} more times.`);
    };
    const w = fan.drag('B', { range: PS.range, snap: 5, label: 'Ray OB: drag to turn it',
      onRelease: ({ deg: d }) => {
        if (d === PS.start || places.includes(d) || places.length >= PS.need) return;
        places.push(d);
        tell();
        if (places.length === PS.need) showProtractor(ctx, false);
        ctx.poke();
      } });
    if (ctx.rebuilding) {
      PS_FINAL.forEach((d) => places.push(d)); fan.set('B', PS_FINAL[PS_FINAL.length - 1]); counter.setContent('places 3 of 3');
      w.lock();
      await showProtractor(ctx, true);
      return;
    }
    await ctx.explore({ done: () => places.length >= PS.need });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });
  const PS_FINAL = [45, 100, 150];
  // the half protractor appears on O, with OC at 0, OA at 180 and OB at b
  function showProtractor(ctx, wait) {
    const sc = ctx.scene, fan = S.fan;
    if (ctx.narrow && S.arcs) S.arcs.forEach((a) => a.set({ label: '' }));
    const prot = (S.prot = AN.protractor(sc, { fan, r: ctx.narrow ? 2.8 : 3, kind: 'half', base: 0, dir: 1, id: 'prot' }));
    const ro = prot.readout(fan, ['A', 'B', 'C'], { color: K.coord });
    const formula = (S.formula = hline(ctx, `\\text{OB at }b:\\ (${pk('180-b')})+${gd('b')}=180`, rowY(ctx, 2), 22));
    S.protMobs = [prot, ro, formula];
    const anim = AnimGroup([prot.show({ runTime: 1.4 }), ro.show(), Write(formula, { runTime: 1 })]);
    if (wait) return ctx.play(anim);
    S.protPromise = sc.play(anim).catch(() => {});
    return S.protPromise;
  }

  // ================================================================== 5 equal-pair
  beat('equal-pair', {
    learn: 'Now drag ray OB so that the two angles of the linear pair are equal. Where does it go?',
    teach: 'Drag OB to make the two angles equal.',
    ask: 'If the two angles of a linear pair are equal, what are they?',
    answer: 'Right angles: x + x = 180 gives x = 90.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const nr = ctx.narrow, rg = nr ? 3.2 : 3.6;
    ctx.frameNow(nr ? [-4.3, -0.9, 4.3, 4.1] : [-4.6, -0.9, 4.6, 4.7], { insets: { top: Math.ceil((nr ? 76 : 46) * ui) }, pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: [0, 0], name: '\\mathit{O}', nameDeg: 270, len: nr ? 3.9 : 4.4, rays: [
      { id: 'A', deg: 180, name: '\\mathit{A}', at: nr ? 3.3 : 3.7 }, { id: 'C', deg: 0, opposite: 'A', name: '\\mathit{C}', at: nr ? 3.3 : 3.7 }] }));
    await ctx.play(fan.show());
    const w = (S.guessW = AN.rayGuess(sc, { at: [0, 0], base: 0, dir: 1, range: [5, 175], snap: 1, start: 40, r: rg, id: 'eq', label: 'Your guess for ray OB: drag to set it' }));
    const g = await ctx.ask(w, { default: 90 });
    const near = Math.abs(g - 90) <= 2;
    ctx.say(near ? 'Straight up: x + x = 180, so each is 90°. If the two angles of a linear pair are equal, both are right angles.'
      : `At ${g}° the angles are ${g}° and ${180 - g}°. Equal means x + x = 180, so x = 90: both are right angles.`, 'An equal linear pair.');
    await ctx.play(w.reveal(90, { tol: 2, label: near ? '' : undefined }));
    const sq = [AN.arc(sc, [0, 0], [-1, 0], [0, 1], { right: true, color: K.text, rpx: 34 }), AN.arc(sc, [0, 0], [0, 1], [1, 0], { right: true, color: K.text, rpx: 34 })];
    S.sq = sq;
    const eq = (S.eq = nr
      ? hline(ctx, `${gd('x')}+${gd('x')}=180`, rowY(ctx, 0), 22)
      : hline(ctx, `${gd('x')}+${gd('x')}=180\\ \\Rightarrow\\ 2${gd('x')}=180\\ \\Rightarrow\\ ${gd('x')}=90`, rowY(ctx, 0), 22));
    const eq2 = nr ? (S.eq2 = hline(ctx, `2${gd('x')}=180\\ \\Rightarrow\\ ${gd('x')}=90`, rowY(ctx, 1), 22)) : null;
    await ctx.play(LaggedStart([sq[0].show(), sq[1].show()], { lagRatio: 0.4 }));
    await ctx.play(Write(eq, { runTime: 1.6 }));
    if (eq2) await ctx.play(Write(eq2, { runTime: 1.2 }));
  });

  // ================================================================== 6 cross
  const CR = { S: 160, T: 50, range: [-5, 145], need: 3, box: [-4.4, -4.4, 4.4, 4.4], ghosts: [20, 80, 120] };
  const crArcs = (fan, o = {}) => ([
    fan.arc('S', 'T', Object.assign({ color: K.gold, labelColor: K.gold, rpx: 40, label: 'measure' }, o)),
    fan.arc('Y', 'R', Object.assign({ color: K.gold, labelColor: K.gold, rpx: 40, label: 'measure' }, o)),
    fan.arc('T', 'Y', Object.assign({ color: K.pink, labelColor: K.pink, rpx: 40, label: 'measure' }, o)),
    fan.arc('R', 'S', Object.assign({ color: K.pink, labelColor: K.pink, rpx: 40, label: 'measure' }, o)),
  ]);
  beat('cross', {
    learn: 'Two lines cross at O. Drag T to turn line RT to three places. Watch the four angles.',
    teach: 'Drag T to three places.',
    ask: 'What do you notice about the four angles?',
    answer: 'The angles across from each other (vertical angles) are always equal, and any two neighbors (a linear pair) add to 180°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const counter = (S.counter = T('places 0 of 3', [centerX(ctx), rowY(ctx, 0)], { size: ctx.narrow ? 15 : 17, color: K.muted }));
    ctx.frameNow(CR.box, { insets: { top: Math.ceil(34 * ui) }, pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: [0, 0], name: '\\mathit{O}', nameDeg: 270, len: 4, rays: [
      { id: 'S', deg: CR.S, name: '\\mathit{S}', at: 3.5 }, { id: 'Y', deg: CR.S + 180, opposite: 'S', name: '\\mathit{Y}', at: 3.5 },
      { id: 'T', deg: CR.T, name: '\\mathit{T}', at: 3.5 }, { id: 'R', deg: CR.T + 180, opposite: 'T', name: '\\mathit{R}', at: 3.5 }] }));
    const arcs = crArcs(fan);
    await ctx.play(fan.show());
    await ctx.play(LaggedStart([...arcs.map((a) => a.show()), Write(counter, { runTime: 0.6 })], { lagRatio: 0.3 }));
    const places = (S.cross = []);
    const tell = () => {
      const n = places.length, p = Math.round(fan.angle('S', 'T')), q = Math.round(fan.angle('T', 'Y'));
      counter.setContent(`places ${n} of ${CR.need}`);
      if (n >= CR.need) ctx.say('Every time: angles across match, and neighbors add to 180. Tap the arrow to continue.', 'Three places. Continue.');
      else if (n > 0) ctx.say(`Across from each other: ${p} and ${p}, ${q} and ${q}. Try another place.`, `Drag ${CR.need - n} more times.`);
    };
    const w = fan.drag('T', { range: CR.range, snap: 5, label: 'Point T: drag to turn line RT',
      onRelease: ({ deg: d }) => {
        if (d === CR.T || places.includes(d) || places.length >= CR.need) return;
        places.push(d);
        tell();
        ctx.poke();
      } });
    if (ctx.rebuilding) { CR.ghosts.forEach((d) => places.push(d)); fan.set('T', CR.ghosts[2]); counter.setContent('places 3 of 3'); w.lock(); return; }
    await ctx.explore({ done: () => places.length >= CR.need });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 7 why
  const FIG = { fanLen: 3.5, box: [-3.9, 0.45, 3.9, 5.35] };
  const whyRows = () => [
    { id: 'r1', s: '\\mathit{OA},\\mathit{OB}\\text{ opposite; }\\mathit{OC},\\mathit{OD}\\text{ opposite}', r: 'Two lines cross at O' },
    { id: 'r2', s: `${gd('\\angle1')}\\text{ and }${pk('\\angle2')}\\text{; }${pk('\\angle2')}\\text{ and }${gd('\\angle3')}\\text{ are linear pairs}`, r: 'Definition of linear pair' },
    { id: 'r3', s: `${gd('\\angle1')},\\ ${gd('\\angle3')}\\text{ supplement }${pk('\\angle2')}`, r: 'Linear pairs are supplementary' },
    { id: 'r4', s: `${gd('\\measuredangle1')}=${gd('\\measuredangle3')}`, r: 'Supplements of the same angle are equal' },
  ];
  // the page's lines without the page: the proof figure
  function buildProofFigure(ctx) {
    const sc = ctx.scene;
    const fan = AN.fan(sc, { at: PG.O, name: '\\mathit{O}', nameDeg: 270, len: FIG.fanLen, rays: [
      { id: 'A', deg: PG.h.A, name: '\\mathit{A}', at: 3.2 }, { id: 'B', deg: PG.h.A + 180, opposite: 'A', name: '\\mathit{B}', at: 3.2 },
      { id: 'D', deg: PG.h.D, name: '\\mathit{D}', at: 3.2 }, { id: 'C', deg: PG.h.D + 180, opposite: 'D', name: '\\mathit{C}', at: 3.2 }] });
    const arcs = [
      fan.arc('A', 'D', { color: K.gold, labelColor: K.gold, rpx: 36, label: '1' }),
      fan.arc('D', 'B', { color: K.pink, labelColor: K.pink, rpx: 36, label: '2' }),
      fan.arc('B', 'C', { color: K.gold, labelColor: K.gold, rpx: 36, label: '3' }),
    ];
    return { fan, arcs };
  }
  const proofOf = (ctx, o = {}) => W.proof(ctx.scene, whyRows(), Object.assign({ place: ctx.narrow ? 'top' : 'right', size: ctx.narrow ? 14 : 16, width: ctx.narrow ? undefined : Math.min(520, 0.5 * ctx.size.w) }, o));
  beat('why', {
    learn: 'Why must they match? ∠1 and ∠3 are each a linear pair with ∠2. Which theorem finishes the argument? Tap it.',
    teach: 'Tap the reason for the last step.',
    ask: 'Explain why vertical angles are equal.',
    answer: 'Each one forms a linear pair with the same angle between them, so each is a supplement of that angle; supplements of the same angle are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const p = (S.proof = proofOf(ctx));
    const w = (S.opts = options(ctx, [
      { id: 'supp', text: 'Supplements of one angle are equal' },
      { id: 'comp', text: 'Complements of one angle are equal' },
      { id: 'subst', text: 'Substitution' },
    ]));
    const thmS = 'If two angles are vertical angles, then they are equal.';
    const thmH = ctx.narrow ? W.measure(thmS, { size: 15 * ui, width: stageW(ctx) }).h : 0;
    ctx.frameNow(FIG.box, { insets: merge(p.inset(), w.inset()), pad: padOf(ctx) });
    const { fan, arcs } = (S.pfig = buildProofFigure(ctx));
    p.blank('r4', 'r');
    await ctx.play(fan.show());
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.35 }));
    await ctx.play(p.show({ from: 'r1', upTo: 'r4' }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'supp' });
    ctx.say(g === 'supp' ? 'Yes: ∠1 and ∠3 are both supplements of ∠2, so they’re equal. Vertical angles are always equal.'
      : g === 'comp' ? 'Close, but these pairs add to 180°, not 90°: supplements. Supplements of the same angle are equal, so ∡1 = ∡3.'
        : 'Last lesson’s theorem does it: ∠1 and ∠3 are supplements of the same angle, ∠2, so they’re equal.', 'Vertical angles are equal.');
    await ctx.play(w.reveal('supp'));
    await ctx.play(AnimGroup([p.fill('r4', 'r', 'Supplements of the same angle are equal'), arcs[1].flash()]));
    const box = p.rowBox('r4');
    // on a phone there is no room for the theorem beside the figure: the proof is complete, so the figure
    // makes way and the theorem is written in its place, between the proof and the answer keys
    let thmAt = [box.x, box.y + box.h + 30 * ui];
    if (ctx.narrow) {
      await ctx.play(AnimGroup([fan.hide(), ...arcs.map((a) => a.hide())]));
      const top = box.y + box.h, bot = ctx.size.h - w.inset().bottom;
      thmAt = [centerX(ctx), Math.max(top + 20 * ui, (top + bot) / 2 - thmH / 2)];
    }
    const fin = (S.thm = T(thmS, thmAt,
      { size: ctx.narrow ? 15 : 17, align: ctx.narrow ? 'center' : 'left', width: Math.max(160, ctx.narrow ? stageW(ctx) : Math.min(500, 0.5 * ctx.size.w)) }));
    await ctx.play(Write(fin, { runTime: 1.4 }));
  });

  // ================================================================== 8 confess
  const GH = { y: -3.3, xs: [-2.4, 0, 2.4], r: 0.62, main: [0, 0.7], half: 3.1 };
  beat('confess', {
    learn: 'I have to confess: I said “every time” after only three crossings. Three drags prove nothing about the infinitely many others.',
    teach: 'Three crossings, or all of them?',
    ask: 'Why is the argument better evidence than the drags?',
    answer: 'Dragging checks only the positions tried; the argument works for any size of ∠2, so for every pair of crossing lines.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const p = (S.proof = proofOf(ctx));
    p.set('r4', 'r', 'Supplements of the same angle are equal', { color: K.truth });
    const extra = ctx.narrow ? { top: Math.ceil(40 * ui) } : {};
    ctx.frameNow([-3.8, -4.5, 3.8, 4.1], { insets: merge(p.inset(), extra), pad: padOf(ctx) });
    const places = S.cross && S.cross.length ? S.cross : CR.ghosts;
    const lineThrough = (c, h, len, color, width) => Line(AN.polar(c, -len, h), AN.polar(c, len, h), { stroke: color, width, z: 5 });
    const ghosts = places.map((d, i) => {
      const c = [GH.xs[i], GH.y];
      const a = P.crossing(CR.S, d);
      return {
        lines: [lineThrough(c, CR.S, GH.r, K.muted, 1.5), lineThrough(c, d, GH.r, K.muted, 1.5)],
        lab: new Label(`${tex(Math.round(a.SOT))}^{\\circ}\\cdot ${tex(Math.round(a.TOY))}^{\\circ}`, { at: c, dy: 0.0, size: ctx.narrow ? 13 : 15, color: K.muted, z: 25 }),
        c,
      };
    });
    ghosts.forEach((g) => { g.lab.dy = (GH.r * sc.cam.s + 16) * 1; });
    await ctx.play(p.show({ from: 'r1', upTo: 'r4' }));
    await ctx.play(LaggedStart(ghosts.map((g) => AnimGroup([...g.lines.map((m) => Create(m, { runTime: 0.8 })), Write(g.lab, { runTime: 0.8 })])), { lagRatio: 0.5 }));
    // one fixed line, and another turning through dozens of positions
    const main = lineThrough(GH.main, CR.S, GH.half, K.text, 2.5);
    await ctx.play(Create(main, { runTime: 0.8 }));
    const spokes = [];
    for (let d = 0; d < 180; d += 5) { if (Math.abs(d - (CR.S - 180)) < 1) continue; spokes.push(lineThrough(GH.main, d, GH.half, K.muted, 1)); }
    S.spokes = spokes;
    const any = (S.any = T('∠2: any size', [0, 0], { size: ctx.narrow ? 17 : 20, color: K.pink, align: 'left' }));
    const box = p.rowBox('r4');
    any.at = ctx.narrow ? [centerX(ctx) - 40 * ui, box.y + box.h + 22 * ui] : [box.x, box.y + box.h + 30 * ui];
    await ctx.play(AnimGroup([LaggedStart(spokes.map((m) => Create(m, { runTime: 0.25 })), { lagRatio: 0.12 })]));
    ctx.say('The argument never used the size of ∠2, so it covers every crossing at once. That’s what a proof buys us.', 'Any size of ∠2 works.');
    await ctx.play(Write(any, { runTime: 0.8 }));
    await ctx.play(Indicate(any, { scale: 1.25, runTime: 0.9 }));
  });

  // ================================================================== 9 converse
  const ST1 = 'If two angles are a linear pair, then they are supplementary.';
  const ST2 = 'If two angles are supplementary, then they are a linear pair.';
  const RB = [-1, -0.7, 10.3, 3.9];
  beat('converse', {
    learn: 'Linear pairs are supplementary. Is the converse true: are two supplementary angles always a linear pair? Tap your answer.',
    teach: 'Tap: is the converse true?',
    ask: 'State the converse of “linear pairs are supplementary”. Is it true?',
    answer: '“If two angles are supplementary, then they are a linear pair.” False: two supplementary angles can be far apart, with no common side.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale, narrow = ctx.narrow;
    S.sc = sc;
    const size = narrow ? 17 : 21, width = Math.min(stageW(ctx), 760 * ui);
    const h1 = W.measure(ST1, { size: size * ui, width }).h, h2 = W.measure(ST2, { size: size * ui, width }).h;
    const top = ctx.insets.top + 10 * ui;
    const s1 = T(ST1, [centerX(ctx), top + h1 / 2], { size, width });
    const s2 = T(ST2, [centerX(ctx), top + h1 + 12 * ui + h2 / 2], { size, width, color: K.text });
    const w = (S.opts = options(ctx, [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }]));
    ctx.frameNow(RB, { insets: merge(w.inset(), { top: Math.ceil(h1 + h2 + 30 * ui + (narrow ? 60 * ui : 0)) }), pad: padOf(ctx) });
    await ctx.play(Write(s1, { runTime: 1.6 }));
    await ctx.play(Write(s2, { runTime: 1.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'false' });
    ctx.say(g === 'false' ? 'False. The ramp’s 23° and a 157° angle drawn anywhere else add to 180°, but share no side: not a linear pair.'
      : 'Supplementary angles needn’t touch: the ramp’s 23° and a 157° angle elsewhere make 180°, with no common side.', 'Supplementary, but not a linear pair.');
    await ctx.play(w.reveal('false'));
    const R = P.RAMP, L = (a, b, wd = 2) => Line(a, b, { stroke: K.text, width: wd, z: 6 });
    const ground = L([-0.6, 0], [R.eaveR[0] + 0.6, 0]);
    const ramp = L(R.foot, R.eaveL, 2.5);
    const house = Poly([[R.eaveL[0], 0], R.eaveL, R.ridge, R.eaveR, [R.eaveR[0], 0]], { stroke: K.text, width: 2, z: 6 });
    const a23 = AN.arc(sc, R.foot, [1, 0], R.eaveL, { color: K.gold, labelColor: K.gold, rpx: 44, label: '23^{\\circ}' });
    const a157 = AN.arc(sc, R.ridge, R.eaveL, R.eaveR, { color: K.pink, labelColor: K.pink, rpx: narrow ? 20 : 34, label: narrow ? '' : '157^{\\circ}' });
    S.ramp = [ground, ramp, house, a23, a157];
    const sum = new Label(`${gd('23^{\\circ}')}+${pk('157^{\\circ}')}=180^{\\circ}`, narrow
      ? { space: 'hud', at: [centerX(ctx), top + h1 + h2 + 24 * ui], size: 19, z: 30 }
      : { at: [2.4, 3.15], size: 22, z: 30 });
    const none = Text('no common side', narrow
      ? { space: 'hud', at: [centerX(ctx), top + h1 + h2 + 52 * ui], size: 15, color: K.muted, z: 30 }
      : { at: [2.4, 2.45], size: 17, color: K.muted, z: 30 });
    await ctx.play(LaggedStart([Create(ground, { runTime: 0.8 }), Create(ramp, { runTime: 1 }), Create(house, { runTime: 1.2 })], { lagRatio: 0.35 }));
    await ctx.play(LaggedStart([a23.show(), a157.show()], { lagRatio: 0.5 }));
    await ctx.play(Write(sum, { runTime: 1.1 }));
    await ctx.play(Write(none, { runTime: 0.8 }));
  });

  // ================================================================== 10 algebra
  const FB = P.FEBAL;
  beat('algebra', {
    learn: 'EF and EB are opposite rays, and so are EA and EL. ∠FEA is (x + 120)° and ∠BEL is (24 − 5x)°. Find ∡FEA.',
    teach: 'Tap the size of angle FEA.',
    ask: 'Find x, ∡FEA and ∡BEL.',
    answer: 'Vertical angles are equal: x + 120 = 24 − 5x, so 6x = −96 and x = −16; ∡FEA = ∡BEL = 104°. (x may be negative; the angles may not.)',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const w = (S.opts = options(ctx, [{ id: 'd104', text: '104°' }, { id: 'd136', text: '136°' }, { id: 'd76', text: '76°' }]));
    const eq = (S.eqb = eqBlock(ctx, ['\\text{vertical angles: equal}', `${gd('x+120')}=${gd('24-5x')}`, '6x=-96', 'x=-16'], { width: 270, bottom: w.inset().bottom }));
    ctx.frameNow([-4.5, -4.5, 4.5, 4.5], { insets: merge(w.inset(), eq.inset), pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: [0, 0], name: '\\mathit{E}', nameDeg: 162, len: 4, rays: [
      { id: 'F', deg: FB.F, name: '\\mathit{F}', at: 3.4 }, { id: 'B', deg: FB.B, opposite: 'F', name: '\\mathit{B}', at: 3.4 },
      { id: 'A', deg: FB.A, name: '\\mathit{A}', at: 3.4 }, { id: 'L', deg: FB.L, opposite: 'A', name: '\\mathit{L}', at: 3.4 }] }));
    const aFEA = fan.arc('F', 'A', { color: K.gold, labelColor: K.gold, rpx: 46, label: '(x+120)^{\\circ}' });
    const aBEL = fan.arc('B', 'L', { color: K.gold, labelColor: K.gold, rpx: 46, label: '(24-5x)^{\\circ}' });
    await ctx.play(fan.show());
    await ctx.play(LaggedStart([aFEA.show(), aBEL.show(), w.show()], { lagRatio: 0.4 }));
    const g = await ctx.ask(w, { default: 'd104' });
    ctx.say(g === 'd104' ? '104°. Vertical angles are equal: x + 120 = 24 − 5x, so x = −16. Then −16 + 120 = 104 and 24 + 80 = 104.'
      : g === 'd136' ? 'That uses x = 16. But x + 120 = 24 − 5x gives 6x = −96, so x = −16, and both angles are 104°.'
        : '76° is the angle next door. ∠FEA and ∠BEL are vertical, so equal: x = −16, and each is 104°.', 'x = −16; each angle 104°.');
    await ctx.play(w.reveal('d104'));
    await ctx.play(Write(eq.labs[0], { runTime: 0.9 }));
    await ctx.play(Write(eq.labs[1], { runTime: 1 }));
    await ctx.play(Write(eq.labs[2], { runTime: 0.8 }));
    await ctx.play(Write(eq.labs[3], { runTime: 0.8 }));
    aFEA.set({ label: `${deg(FB.fea).replace('°', '^{\\circ}')}` }); aBEL.set({ label: `${deg(FB.bel).replace('°', '^{\\circ}')}` });
    await ctx.play(AnimGroup([aFEA.flash(), aBEL.flash()]));
    const other = [fan.arc('A', 'B', { color: K.pink, labelColor: K.pink, rpx: 46, label: 'measure' }), fan.arc('L', 'F', { color: K.pink, labelColor: K.pink, rpx: 46, label: 'measure' })];
    await ctx.play(LaggedStart(other.map((a) => a.show()), { lagRatio: 0.4 }));
  });

  // ================================================================== 11 your-turn
  beat('your-turn', {
    learn: 'Your turn. ∠1 and ∠2 are vertical angles, and they’re also complementary. How big is each? Tap your answer.',
    teach: 'Your turn: vertical and complementary?',
    ask: 'Two vertical angles are complementary. Find all four angles at the crossing.',
    answer: 'The pair: x + x = 90, so 45° each; the other two are their supplements, 135° each.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const w = (S.opts = options(ctx, [{ id: 'd45', text: '45°' }, { id: 'd90', text: '90°' }, { id: 'd135', text: '135°' }], { markWrong: true }));
    const eq = (S.eqb = eqBlock(ctx, ['\\text{equal: }\\measuredangle1=\\measuredangle2', '\\text{complementary: }\\measuredangle1+\\measuredangle2=90^{\\circ}', `${gd('x')}+${gd('x')}=90,\\ ${gd('x')}=45`], { width: 330, bottom: w.inset().bottom }));
    ctx.frameNow([-4.5, -4.3, 4.5, 4.3], { insets: merge(w.inset(), eq.inset), pad: padOf(ctx) });
    const fan = (S.fan = AN.fan(sc, { at: [0, 0], len: 4, rays: [
      { id: 'p1', deg: 0 }, { id: 'p2', deg: 180, opposite: 'p1' },
      { id: 'q1', deg: 70 }, { id: 'q2', deg: 250, opposite: 'q1' }] }));
    const a1 = fan.arc('p1', 'q1', { color: K.gold, labelColor: K.gold, rpx: 40, label: '\\angle1=\\,?' });
    const a2 = fan.arc('p2', 'q2', { color: K.gold, labelColor: K.gold, rpx: 40, label: '\\angle2=\\,?' });
    await ctx.play(fan.show());
    await ctx.play(LaggedStart([a1.show(), a2.show(), w.show()], { lagRatio: 0.4 }));
    const g = await ctx.ask(w, { default: 'd45' });
    ctx.say(g === 'd45' ? '45°: vertical angles are equal, and complementary ones add to 90, so x + x = 90. The other two angles are 135°.'
      : g === 'd90' ? '“Vertical” here doesn’t mean upright: it means across from each other. They’re equal and add to 90°: 45° each.'
        : '135° is each of the other two angles. ∠1 and ∠2 are equal and add to 90°, so each is 45°.', '45° each, and 135° each.');
    await ctx.play(w.reveal('d45'));
    await ctx.play(Write(eq.labs[0], { runTime: 0.9 }));
    await ctx.play(Write(eq.labs[1], { runTime: 1.1 }));
    await ctx.play(fan.turn('q1', 45, { runTime: 1.4 }));
    a1.set({ label: '45^{\\circ}' }); a2.set({ label: '45^{\\circ}' });
    await ctx.play(Write(eq.labs[2], { runTime: 1 }));
    const other = [fan.arc('q1', 'p2', { color: K.pink, labelColor: K.pink, rpx: 40, label: 'measure' }), fan.arc('q2', 'p1', { color: K.pink, labelColor: K.pink, rpx: 40, label: 'measure' })];
    await ctx.play(LaggedStart(other.map((a) => a.show()), { lagRatio: 0.4 }));
  });

  // ================================================================== 12 two-r
  beat('two-r', {
    learn: 'Back to the page. It writes ∠AOD + ∠AOC = 2∠R, but the figure has no point R. What could 2∠R mean? Tap it.',
    teach: 'Tap what 2∠R means.',
    ask: 'What does 2∠R mean on the page? Why does ∠AOD + ∠AOC equal it?',
    answer: 'Two right angles, 180°. ∠AOD and ∠AOC are a linear pair, so they are supplementary.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale;
    S.sc = sc;
    const w = (S.opts = options(ctx, [
      { id: 'right2', text: 'Two right angles: 180°' },
      { id: 'atR', text: 'Twice an angle at a point R' },
      { id: 'ray', text: 'An angle on a ray named R' },
    ]));
    ctx.frameNow(pageBox(ctx, crop(ctx, 'two'), PG.top + 0.15), { insets: w.inset(), pad: ctx.narrow ? 8 : 14 });
    const pg = (S.page = buildPage(ctx, { upTo: 4, crop: crop(ctx, 'two') }));
    await ctx.play(drawPage(pg, 0.9));
    await ctx.play(AnimGroup([w.show(), Indicate(pg.lines[3], { scale: 1.06, runTime: 1.2 })]));
    const g = await ctx.ask(w, { default: 'right2' });
    ctx.say(g === 'right2' ? 'Yes: R stands for a right angle, so 2∠R is two right angles, 180°. ∠AOD and ∠AOC are a linear pair.'
      : 'There’s no point R. R stands for a right angle: 2∠R is two right angles, 180°, what a linear pair adds to.', '2∠R: two right angles.');
    await ctx.play(w.reveal('right2'));
    // the linear pair AOD + AOC lights up; two right angles fill the same straight angle
    const aD = AN.arc(sc, PG.O, PG.A, PG.D, { color: K.gold, rpx: 50, label: '' });
    const aC = AN.arc(sc, PG.O, PG.A, PG.C, { color: K.pink, rpx: 50, label: '' });
    const perpH = PG.h.D + 90, perp = AN.polar(PG.O, 2.6, perpH), dirD = AN.polar(PG.O, 1, PG.h.D), dirC = AN.polar(PG.O, 1, PG.h.C), dirP = AN.polar(PG.O, 1, perpH);
    const helper = Line(PG.O, perp, { stroke: K.muted, width: 1.5, z: 5 });
    helper.style.dash = '6 5';
    const sq1 = AN.arc(sc, PG.O, dirD, dirP, { right: true, color: K.text, rpx: 30, label: '' });
    const sq2 = AN.arc(sc, PG.O, dirP, dirC, { right: true, color: K.text, rpx: 30, label: '' });
    const ft = '2\\angle R=2\\times90^{\\circ}=180^{\\circ}';
    const f = (S.tworF = new Label(ft, { at: [0, ctx.narrow ? 5.9 : 5.75], size: ctx.narrow ? fitTex(ft, ctx, 18, (2 * pageHW(ctx) - 1.2) * sc.cam.s) : 24, z: 30 }));
    S.tworMobs = [aD, aC, helper, sq1, sq2, f];
    await ctx.play(LaggedStart([aD.show(), aC.show()], { lagRatio: 0.5 }));
    await ctx.play(Create(helper, { runTime: 0.7 }));
    await ctx.play(LaggedStart([sq1.show(), sq2.show()], { lagRatio: 0.5 }));
    await ctx.play(Write(f, { runTime: 1.2 }));
  });

  // ================================================================== 13 resolve
  beat('resolve', {
    learn: 'Back to the page. Now you can read it: vertical angles are equal, because both are supplements of the same angle, ∠AOC.',
    teach: 'The page, decoded.',
    ask: 'Retell the page’s proof in English.',
    answer: 'AB and CD meet at O. ∠AOD + ∠AOC = 180° and ∠BOC + ∠AOC = 180° (linear pairs), so ∠AOD = ∠BOC; in the same way ∠AOC = ∠BOD. Vertical angles are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene, ui = ctx.uiScale, narrow = ctx.narrow;
    S.sc = sc;
    const ins = narrow ? { bottom: Math.ceil(64 * ui) } : { right: Math.ceil(330 * ui) };
    ctx.frameNow(pageBox(ctx, pageBottom(ctx) - 0.1, PG.top + 0.1), { insets: ins, pad: narrow ? 10 : 14 });
    const pg = (S.page = buildPage(ctx));
    const cam = sc.cam, hw = pg.hw;
    const boxes = PG.lines.map((ln, k) => {
      const x0 = -(hw - 0.4), x1 = hw - 0.4, h = 0.42, a = pg.span[k].y0 + h, b = pg.span[k].y1 - h;
      return Poly([[x0, b], [x1, b], [x1, a], [x0, a]], { closed: true, stroke: K.truth, width: 1.5, z: 15 });
    });
    const glossAt = (k) => {
      const y = (pg.span[k].y0 + pg.span[k].y1) / 2;
      if (narrow) return { at: [centerX(ctx), cam.toScreen([0, pageBottom(ctx)])[1] + 30 * ui], align: 'center', width: stageW(ctx) };
      const x = cam.toScreen([hw, y])[0] + 18 * ui;
      return { at: [x, cam.toScreen([0, y])[1]], align: 'left', width: Math.max(160, ctx.size.w - ctx.insets.right - x - 10) };
    };
    const glosses = PG.lines.map((ln, k) => { const g = glossAt(k); return T(ln.gloss, g.at, { size: narrow ? 16 : 15, align: g.align, width: g.width, color: K.text }); });
    S.resolve = { pg, boxes, glosses };
    await ctx.play(Create(pg.frame, { runTime: 0.8 }));
    await ctx.play(AnimGroup([LaggedStart(pg.halves.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.2 }), ...pg.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...pg.names.map((n) => Write(n, { runTime: 0.5 })), ...pg.lines.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: 0.8 }))))]));
    for (let k = 0; k < boxes.length; k++) {
      const prev = narrow && k > 0 ? [boxes[k - 1], glosses[k - 1]] : [];
      await ctx.play(AnimGroup([prev.length ? FadeOut(prev, { runTime: 0.4 }) : null, Create(boxes[k], { runTime: 0.6 }), Write(glosses[k], { runTime: 0.9 })].filter(Boolean)));
      await ctx.wait(0.35);
    }
  });

  // ================================================================== 14 teaser
  beat('teaser', {
    learn: 'Next: a cube that can’t exist. At its two crossings the edges disagree about which square is in front.',
    teach: 'Next: Parallel and Perpendicular Lines.',
    ask: 'What looks wrong with this cube?',
    answer: 'At the two crossings, the edges pass in front of each other in a way no real cube allows. The next lesson starts there.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sc = ctx.scene;
    S.sc = sc;
    const { s, off, gap } = P.CUBE;
    ctx.frameNow([-0.5, -0.5, s + off + 0.5, s + off + 0.5], { pad: padOf(ctx) });
    const seg = (a, b) => Line(a, b, { stroke: K.text, width: 2.5, z: 6 });
    const F = [[0, 0], [s, 0], [s, s], [0, s]], B = F.map(([x, y]) => [x + off, y + off]);
    const edges = [
      seg(F[0], F[1]), seg(F[1], [s, off - gap]), seg([s, off + gap], F[2]), seg(F[2], F[3]), seg(F[3], F[0]),
      seg(B[0], B[1]), seg(B[1], B[2]), seg(B[2], B[3]), seg(B[3], [off, s + gap]), seg([off, s - gap], B[0]),
      seg(F[0], B[0]), seg(F[1], B[1]), seg(F[2], B[2]), seg(F[3], B[3]),
    ];
    // the first crossing: the back edge passes behind the front one (a gap in x = off at y = s); the second: the front edge passes behind the back one (a gap at x = s, y = off)
    const rings = [[off, s], [s, off]].map((p) => new Dot(p, { r: 14, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 20 }));
    await ctx.play(LaggedStart(edges.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.35 }));
    await ctx.play(LaggedStart(rings.map((r) => FadeIn(r, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(Indicate(rings, { scale: 1.4, runTime: 0.9 }));
  });

  root.LESSON = { title: 'Linear Pairs and Vertical Angles', beats };
})(window);
