// "Slope": the opening quote, then the beats, written for someone meeting the idea for the first time: every object is on
// screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (plane) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: gold the run (the distance across, x₂ − x₁, the bottom of a slope fraction), pink
// the rise (the distance up or down, y₂ − y₁, the top), teal the slope (12/15, 0.8, m, 3/4, −2/5, −2), violet the equal
// angles of the two slope triangles. White the airplane, points, their names, lines and axes; gray the grid, numbers and
// notes. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Line } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  // the short option sets sit in one row on a phone too, so the figure gets the height
  const rowOptions = (ctx, items, o = {}) => options(ctx, items, Object.assign({ layout: 'row' }, o));
  // on a phone each beat frames only what it uses (the whole plane would draw about 14 px to a unit)
  const hookBox = (ctx) => (ctx.narrow ? WD.hookBoxN : WD.hookBox);
  const abBox = (ctx) => (ctx.narrow ? WD.abBoxN : WD.abBox);
  const cdBox = (ctx) => (ctx.narrow ? WD.cdBoxN : WD.abBox);
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no name or number sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const begin = (ctx) => { S.nw = ctx.narrow; };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), gray = (s) => col(K.muted, s);
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const num = (v) => CH10.num(v, { dp: 2, tex: true });
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors (at most
  // three tinted quantities in any caption)
  const PATTERNS = ['run', 'rise', '15', '12', '0.8', 'm', 'x_2 - x_1', 'y_2 - y_1', '\\tfrac{12}{15}', '\\tfrac{3}{4}', '-\\tfrac{2}{5}',
    '2 - (-1)', '1 - (-3)', '\\tfrac{4}{5} = \\tfrac{8}{10}', '\\tfrac{4}{5}', '\\tfrac{1}{2}', '-2', '−2', '−4',
    '-4 - (-6)', '-2 - 2'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p, sc) => [p, K.gold, sc], TP = (p, sc) => [p, K.pink, sc], TT = (p, sc) => [p, K.teal, sc];
  const RR = () => [TG('run', 'text'), TP('rise', 'text')];
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const dotMark = (on) => (on ? '●' : '○');
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // the column beside the figure (right on a laptop, above it on a phone)
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });

  // ---------------------------------------------------------------- the slope card (rewritten in confess)
  const CARD_TEXT = (which) => `Pick two points on a line. Going from the left one to the right one, the run is the distance across and the rise the distance up or down (negative going down). The slope is $\\dfrac{\\text{rise}}{\\text{run}}$, and every ${which}line's direction gets a number.`;
  const CARD = { name: 'Slope', text: CARD_TEXT('') };
  const CARD2 = { name: 'Slope', text: CARD_TEXT('nonvertical ') };
  const cardOf = (ctx, c) => CH10.card(ctx.scene, c, { place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 });

  // ---------------------------------------------------------------- the climb on a grid (built in path and again in resolve)
  const climbPlane = (ctx) => CH17.plane(ctx.scene, { x: [-2, 17], y: [-1.5, 14], ticks: { every: 1, label: 5 }, grid: { every: 1, opacity: 0.2 } });
  const climbPath = () => Line(WD.O, WD.pathEnd, { stroke: K.text, width: 2, dash: '8 6', z: 5 });
  // the run and rise from O to (15, 12); the rise's number sits inside the triangle, clear of the plane's right edge
  const climbLegs = (ctx, labels) => {
    const L = CH17.legs(ctx.scene, WD.O, WD.top, { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels, arrows: true, size: sizeOf(ctx, 19, 15) });
    L.rise.set({ away: [40, 6] });
    L.run.set({ away: [7.5, -20] });
    return L;
  };
  const climbTop = (ctx) => S.cl.point('top', WD.top, { name: '', coords: true, nameDeg: 165, size: sizeOf(ctx, 18, 14) });

  // ---------------------------------------------------------------- segments AB and CD (built in ab-guess, again in order)
  // (cut: on a phone the plane for AB, CD and the flat line ends just right of B, so its x-axis's arrow stays on screen, and it
  // has no axis names: the x sat under the Continue zone or on B's rise label)
  const abPlane = (ctx, cut) => {
    const cutN = cut && ctx.narrow, P = cutN ? WD.abPlaneN : WD.abPlane;
    return CH17.plane(ctx.scene, { x: P.x, y: P.y, ticks: { every: 1, label: 4 }, grid: { every: 1, opacity: 0.2 }, axisNames: !cutN });
  };
  const ptSize = (ctx) => sizeOf(ctx, 19, 15);
  const legLab = (ctx) => sizeOf(ctx, 19, 15);
  const segOf = (p, q, o = {}) => Line(p, q, Object.assign({ stroke: K.text, width: 2.5, z: 7 }, o));
  // a teal slope written beside a segment, on its upper-left side
  // (dist < 0: the lower-right side; t: how far along from p)
  const slopeLab = (ctx, p, q, tex, dist = 0.75, t = 0.5) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
    const at = [p[0] + dx * t - (dy / L) * dist, p[1] + dy * t + (dx / L) * dist];
    return new Label(teal(tex), { at, size: sizeOf(ctx, 22, 18), color: K.teal, z: 22 });
  };

  // ================================================================== the hook: a plane that climbs steeply
  beat('plane', {
    learn: 'This airplane can leave the ground after a very short roll, because it climbs far more steeply than most planes.',
    teach: 'Watch the airplane take off and climb.',
    ask: 'What is unusual about this airplane?',
    answer: 'It leaves the ground after a very short roll, because it climbs far more steeply than most planes.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.vs = FIG.vstol(ctx);
    camNow(ctx, hookBox(ctx), S.vs.inset());
    S.air = FIG.airplane(ctx);
    await ctx.play(S.air.show());
  });

  beat('vstol', {
    learn: 'It\'s called a VSTOL plane: Vertical Short Take Off and Landing. For every 15 meters it travels forward, it gains 12 meters of height.',
    teach: 'Read what the letters VSTOL stand for.',
    ask: 'What does VSTOL stand for, and how steeply does the plane climb?',
    answer: 'Vertical Short Take Off and Landing. For every 15 meters it travels forward, it gains 12 meters of height.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.vs.show(), S.air.extend()]));
  });

  const STEEP = [{ id: 'p08', text: '0.8 meter' }, { id: 'p125', text: '1.25 meters' }, { id: 'p3', text: '3 meters' }];
  beat('steep-guess', {
    learn: 'How steep is that? For each 1 meter the plane moves forward, about how many meters does it climb?',
    teach: 'Tap one of the three boxes below.',
    ask: 'The plane gains 12 meters of height for every 15 meters forward. About how many meters does it climb for each 1 meter forward?',
    answer: 'Held until the end of the lesson: 0.8 meter. The slope of the path is 12/15 = 4/5 = 0.8.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.steepW = rowOptions(ctx, STEEP));
    await ctx.play(cam(ctx, hookBox(ctx), ins(S.vs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.steep = await ctx.ask(w, { default: 'p08' });
    ctx.say('Saved. We\'ll find one number for steepness and check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== run and rise
  beat('path', {
    learn: 'Put the climb on a grid, 1 unit to a meter, with O where the plane leaves the ground. The path reaches 15 meters across and 12 up.',
    teach: 'Watch the path and its two legs draw on.',
    ask: 'On a grid in meters, starting from O, where does the plane\'s path reach?',
    answer: 'The point (15, 12): 15 meters across and 12 meters up from O. The path is the ray from O through that point.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('15', 'text'), TP('12', 'text')]);
    await wipe(ctx);
    ctx.say();
    S.cl = climbPlane(ctx);
    camNow(ctx, WD.climbBox);
    await ctx.play(S.cl.show({ runTime: 1 }));
    S.path = climbPath();
    await ctx.play(Create(S.path, { runTime: 1 }));
    S.top = climbTop(ctx);
    await ctx.play(S.top.show());
    S.legs = climbLegs(ctx, { run: 'value', rise: 'value' });
    await ctx.play(S.legs.show({ runTime: 0.8 }));
  });

  beat('run-rise', {
    learn: 'Going from one point of a line to another, the distance across is called the run, and the distance up (or down) is called the rise.',
    teach: 'Find the words run and rise on the legs.',
    ask: 'What are the run and the rise?',
    answer: 'Going from one point of a line to another, the run is the distance across and the rise is the distance up (or down). Here the run is 15 and the rise 12.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, RR());
    ctx.say();
    const labs = [S.legs.run.label, S.legs.rise.label];
    await ctx.play(fadeOf(labs, 0.3));
    S.legs.set({ labels: { run: `\\text{run} = 15`, rise: `\\text{rise} = 12` } });
    for (const l of labs) l.style.opacity = 0;
    await ctx.play(AnimGroup(labs.map((l) => FadeIn(l, { runTime: 0.6 }))));
    await ctx.play(S.legs.flash('both'));
  });

  beat('left-right', {
    learn: 'We always go left to right, so the run counts steps to the right. The rise counts steps up as positive, steps down as negative.',
    teach: 'Follow the gray arrow from left to right.',
    ask: 'In which direction do we go from one point to the other, and what does that mean for the signs of the run and the rise?',
    answer: 'Always left to right, so the run counts steps to the right. The rise counts steps up as positive and steps down as negative.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, RR());
    ctx.say();
    S.lr = FIG.arrow(ctx, [1.5, 1.2], [13.5, 10.8], { off: 16 });
    await ctx.play(S.lr.show());
    await ctx.play(S.legs.flash('run'));
    await ctx.play(S.legs.flash('rise'));
  });

  beat('slope-def', {
    learn: 'Divide the rise by the run: that\'s the slope. The plane\'s path has slope $\\tfrac{12}{15}$. This way, every line\'s direction gets a number.',
    teach: 'Read the card: Slope.',
    ask: 'What is the slope of a line, and what is the slope of the plane\'s path?',
    answer: 'The rise divided by the run, measured left to right. The plane\'s path has slope 12/15.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...RR(), TT('\\tfrac{12}{15}')]);
    ctx.say();
    await ctx.play(fadeOf(S.lr.mobs, 0.4));
    const c = (S.card = cardOf(ctx, CARD));
    await ctx.play(cam(ctx, WD.climbBox, c.inset(), 0.6));
    await ctx.play(c.show());
    S.slope12 = new Label(`${teal('\\text{slope} = \\tfrac{12}{15}')}`, { at: [5.8, 9], size: sizeOf(ctx, 24, 18), color: K.teal, z: 22 });
    await ctx.play(Write(S.slope12, { runTime: 0.8 }));
  });

  // ================================================================== any two points of the line
  const runsDone = () => (S.runs ? S.runs.size : 0) >= 3;
  const runsText = () => `different runs tried: ${Math.min(S.runs ? S.runs.size : 0, 3)} of 3`;
  const TWO_DONE = 'The run and rise changed every time, but rise over run stayed 0.8. So any two points of a line give the same slope.';
  beat('two-points', {
    learn: 'Does it matter which two points we pick? Slide the two white dots along the path and watch the run, the rise and their ratio.',
    teach: 'Drag the two white dots along the path.',
    ask: 'Does the slope depend on which two points of the line we use?',
    answer: 'No. As the two points slide along the line, the run and the rise change, but rise over run stays 4/5 = 0.8.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, RR());
    ctx.say();
    await ctx.play(AnimGroup([S.card.hide(), fadeOf([S.slope12, S.legs.mobs, S.top.mobs], 0.5)]));
    S.u = WD.U0.slice(); S.v = WD.V0.slice(); S.runs = new Set();
    const L = () => (S.u[0] <= S.v[0] ? S.u : S.v), R = () => (S.u[0] <= S.v[0] ? S.v : S.u);
    const val = () => { const run = R()[0] - L()[0], rise = R()[1] - L()[1]; return { run, rise }; };
    const ro = (S.ro = readoutOf(ctx, [
      { id: 'run', tex: '\\text{run}', value: () => val().run, color: K.gold },
      { id: 'rise', tex: '\\text{rise}', value: () => val().rise, color: K.pink },
      { id: 'ratio', tex: '\\tfrac{\\text{rise}}{\\text{run}}', color: K.teal,
        value: () => { const v = val(); return v.run ? `\\tfrac{${num(v.rise)}}{${num(v.run)}} = ${num(v.rise / v.run)}` : '\\text{—}'; } },
    ]));
    S.counter = T(runsText(), counterAt(ctx), { size: ctx.narrow ? 13 : 16, color: K.muted });
    await ctx.play(cam(ctx, WD.climbBox, ins(ro.inset(), counterIns(ctx)), 0.6));
    S.tLegs = CH17.legs(ctx.scene, L, R, { corner: 'h', colorRun: K.gold, colorRise: K.pink, arrows: true });
    const track = CH10.onSegment(WD.segA, WD.segB, { snapT: WD.snapT });
    const vt = (p) => `at ${CH10.num(p[0])}, ${CH10.num(p[1])}`;
    S.hu = CH10.handle(ctx.scene, S.u.slice(), { id: 'u', project: track, valueText: vt });
    S.hv = CH10.handle(ctx.scene, S.v.slice(), { id: 'v', project: track, valueText: vt });
    let told = false;
    const update = () => {
      S.counter.setContent(runsText());
      Object.assign(ctx.store, { u: S.u.slice(), v: S.v.slice(), runs: [...S.runs] });
      if (runsDone() && !told) {
        told = true;
        try { paint(ctx, [...RR(), TT('0.8', 'text')]); ctx.say(TWO_DONE, 'Any two points give the same slope.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    const wire = (h, key) => {
      h.on('change', (v) => { S[key] = v.p.slice(); ctx.scene.requestRender(); });
      h.on('release', () => {
        const last = h.releases[h.releases.length - 1];
        const run = Math.round(Math.abs(S.u[0] - S.v[0]) * 100) / 100;
        if (last && last.moved !== false && run > 0) S.runs.add(run);
        update();
      });
    };
    wire(S.hu, 'u'); wire(S.hv, 'v');
    await ctx.play(AnimGroup([S.tLegs.show({ runTime: 0.6 }), ro.show(), FadeIn(S.counter, { runTime: 0.4 }), S.hu.show(), S.hv.show()]));
    if (ctx.rebuilding) {
      if (ctx.store.u) { S.hu.setDraft(ctx.store.u); S.u = ctx.store.u.slice(); }
      if (ctx.store.v) { S.hv.setDraft(ctx.store.v); S.v = ctx.store.v.slice(); }
      S.runs = new Set(ctx.store.runs || []);
      S.counter.setContent(runsText());
      if (runsDone()) { paint(ctx, [...RR(), TT('0.8', 'text')]); ctx.say(TWO_DONE, 'Any two points give the same slope.'); }
      S.hu.lock(); S.hv.lock();
      return;
    }
    await ctx.explore({ done: runsDone, progress: () => Math.min(S.runs.size, 3) });
    S.hu.lock(); S.hv.lock();
    await moveOn(ctx);
  });

  // the two slope triangles: (0, 0) to (5, 4), and (5, 4) to (15, 12). First the goal (similar triangles keep one ratio),
  // then the equal angles that make them similar.
  beat('similar-idea', {
    learn: 'Why? Similar triangles keep one ratio of sides. If these two triangles are similar, their rise over run must match. Are they?',
    teach: 'Look at the two triangles.',
    ask: 'Why would it help to know that two triangles under the same line are similar?',
    answer: 'Similar triangles keep one ratio of corresponding sides. If the two triangles are similar, rise over run is the same for both, so the slope cannot depend on the two points.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, RR());
    ctx.say();
    await ctx.play(AnimGroup([S.ro.hide(), fadeOf([S.counter, S.tLegs.mobs, S.hu.mobs, S.hv.mobs], 0.5)]));
    await ctx.play(cam(ctx, WD.climbBox, {}, 0.6));
    const ls = sizeOf(ctx, 19, 15);
    S.l1 = CH17.legs(ctx.scene, WD.O, WD.U0, { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, size: ls });
    S.l2 = CH17.legs(ctx.scene, WD.U0, WD.top, { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, size: ls });
    S.l2.rise.set({ away: [40, 8] });
    await ctx.play(LaggedStart([S.l1.show({ runTime: 0.6 }), S.l2.show({ runTime: 0.6 })], { lagRatio: 0.5 }));
  });

  beat('same-angles', {
    learn: 'Both have a right angle. Their bottoms are horizontal, so parallel: the path meets them at equal angles (Corresponding Angles Property).',
    teach: 'Find the violet and the right angles.',
    ask: 'Why do the two triangles under the same line have equal angles?',
    answer: 'Each has a right angle where its legs meet. Their bottom legs are both horizontal, so they are parallel, and the line crosses them at equal angles (the Corresponding Angles Property).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.a1 = AN.arc(ctx.scene, WD.O, WD.c1, WD.U0, { rpx: sizeOf(ctx, 34, 24), color: K.violet, fill: 0.25, label: '', z: 9 });
    S.a2 = AN.arc(ctx.scene, WD.U0, WD.c2, WD.top, { rpx: sizeOf(ctx, 34, 24), color: K.violet, fill: 0.25, label: '', z: 9 });
    await ctx.play(LaggedStart([S.a1.show(), S.a2.show()], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.a1.flash(), S.a2.flash()]));
  });

  beat('why-same', {
    learn: 'So the triangles are similar (A.A. Similarity Theorem): the big one is the small one scaled up, and rise over run stays $\\tfrac{4}{5} = \\tfrac{8}{10}$.',
    teach: 'Watch the small triangle grow.',
    ask: 'Why do any two points of a line give the same slope?',
    answer: 'Their slope triangles have equal angles, so by the A.A. Similarity Theorem they are similar: one is the other scaled up, so their legs keep one ratio. Here 4/5 = 8/10.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('\\tfrac{4}{5} = \\tfrac{8}{10}')]);
    ctx.say();
    const tri = (S.tri = CH10.poly(ctx.scene, [{ id: 'o', p: WD.O }, { id: 'c', p: WD.c1 }, { id: 'u', p: WD.U0 }],
      { color: K.text, width: 2, fill: K.text, fillOpacity: 0.15, names: false, z: 4 }));
    await ctx.play(tri.show({ runTime: 0.6 }));
    await ctx.play(tri.moveTo(CH10.sim(WD.O, WD.c1, WD.U0, WD.c2), { runTime: 1.4 }));
    S.ratio = new Label(teal('\\tfrac{4}{5} = \\tfrac{8}{10}'), { at: [4, 9.4], size: sizeOf(ctx, 24, 18), color: K.teal, z: 22 });
    await ctx.play(Write(S.ratio, { runTime: 0.7 }));
  });

  // ================================================================== uphill and downhill
  const AB = [{ id: 's34', text: '\\dfrac{3}{4}', tex: true }, { id: 's43', text: '\\dfrac{4}{3}', tex: true }, { id: 's3', text: '3', tex: true }, { id: 'sm34', text: '-\\dfrac{3}{4}', tex: true }];
  const AB_SAY = {
    s34: ['Right: from A to B the run is 4 and the rise is 3, so the slope is $\\tfrac{3}{4}$.', [...RR(), TT('\\tfrac{3}{4}')]],
    s43: ['That\'s the run over the rise. Slope is rise over run: 3 up for 4 across, $\\tfrac{3}{4}$.', [...RR(), TT('\\tfrac{3}{4}')]],
    s3: ['3 is the rise alone. Divide it by the run, 4: the slope is $\\tfrac{3}{4}$.', [...RR(), TT('\\tfrac{3}{4}')]],
    sm34: ['From A to B the line goes up, so the rise is +3, and the slope is $\\tfrac{3}{4}$.', [TP('rise', 'text'), TT('\\tfrac{3}{4}')]],
  };
  const abLegs = (ctx) => CH17.legs(ctx.scene, WD.A, WD.B, { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, arrows: true, size: legLab(ctx) });
  // CD's rise label goes inside its triangle, clear of D's name and the y-axis
  const cdLegs = (ctx) => {
    const L = CH17.legs(ctx.scene, WD.C, WD.D, { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, arrows: true, size: legLab(ctx) });
    L.rise.set({ away: [6, 3], labelAt: 0.35 });
    return L;
  };
  // the slopes beside AB (above it, left of the y-axis and clear of the x-axis) and CD (below it, near C: its triangle is
  // too thin to hold the fraction without crossing the gold run)
  // (on a phone a little further left, clear of D's name and the arrow beside CD in sign)
  const abSlope = (ctx) => (ctx.narrow ? new Label(teal('\\tfrac{3}{4}'), { at: [-2.9, 1.05], size: 18, color: K.teal, z: 22 }) : slopeLab(ctx, WD.A, WD.B, '\\tfrac{3}{4}', 1.1, 0.35));
  const cdSlope = (ctx) => slopeLab(ctx, WD.C, WD.D, '-\\tfrac{2}{5}', -1, 0.25);
  beat('ab-guess', {
    learn: 'Here is segment AB on a grid. Count from A to B: across, then up. What is the slope of AB?',
    teach: 'Tap one of the four boxes below.',
    ask: 'Going from A to B, the segment goes 4 squares across and 3 squares up. What is its slope?',
    answer: '3/4: the run is 4 and the rise is 3, and the slope is rise over run. 4/3 is run over rise; 3 is the rise alone.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    S.gp = abPlane(ctx, true);
    const w = (S.abW = rowOptions(ctx, AB));
    camNow(ctx, ctx.narrow ? WD.abBoxG : WD.abBox, { bottom: w.inset().bottom });
    await ctx.play(S.gp.show({ runTime: 1 }));
    S.A = S.gp.point('A', WD.A, { nameDeg: 225, size: ptSize(ctx) });
    S.B = S.gp.point('B', WD.B, { nameDeg: 0, size: ptSize(ctx) });
    S.ab = segOf(WD.A, WD.B);
    await ctx.play(Succession([AnimGroup([S.A.show(), S.B.show()]), Create(S.ab, { runTime: 0.7 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 's34' });
    const s = AB_SAY[g] || AB_SAY.s34;
    paint(ctx, s[1]);
    ctx.say(s[0], 'The slope of AB is 3/4.');
    await ctx.play(w.reveal('s34'));
    S.abL = abLegs(ctx);
    await ctx.play(S.abL.show({ runTime: 0.7 }));
    S.abM = abSlope(ctx);
    await ctx.play(Write(S.abM, { runTime: 0.5 }));
    await ctx.wait(1);
  });

  const CD = [{ id: 'm25', text: '-\\dfrac{2}{5}', tex: true }, { id: 'p25', text: '\\dfrac{2}{5}', tex: true }, { id: 'm52', text: '-\\dfrac{5}{2}', tex: true }];
  const CD_SAY = {
    m25: 'Right: from C to D the run is 5, but the line drops 2, so the rise is −2. The slope is $-\\tfrac{2}{5}$.',
    p25: 'Going right, CD goes down, so its rise is −2, not 2. The slope is $-\\tfrac{2}{5}$.',
    m52: 'That\'s run over rise. Rise over run is −2 over 5: $-\\tfrac{2}{5}$.',
  };
  beat('cd-guess', {
    learn: 'Now segment CD. Count from C to D: across, then up or down. What is the slope of CD?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Going from C to D, the segment goes 5 squares across and 2 squares down. What is its slope?',
    answer: '−2/5: the run is 5 and, because the segment goes down, the rise is −2. 2/5 drops the sign; −5/2 is run over rise.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // AB dims (on a phone, where the view closes in on CD, it goes: dimmed, it sat under the Continue zone)
    const abAll = [S.ab, S.abM, ...S.abL.mobs, ...S.A.mobs, ...S.B.mobs];
    await ctx.play(AnimGroup([S.abW.hide(), ...(ctx.narrow ? [fadeOf(abAll, 0.5)]
      : abAll.filter((m) => m && m.scene).map((m) => E.Transform(m, { opacity: 0.3 }, { runTime: 0.5 })))]));
    const w = (S.cdW = rowOptions(ctx, CD));
    await ctx.play(cam(ctx, ctx.narrow ? WD.cdBoxG : WD.abBox, { bottom: w.inset().bottom }, 0.4));
    S.C = S.gp.point('C', WD.C, { nameDeg: 135, size: ptSize(ctx) });
    S.D = S.gp.point('D', WD.D, { nameDeg: 270, size: ptSize(ctx) });
    S.cd = segOf(WD.C, WD.D);
    await ctx.play(Succession([AnimGroup([S.C.show(), S.D.show()]), Create(S.cd, { runTime: 0.7 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm25' });
    paint(ctx, [...RR(), TT('-\\tfrac{2}{5}')]);
    ctx.say(CD_SAY[g] || CD_SAY.m25, 'The slope of CD is −2/5.');
    await ctx.play(w.reveal('m25'));
    S.cdL = cdLegs(ctx);
    await ctx.play(S.cdL.show({ runTime: 0.7 }));
    S.cdM = cdSlope(ctx);
    await ctx.play(Write(S.cdM, { runTime: 0.5 }));
    await ctx.wait(1);
  });

  beat('sign', {
    learn: 'So the sign of a slope tells its tilt: a positive slope climbs from left to right, and a negative slope falls.',
    teach: 'Compare the two segments\' slopes.',
    ask: 'What does the sign of a slope tell you?',
    answer: 'Which way the line tilts: a positive slope (AB, 3/4) climbs from left to right; a negative slope (CD, −2/5) falls.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // on a phone only the segments, the two arrows and the two slopes stay: the legs and their numbers go
    const n = ctx.narrow;
    const ab = [S.ab, S.abM, ...S.A.mobs, ...S.B.mobs].filter(Boolean);
    await ctx.play(AnimGroup([S.cdW.hide(), ...(n ? [...ab.map((m) => FadeIn(m, { to: 1, runTime: 0.5 })), fadeOf(S.cdL.mobs, 0.5)]
      : [...ab, ...S.abL.mobs].filter((m) => m.scene).map((m) => E.Transform(m, { opacity: 1 }, { runTime: 0.5 })))]));
    await ctx.play(cam(ctx, n ? WD.signBoxN : WD.abBox, {}, 0.5));
    // the arrows alone show the tilt (a word beside them landed on a leg); CD's runs between its slope and D
    S.up = FIG.arrow(ctx, [-2.4, -0.55], [0.4, 1.55], { off: n ? -9 : -16 });
    S.down = FIG.arrow(ctx, [-3.9, 3.16], [-1.6, 2.24], { off: n ? -9 : -16 });
    await ctx.play(LaggedStart([S.up.show(), S.down.show()], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([Indicate(S.abM, { scale: 1.3, runTime: 0.8 }), Indicate(S.cdM, { scale: 1.3, runTime: 0.8 })]));
  });

  // ================================================================== the formula
  const TAG1 = `\\mathrm{P}_1(${gold('x_1')},\\ ${pink('y_1')})`, TAG2 = `\\mathrm{P}_2(${gold('x_2')},\\ ${pink('y_2')})`;
  const DX = gold('x_2 - x_1'), DY = pink('y_2 - y_1');
  const L_WORD = `\\text{slope} = \\dfrac{${pink('\\text{rise}')}}{${gold('\\text{run}')}}`;
  const L_GEN = `\\text{slope} = \\dfrac{${DY}}{${DX}}`;
  const L_M = `${teal('m')} = \\dfrac{${DY}}{${DX}}`;
  const L_TOP = `${teal('m')} = \\dfrac{${pink('2 - (-1)')}}{${DX}}`;
  const L_BOTH = `${teal('m')} = \\dfrac{${pink('2 - (-1)')}}{${gold('1 - (-3)')}}`;
  const L_34 = `${teal('m')} = ${teal('\\dfrac{3}{4}')}`;
  beat('p-names', {
    learn: 'To skip counting squares and use coordinates alone, name the points as in the Distance Formula: left $P_1(x_1, y_1)$, right $P_2(x_2, y_2)$.',
    teach: 'Find the new names P₁ and P₂.',
    ask: 'Why do we give the two points new names, and what are they?',
    answer: 'To find the run and the rise from coordinates alone, without counting squares on a grid. As in the Distance Formula: the left point is P₁(x₁, y₁) and the right one P₂(x₂, y₂), read "P one", "x one" and so on.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.cd, S.cdM, S.cdL.mobs, S.C.mobs, S.D.mobs, S.up.mobs, S.down.mobs], 0.5),
      ...(ctx.narrow ? S.abL.mobs.map((m) => FadeIn(m, { to: 1, runTime: 0.5 })) : [])]));
    const u = ctx.uiScale, sz = sizeOf(ctx, 18, 14);
    // the tags take the places of the names A and B, which fade (formula-ab brings them back with coordinates)
    S.tag1 = new Label(TAG1, { at: WD.A, size: sz, color: K.text, align: 'right', dx: -12 * u, dy: 10 * u, z: 22 });
    S.tag2 = new Label(TAG2, { at: WD.B, size: sz, color: K.text, align: 'left', dx: 12 * u, dy: -8 * u, z: 22 });
    S.eqs = eqsOf(ctx);
    await ctx.play(cam(ctx, abBox(ctx), S.eqs.inset(), 0.6));
    await ctx.play(AnimGroup([fadeOf([S.A.label, S.B.label], 0.4),
      LaggedStart([Write(S.tag1, { runTime: 0.6 }), Write(S.tag2, { runTime: 0.6 })], { lagRatio: 0.5 })]));
  });

  beat('formula', {
    learn: 'From $P_1$ to $P_2$, x changes by $x_2 - x_1$: that\'s the run. And y changes by $y_2 - y_1$: that\'s the rise. Slope is rise over run.',
    teach: 'Watch the legs\' labels fly into the fraction.',
    ask: 'How are the run and the rise written with coordinates?',
    answer: 'The run is the change in x, x₂ − x₁, and the rise is the change in y, y₂ − y₁. So slope = (y₂ − y₁)/(x₂ − x₁).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('x_2 - x_1'), TP('y_2 - y_1')]);
    ctx.say();
    await ctx.play(S.eqs.add(L_WORD, { id: 'f' }).anim);
    const labs = [S.abL.run.label, S.abL.rise.label];
    await ctx.play(fadeOf(labs, 0.3));
    // the longer labels move along their legs, clear of the x-axis and the y-axis
    S.abL.set({ labels: { run: DX, rise: DY } });
    S.abL.run.set({ labelAt: 0.4 }); S.abL.rise.set({ labelAt: ctx.narrow ? 0.65 : 0.75 });
    for (const l of labs) l.style.opacity = 0;
    await ctx.play(AnimGroup(labs.map((l) => FadeIn(l, { runTime: 0.5 }))));
    await ctx.play(S.eqs.replace('f', L_GEN, { extra: labs, key: [['\\text{rise}', null], ['\\text{run}', null], [null, 'y_2 - y_1'], [null, 'x_2 - x_1']], runTime: 1.2 }));
  });

  beat('m-name', {
    learn: 'Slope gets its own letter, $m$: $m = (y_2 - y_1)/(x_2 - x_1)$. The y\'s on top, the x\'s below, $P_2$\'s coordinate first in both.',
    teach: 'Watch the word slope become m.',
    ask: 'What letter stands for slope, and how is the formula written with it?',
    answer: 'm. For a line through P₁(x₁, y₁) and P₂(x₂, y₂), m = (y₂ − y₁)/(x₂ − x₁): the y\'s on top, the x\'s below, with P₂\'s coordinate first in both.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m', 'tex'), TG('x_2 - x_1'), TP('y_2 - y_1')]);
    ctx.say();
    await ctx.play(S.eqs.replace('f', L_M, { key: [['\\text{slope}', 'm']], runTime: 1 }));
  });

  beat('formula-ab', {
    learn: 'Try it on AB, with A as $P_1$ and B as $P_2$. On top goes B\'s y-coordinate minus A\'s: $2 - (-1)$.',
    teach: 'Watch 2 and −1 fly into the top.',
    ask: 'With A(−3, −1) as P₁ and B(1, 2) as P₂, what goes on top of the fraction?',
    answer: 'B\'s y-coordinate minus A\'s: 2 − (−1).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('2 - (-1)')]);
    ctx.say();
    await ctx.play(fadeOf([S.tag1, S.tag2, S.A.label, S.B.label], 0.4));
    S.A.setLabel(true); S.B.setLabel(true);
    for (const l of [S.A.label, S.B.label]) { l.style.opacity = 0; if (!l.scene) ctx.scene.add(l); }
    await ctx.play(AnimGroup([S.A.label, S.B.label].map((l) => FadeIn(l, { runTime: 0.5 }))));
    await ctx.play(S.eqs.replace('f', L_TOP, { extra: [S.B.label, S.A.label], key: [['y_2', null], ['y_1', null], [null, '2'], [null, '-1']], runTime: 1.2 }));
  });

  beat('formula-ab-run', {
    learn: 'Below goes B\'s x-coordinate minus A\'s: $1 - (-3) = 4$. On top, $2 - (-1) = 3$. So $m = \\tfrac{3}{4}$, the slope we counted.',
    teach: 'Watch 1 and −3 fly into the bottom.',
    ask: 'What goes below, and what is the slope of AB?',
    answer: 'B\'s x-coordinate minus A\'s: 1 − (−3) = 4. With 2 − (−1) = 3 on top, m = 3/4, the slope counted on the grid.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('1 - (-3)'), TP('2 - (-1)'), TT('\\tfrac{3}{4}')]);
    ctx.say();
    await ctx.play(S.eqs.replace('f', L_BOTH, { extra: [S.B.label, S.A.label], key: [['x_2', null], ['x_1', null], [null, '1'], [null, '-3']], runTime: 1.2 }));
    await ctx.play(S.eqs.add(L_34, { id: 'v', runTime: 0.6 }).anim);
    await ctx.play(AnimGroup([S.abL.flash('both'), Indicate(S.abM, { scale: 1.3, runTime: 0.8 })]));
  });

  const ORDER = [{ id: 'same', text: 'No, m stays the same' }, { id: 'flip', text: 'Yes, m changes sign' }];
  const ORDER_SAY = {
    same: 'Right: in the new line, $m$ is $-\\tfrac{2}{5}$ again. Both differences change sign, and the signs cancel, so in the formula either point can be $P_1$.',
    flip: 'No change: in the new line, $m$ is $-\\tfrac{2}{5}$ again. Both differences change sign, and the signs cancel, so in the formula either point can be $P_1$.',
  };
  const L_CD = `${teal('m')} = \\dfrac{${pink('2 - 4')}}{${gold('-1 - (-6)')}} = ${teal('-\\dfrac{2}{5}')}`;
  const L_DC = `${teal('m')} = \\dfrac{${pink('4 - 2')}}{${gold('-6 - (-1)')}} = \\dfrac{${pink('2')}}{${gold('-5')}} = ${teal('-\\dfrac{2}{5}')}`;
  beat('order', {
    learn: 'With C as $P_1$, $m = -\\tfrac{2}{5}$. But we named the left point $P_1$. What if we break that rule, with D as $P_1$ and C as $P_2$? Does $m$ change?',
    teach: 'Tap one of the two boxes below.',
    ask: 'With C(−6, 4) as P₁ and D(−1, 2) as P₂, m = −2/5. If we break the left-first rule, with D as P₁ and C as P₂, does m change?',
    answer: 'No. m = (4 − 2)/(−6 − (−1)) = 2/(−5) = −2/5 again: both differences change sign, and the signs cancel. So in the formula either point can be P₁; only counting squares needs the left-to-right rule.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m', 'tex'), TT('-\\tfrac{2}{5}')]);
    ctx.say();
    await ctx.play(AnimGroup([S.eqs.clear(), fadeOf([S.ab, S.abM, S.abL.mobs, S.A.mobs, S.B.mobs], 0.5)]));
    S.C = S.gp.point('C', WD.C, { nameDeg: 120, coords: true, size: ptSize(ctx) });
    S.D = S.gp.point('D', WD.D, { nameDeg: 200, coords: true, size: ptSize(ctx) });
    S.cd = segOf(WD.C, WD.D);
    S.cdL = cdLegs(ctx);
    const w = (S.orderW = options(ctx, ORDER));
    await ctx.play(cam(ctx, cdBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.5));
    await ctx.play(AnimGroup([S.C.show(), S.D.show(), Create(S.cd, { runTime: 0.6 }), S.cdL.show({ runTime: 0.6 })]));
    await ctx.play(S.eqs.add(L_CD, { id: 'cd' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    paint(ctx, [TT('m', 'tex'), TT('-\\tfrac{2}{5}')]);
    ctx.say(ORDER_SAY[g] || ORDER_SAY.same, 'Swapping the points leaves m the same.');
    await ctx.play(w.reveal('same'));
    await ctx.play(S.eqs.add(L_DC, { id: 'dc' }).anim);
    await ctx.wait(1);
  });

  // ================================================================== flat, steep, vertical
  const FLAT = [{ id: 'zero', text: '0' }, { id: 'one', text: '1' }, { id: 'none', text: 'It has no slope' }];
  const FLAT_SAY = {
    zero: 'Right: a horizontal line never rises, so the rise is 0, and 0 divided by the run, 7, is 0.',
    one: 'Slope 1 means 1 up for every 1 across. A flat line goes 0 up: $\\tfrac{0}{7} = 0$.',
    none: 'It has one: the rise 0 over the run 7 is $\\tfrac{0}{7} = 0$.',
  };
  beat('flat', {
    learn: 'Now a horizontal line, through $(-5, 3)$ and $(2, 3)$. What is its slope?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the slope of the horizontal line through (−5, 3) and (2, 3)?',
    answer: '0: the run is 7, but the line never rises, so the rise is 0, and 0/7 = 0. Every horizontal line has slope 0.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.orderW.hide(), S.eqs.clear(), fadeOf([S.cd, S.cdL.mobs, S.C.mobs, S.D.mobs], 0.5)]));
    const w = (S.flatW = rowOptions(ctx, FLAT));
    await ctx.play(cam(ctx, ctx.narrow ? WD.flatBoxN : WD.abBox, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.5));
    S.hl = S.gp.line(WD.H1, WD.H2, { color: K.text, width: 2.5 });
    S.h1 = S.gp.point('h1', WD.H1, { name: '', coords: true, nameDeg: 90, size: ptSize(ctx) });
    S.h2 = S.gp.point('h2', WD.H2, { name: '', coords: true, nameDeg: ctx.narrow ? 270 : 300, size: ptSize(ctx) });
    await ctx.play(Succession([S.hl.show({ runTime: 0.8 }), AnimGroup([S.h1.show(), S.h2.show()])]));
    S.hL = CH17.legs(ctx.scene, WD.H1, WD.H2, { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels: { run: 'value' }, arrows: true, mark: false, size: legLab(ctx) });
    S.hL.run.set({ away: [-1.5, 6] });
    await ctx.play(S.hL.show({ runTime: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'zero' });
    paint(ctx, [...RR()]);
    ctx.say(FLAT_SAY[g] || FLAT_SAY.zero, 'A horizontal line has slope 0.');
    await ctx.play(w.reveal('zero'));
    await ctx.play(S.eqs.add(`${teal('m')} = \\dfrac{${pink('0')}}{${gold('7')}} = ${teal('0')}`, { id: 'h' }).anim);
    await ctx.wait(1);
  });

  // the turned line: its white dot rides a circle about O; the readout follows
  const ST_KEYS = ['up', 'down', 'flat'];
  const stDone = () => ST_KEYS.every((k) => S.stSeen && S.stSeen[k]);
  const stText = () => `${dotMark(S.stSeen.up)} steep uphill     ${dotMark(S.stSeen.down)} steep downhill     ${dotMark(S.stSeen.flat)} nearly flat`;
  const ST_DONE = 'Uphill, $m$ is positive; downhill, negative. The steeper the line, the farther $m$ is from 0; near straight up, it runs into the dozens.';
  beat('steeper', {
    learn: 'Drag the white dot to turn the line about O. Make it steep uphill, steep downhill and nearly flat, and watch $m$.',
    teach: 'Drag the dot to turn the line.',
    ask: 'As a line through O turns from nearly flat to steep, what happens to its slope m?',
    answer: 'The steeper the line, the farther m is from 0: steep uphill lines have large positive slopes, steep downhill lines large negative ones, nearly flat lines slopes near 0. Near straight up, m runs into the dozens.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('m', 'tex')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.stSeen = { up: false, down: false, flat: false };
    const p0 = AN.polar(WD.O, WD.stR, WD.st0);
    S.sp = p0.slice();
    const mOf = (p) => p[1] / p[0];
    const ro = (S.stRo = readoutOf(ctx, [
      { id: 'run', tex: '\\text{run}', value: () => S.sp[0], color: K.gold },
      { id: 'rise', tex: '\\text{rise}', value: () => S.sp[1], color: K.pink },
      { id: 'm', tex: 'm', value: () => mOf(S.sp), color: K.teal },
    ]));
    S.counter = T(stText(), counterAt(ctx), { size: ctx.narrow ? 12 : 16, color: K.muted });
    S.stp = CH17.plane(ctx.scene, { x: WD.stPlane.x, y: WD.stPlane.y, ticks: { every: 1, label: 2 }, grid: { every: 1, opacity: 0.2 } });
    camNow(ctx, WD.stBox, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(S.stp.show({ runTime: 0.9 }));
    const hp = () => S.sp;
    S.stLine = S.stp.line(WD.O, hp, { color: K.text, width: 2.5 });
    S.stLegs = CH17.legs(ctx.scene, WD.O, hp, { corner: 'h', colorRun: K.gold, colorRise: K.pink, mark: true });
    const track = CH10.onCircle(WD.O, WD.stR, { from: WD.stFrom, to: WD.stTo, snapDeg: 1 });
    S.hs = CH10.handle(ctx.scene, p0, { id: 'turn', project: track, valueText: (p) => `m is ${CH10.num(mOf(p))}` });
    let told = false;
    const update = () => {
      S.counter.setContent(stText());
      Object.assign(ctx.store, { sp: S.sp.slice(), seen: Object.assign({}, S.stSeen) });
      if (stDone() && !told) {
        told = true;
        try { ctx.say(ST_DONE, 'Steeper line, m farther from 0.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    S.hs.on('change', (v) => { S.sp = v.p.slice(); ctx.scene.requestRender(); });
    S.hs.on('release', () => {
      const m = mOf(S.sp);
      if (m > 2) S.stSeen.up = true;
      if (m < -2) S.stSeen.down = true;
      if (Math.abs(m) < 0.5) S.stSeen.flat = true;
      update();
    });
    await ctx.play(AnimGroup([S.stLine.show({ runTime: 0.7 }), S.stLegs.show({ runTime: 0.6 }), ro.show(), FadeIn(S.counter, { runTime: 0.4 }), S.hs.show()]));
    if (ctx.rebuilding) {
      if (ctx.store.sp) { S.hs.setDraft(ctx.store.sp); S.sp = ctx.store.sp.slice(); }
      if (ctx.store.seen) S.stSeen = Object.assign({}, ctx.store.seen);
      S.counter.setContent(stText());
      if (stDone()) ctx.say(ST_DONE, 'Steeper line, m farther from 0.');
      S.hs.lock();
      return;
    }
    await ctx.explore({ done: stDone, progress: () => ST_KEYS.filter((k) => S.stSeen[k]).length });
    S.hs.lock();
    await moveOn(ctx);
  });

  const VERT = [{ id: 'undef', text: 'It doesn\'t have one' }, { id: 'zero', text: '0' }, { id: 'big', text: 'A huge number, like 1000' }];
  const VERT_SAY = {
    undef: 'Right: the rise is 6 but the run is 0. No number times 0 makes 6, so 6 ÷ 0 has no answer: we say the slope is undefined.',
    zero: '0 is a flat line\'s slope. Here the run is 0, not the rise, and $\\tfrac{6}{0}$ has no value: the slope is undefined.',
    big: 'Nearly vertical lines have huge slopes, but no number fits vertical itself: $\\tfrac{6}{0}$ has no value. It\'s undefined.',
  };
  beat('vertical-guess', {
    learn: 'Now go all the way: a vertical line, through $(3, -2)$ and $(3, 4)$. What is its slope?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the slope of the vertical line through (3, −2) and (3, 4)?',
    answer: 'It has none: the rise is 6 but the run is 0, and 6 ÷ 0 has no answer. Every vertical line has an undefined slope. (0 is a horizontal line\'s slope.)',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eqs = eqsOf(ctx);
    S.gp = abPlane(ctx);
    const w = (S.vertW = options(ctx, VERT));
    camNow(ctx, WD.abBox, ins(S.eqs.inset(), { bottom: w.inset().bottom }));
    await ctx.play(S.gp.show({ runTime: 0.8 }));
    S.vl = S.gp.line(WD.V1, WD.V2, { color: K.text, width: 2.5 });
    S.v1 = S.gp.point('v1', WD.V1, { name: '', coords: true, nameDeg: 0, size: ptSize(ctx) });
    S.v2 = S.gp.point('v2', WD.V2, { name: '', coords: true, nameDeg: 0, size: ptSize(ctx) });
    await ctx.play(Succession([S.vl.show({ runTime: 0.8 }), AnimGroup([S.v1.show(), S.v2.show()])]));
    S.vL = CH17.legs(ctx.scene, WD.V1, WD.V2, { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels: { rise: 'value' }, arrows: true, mark: false, size: legLab(ctx) });
    S.vL.rise.set({ away: [10, 1] });
    // left of the bottom point; on a phone, under it (to its left it ran into the y-axis)
    S.run0 = new Label(gold('\\text{run} = 0'), Object.assign({ at: WD.V1, size: legLab(ctx), color: K.gold, z: 22 },
      ctx.narrow ? { dy: 22 * ctx.uiScale } : { align: 'right', dx: -14 * ctx.uiScale, dy: 4 * ctx.uiScale }));
    await ctx.play(AnimGroup([S.vL.show({ runTime: 0.6 }), Write(S.run0, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'undef' });
    paint(ctx, [...RR()]);
    ctx.say(VERT_SAY[g] || VERT_SAY.undef, 'A vertical line\'s slope is undefined.');
    await ctx.play(w.reveal('undef'));
    await ctx.play(S.eqs.add(`${teal('m')} = \\dfrac{${pink('6')}}{${gold('0')}}\\ ?`, { id: 'v' }).anim);
    await ctx.play(S.eqs.replace('v', `${teal('m')}\\ ${teal('\\text{is undefined}')}`, { runTime: 1 }));
    await ctx.wait(1);
  });

  // a gray line drawn across words of the card, read from where the card's words lie on stage
  function strike(ctx, card, first, last) {
    const textLab = card.mobs[card.mobs.length - 1];
    const box = () => {
      const el = textLab.el, host = ctx.scene.labels;
      if (!el || !host) return [[0, 0], [0, 0]];
      const words = [...el.children].filter((s) => s.textContent.trim());
      const i = words.findIndex((s) => s.textContent.trim() === first);
      if (i < 0) return [[0, 0], [0, 0]];
      let j = i;
      while (j < words.length - 1 && words[j].textContent.trim() !== last) j++;
      const h = host.getBoundingClientRect(), a = words[i].getBoundingClientRect(), b = words[j].getBoundingClientRect();
      const y = (a.top + a.bottom) / 2 - h.top;
      return [[a.left - h.left - 2, y], [b.right - h.left + 2, (b.top + b.bottom) / 2 - h.top]];
    };
    const m = new E.PathMob(box(), { space: 'hud', stroke: K.muted, width: 2.5, z: 46 });
    m.addUpdater(() => { m.pts = box(); });
    return m;
  }
  beat('confess', {
    learn: 'I have to confess: the card said every line gets a number, but a vertical line doesn\'t. Slope is only for nonvertical (not vertical) lines.',
    teach: 'Read the corrected card.',
    ask: 'What did the slope card get wrong, and how is it corrected?',
    answer: 'It said every line\'s direction gets a number, but a vertical line has no slope. Slope is defined only for nonvertical lines (lines that aren\'t vertical), and the card now says so.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // the figure shrinks to make room for the card, and "run = 0" would reach the y-axis: it goes
    await ctx.play(AnimGroup([S.vertW.hide(), S.eqs.clear(), fadeOf([S.run0], 0.4)]));
    const c = (S.card = cardOf(ctx, CARD));
    await ctx.play(cam(ctx, WD.abBox, c.inset(), 0.6));
    await ctx.play(c.show({ runTime: 0.6 }));
    S.strike = strike(ctx, c, 'every', 'line\'s');
    await ctx.play(Create(S.strike, { runTime: 0.6 }));
    await ctx.wait(ctx.rebuilding ? 0 : 1.2);
    await ctx.play(AnimGroup([c.hide(), FadeOut(S.strike, { runTime: 0.4 })]));
    S.card = cardOf(ctx, CARD2);
    await ctx.play(S.card.show({ runTime: 0.6 }));
    await ctx.play(S.card.flash());
  });

  // ================================================================== your turn
  // on a phone the box reaches further left, so the names of S and T keep clear of the Back zone
  // and before R joins (in the teaser) a phone gets a plane cut down around S and T, which then draws larger
  const ytBox = (ctx, full) => (!ctx.narrow ? WD.ytBox : full ? WD.ytBoxN : WD.ytBoxS);
  const ytPlane = (ctx, full) => (ctx.narrow && !full
    ? CH17.plane(ctx.scene, { x: WD.ytPlaneS.x, y: WD.ytPlaneS.y, ticks: { every: 1, label: [-8, -2, 2] }, grid: { every: 1, opacity: 0.2 } })
    : CH17.plane(ctx.scene, { x: WD.ytPlane.x, y: WD.ytPlane.y, ticks: { every: 1, label: [-6, -2, 2, 4, 6, 8] }, grid: { every: 1, opacity: 0.2 } }));
  const ytPoints = (ctx) => {
    const sz = ptSize(ctx);
    S.pS = S.yp.point('S', WD.S, { coords: true, nameDeg: 135, size: sz });
    S.pT = S.yp.point('T', WD.T, { coords: true, nameDeg: 200, size: sz });
  };
  // ST's slope inside its triangle, near the top where it is widest (outside, it sat on the axis number −6)
  // (on a phone's cut-down plane, where the triangle is too thin for it, right of T, well below the x-axis's numbers)
  const ytSlope = (ctx, out) => (out ? new Label(teal('-2'), { at: [-3.1, -2.2], size: sizeOf(ctx, 22, 18), color: K.teal, z: 22 }) : slopeLab(ctx, WD.S, WD.T, '-2', 0.6, 0.3));
  // the formula with S as P₁ and T as P₂: the coordinates fly in (your-turn), then the two differences are worked out (your-turn-why)
  const L_ST1 = `${teal('m')} = \\dfrac{${pink('-2 - 2')}}{${gold('-4 - (-6)')}}`;
  const L_ST2 = `${teal('m')} = \\dfrac{${pink('-4')}}{${gold('2')}} = ${teal('-2')}`;
  const YT = [{ id: 'm2', text: '-2', tex: true }, { id: 'p2', text: '2', tex: true }, { id: 'mhalf', text: '-\\dfrac{1}{2}', tex: true }];
  const YT_SAY = {
    m2: 'Right: from S to T the run is $-4 - (-6) = 2$ and the rise is $-2 - 2 = -4$. The slope is −4/2 = −2.',
    p2: 'Tempting, but no. The next step shows why.',
    mhalf: 'That\'s run over rise, 2/(−4). Slope is rise over run: −4/2 = −2.',
  };
  beat('your-turn', {
    learn: 'Your turn. Segment ST runs from $S(-6, 2)$ to $T(-4, -2)$. What is its slope?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Segment ST runs from S(−6, 2) to T(−4, −2). What is its slope?',
    answer: '−2: the run is −4 − (−6) = 2 and the rise is −2 − 2 = −4, so the slope is −4/2 = −2. The tempting answer is 2, which drops the sign of the downhill rise.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.yp = ytPlane(ctx);
    S.eqs = eqsOf(ctx, { maxNarrow: 2 });
    const w = (S.ytW = rowOptions(ctx, YT, { markWrong: true }));
    camNow(ctx, ytBox(ctx), ins(S.eqs.inset(), { bottom: w.inset().bottom }));
    await ctx.play(S.yp.show({ runTime: 0.9 }));
    ytPoints(ctx);
    S.st = segOf(WD.S, WD.T);
    await ctx.play(Succession([AnimGroup([S.pS.show(), S.pT.show()]), Create(S.st, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm2' });
    paint(ctx, [TG('-4 - (-6)'), TP('-2 - 2')]);
    ctx.say(YT_SAY[g] || YT_SAY.m2, 'The slope of ST is −2.');
    await ctx.play(w.reveal('m2'));
    // the formula, then S's and T's coordinates fly into it (S is P₁, T is P₂)
    await ctx.play(S.eqs.add(L_M, { id: 'st', runTime: 0.6 }).anim);
    await ctx.play(S.eqs.replace('st', L_ST1, { extra: [S.pT.label, S.pS.label],
      key: [['y_2', null], ['y_1', null], ['x_2', null], ['x_1', null], [null, '-2'], [null, '2'], [null, '-4'], [null, '-6']], runTime: 1.2 }));
    await ctx.wait(1);
  });

  beat('your-turn-why', {
    learn: '2 is tempting: 2 across and 4 down are right. But ST goes downhill, so its rise is −4 and its slope is −4/2 = −2.',
    teach: 'Follow the dot from S to T.',
    ask: 'Why is the slope of ST −2 and not 2?',
    answer: 'Going from S (the left point) to T, the segment moves 2 across and 4 down. A rise that goes down is negative, −4, so the slope is −4/2 = −2. A downhill segment always has a negative slope.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('rise', 'text'), TP('−4', 'text'), TT('−2', 'text')]);
    ctx.say();
    await ctx.play(S.ytW.hide());
    await ctx.play(cam(ctx, ytBox(ctx), S.eqs.inset(), 0.5));
    S.ytL = CH17.legs(ctx.scene, WD.S, WD.T, { corner: 'h', colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, arrows: true, size: legLab(ctx) });
    S.ytL.rise.set({ away: [-10, 0], labelAt: 0.3 });
    const dot = (S.walker = new E.Dot(WD.S, { r: 6, style: { fill: K.text, stroke: 'none', width: 0 }, z: 12 }));
    ctx.scene.add(dot);
    const corner = [WD.T[0], WD.S[1]];
    // the legs draw one after the other (each with its arrowhead) while the dot walks them: 2 across, then 4 down
    await ctx.play(AnimGroup([S.ytL.show({ runTime: 1, lag: 1 }),
      Succession([E.MoveAlong(dot, [WD.S, corner], { runTime: 1 }), E.Wait(0.2), E.MoveAlong(dot, [corner, WD.T], { runTime: 1 })])]));
    // the two differences worked out: −2 − 2 is the rise −4, −4 − (−6) the run 2
    await ctx.play(S.eqs.replace('st', L_ST2, { key: [['-2 - 2', null], ['-4 - (-6)', null]], runTime: 1.2 }));
    S.ytM = ytSlope(ctx, ctx.narrow);
    await ctx.play(Write(S.ytM, { runTime: 0.5 }));
  });

  // ================================================================== back to the airplane
  const RESOLVE_SAY = {
    p08: 'You picked 0.8 meter: right. The slope is $\\tfrac{12}{15} = \\tfrac{4}{5} = 0.8$, so the plane climbs 0.8 meter per meter forward.',
    p125: 'You picked 1.25 meters, which is $\\tfrac{15}{12}$: run over rise. Rise over run is $\\tfrac{12}{15} = 0.8$ meter up per meter forward.',
    p3: 'You picked 3 meters, which is 15 − 12. Steepness divides, not subtracts: $\\tfrac{12}{15} = 0.8$ meter up per meter forward.',
  };
  beat('resolve', {
    learn: 'The path\'s slope is $\\tfrac{12}{15} = \\tfrac{4}{5} = 0.8$: the plane climbs 0.8 meter for every meter it moves forward.',
    teach: 'Check your guess.',
    ask: 'How many meters does the plane climb for each meter it moves forward?',
    answer: 'The slope of its path is 12/15 = 4/5 = 0.8, so it climbs 0.8 meter for every meter forward. 1.25 = 15/12 is run over rise; 3 = 15 − 12 subtracts instead of dividing.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('\\tfrac{12}{15}'), TT('\\tfrac{4}{5}'), TT('0.8')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eqs = eqsOf(ctx);
    S.cl = climbPlane(ctx);
    camNow(ctx, WD.climbBox, S.eqs.inset());
    S.path = climbPath();
    await ctx.play(AnimGroup([S.cl.show({ runTime: 0.8 }), Create(S.path, { runTime: 0.8 })]));
    S.top = climbTop(ctx);
    S.legs = climbLegs(ctx, { run: 'value', rise: 'value' });
    await ctx.play(AnimGroup([S.top.show(), S.legs.show({ runTime: 0.6 })]));
    await ctx.play(S.eqs.add(`${teal('m')} = ${teal('\\dfrac{12}{15}')}`, { id: 'r' }).anim);
    await ctx.play(S.eqs.note('\\div 3', { id: 'n3', near: 'r' }).anim);
    await ctx.play(S.eqs.replace('r', `${teal('m')} = ${teal('\\dfrac{4}{5}')} = ${teal('0.8')}`, { key: [['12', '4'], ['15', '5']], runTime: 1.2 }));
    // the "÷ 3" note has done its work
    await ctx.play(S.eqs.remove('n3'));
    const w = (S.steepW = rowOptions(ctx, STEEP));
    w.setDraft(S.steep); w.lock();
    await ctx.play(cam(ctx, WD.climbBox, ins(S.eqs.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 1.2);
    paint(ctx, [TT('0.8'), TT('\\tfrac{12}{15}'), TT('\\tfrac{4}{5}')]);
    ctx.say(RESOLVE_SAY[S.steep] || RESOLVE_SAY.p08, 'It climbs 0.8 meter per meter.');
    await ctx.play(w.reveal('p08'));
    await ctx.play(S.legs.flash('both'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Slope $m = \\dfrac{\\text{rise}}{\\text{run}} = \\dfrac{y_2 - y_1}{x_2 - x_1}$, the same for any two points of the line.',
    'Uphill lines have positive slopes, downhill lines negative ones, horizontal lines 0.',
    'A vertical line has no slope: its slope is undefined.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep: what slope is, what its sign tells you, and which lines have none.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'Slope m = rise/run = (y₂ − y₁)/(x₂ − x₁), the same for any two points of the line. Uphill lines have positive slopes, downhill lines negative ones, horizontal lines 0. A vertical line has no slope: its slope is undefined.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 640 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: in this triangle, RT has slope $\\tfrac{1}{2}$ and ST has slope $-2$, and they meet at a right angle. Is that a coincidence?',
    teach: 'Next: Parallel and Perpendicular Lines',
    ask: 'In triangle RST, RT has slope 1/2 and ST has slope −2, and they meet at a right angle. How might the slopes of perpendicular lines be related?',
    answer: 'The next lesson shows that two lines that aren\'t vertical are perpendicular exactly when their slopes multiply to −1: (1/2)(−2) = −1. Parallel lines have equal slopes.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('\\tfrac{1}{2}'), TT('-2', 'tex')]);
    await wipe(ctx);
    ctx.say();
    S.yp = ytPlane(ctx, true);
    camNow(ctx, ytBox(ctx, true));
    await ctx.play(S.yp.show({ runTime: 0.8 }));
    ytPoints(ctx);
    S.pR = S.yp.point('R', WD.R, { coords: true, nameDeg: 160, size: ptSize(ctx) });
    S.st = segOf(WD.S, WD.T);
    S.rt = segOf(WD.T, WD.R);
    S.rs = segOf(WD.S, WD.R, { stroke: K.muted, width: 2 });
    await ctx.play(AnimGroup([S.pS.show(), S.pT.show(), S.pR.show()]));
    await ctx.play(LaggedStart([Create(S.st, { runTime: 0.6 }), Create(S.rt, { runTime: 0.6 }), Create(S.rs, { runTime: 0.6 })], { lagRatio: 0.5 }));
    S.tMark = AN.arc(ctx.scene, WD.T, WD.S, WD.R, { right: true, rpx: sizeOf(ctx, 16, 12), color: K.text, width: 1.6, label: '', z: 9 });
    S.mST = ytSlope(ctx);
    S.mRT = slopeLab(ctx, WD.T, WD.R, '\\tfrac{1}{2}', -0.8, 0.7);
    await ctx.play(AnimGroup([S.tMark.show(), Write(S.mST, { runTime: 0.5 }), Write(S.mRT, { runTime: 0.5 })]));
  });

  root.LESSON = { title: 'Slope', beats, tint: [] };
})(window);
