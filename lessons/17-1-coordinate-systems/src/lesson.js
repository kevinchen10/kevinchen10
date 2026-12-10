// "Coordinate Systems": the opening quote, then the beats, written for someone meeting the idea for the first time: every object
// is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (map)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: gold the x-coordinates (the foot on the x-axis, its number, the letter x in formulas),
// pink the y-coordinates (the foot on the y-axis, its number, the letter y), teal the distance 5 on the number line. White the
// points, their names, the axes and the number line; gray the map sheet, the grid, the tick numbers, the quadrant numerals and
// the notes. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, Dot, Line, Poly } = E;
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
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const begin = (ctx) => { S.nw = ctx.narrow; };
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), teal = (s) => col(K.teal, s), gray = (s) => col(K.muted, s);
  const num = (v, dp = 1) => CH10.num(Math.round(v * 10 ** dp) / 10 ** dp, { dp, tex: true });
  // a pair written with its x gold and its y pink
  const pairC = (p, dp = 1) => `(${gold(num(p[0], dp))},\\ ${pink(num(p[1], dp))})`;
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  // (at most three tinted symbols in any caption). x and y are tinted only inside formulas: the axis names on screen are white.
  const PATTERNS = ['x', 'y', 'x-coordinate', 'y-coordinate', 'x-coordinates', 'y-coordinates', '3', '4', '−5', '2', '5'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold, 'text'], TP = (p) => [p, K.pink, 'text'], TT = (p) => [p, K.teal, 'text'];
  const XY = [['x', K.gold, 'tex'], ['y', K.pink, 'tex']];
  const XC = [TG('x-coordinate'), TG('x-coordinates')], YC = [TP('y-coordinate'), TP('y-coordinates')];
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
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 20 : 24, gap: ctx.narrow ? 6 : 10, width: 240 }, o));
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 17 : 20, place: ctx.narrow ? 'top' : 'right' });
  const MAP = WD.mapBox, PLANE = WD.planeBox, LINE = WD.lineBox, LINE_DIM = WD.lineDimBox;
  // the plane: both axes from −6 to 6, numbered every 1, a faint grid, the quadrant numerals (each part is shown when its beat comes)
  const makePlane = (ctx) => CH17.plane(ctx.scene, { x: WD.span, y: WD.span, grid: { every: 1 }, quadrants: true });
  // the 0 under the crossing (the plane never writes 0; on the one numbered line it is needed, until O takes its place)
  // (shift 0: centered under the crossing; shift 1: below-left of it, where O will sit, so the upright y-axis does not cross it)
  const zeroLabel = (ctx) => {
    const lab = new Label('0', { at: [0, 0], size: ctx.narrow ? 13 : 15, color: K.muted, z: 3 });
    lab.shift = 0;
    lab.addUpdater(() => {
      const u = ctx.uiScale, m = W.measure('0', { tex: true, size: lab.size * u });
      lab.dy = (6 - lab.shift) * u + m.h / 2; lab.dx = -lab.shift * (5 * u + m.w / 2);
    });
    return lab;
  };
  const spotAt = () => [3, S.sy];
  // a gray number under the x-axis in the plane's own style: on a phone the plane shows only every other number, so the point
  // at 3 of the distance question gets its number this way while the learner counts the steps
  const tickLabel = (ctx, v) => {
    const tex = num(v, 0), lab = new Label(tex, { at: [v, 0], size: ctx.narrow ? 13 : 15, color: K.muted, z: 3 });
    lab.addUpdater(() => { const u = ctx.uiScale, m = W.measure(tex, { tex: true, size: lab.size * u }); lab.dy = 6 * u + m.h / 2; });
    return lab;
  };

  // ================================================================== the hook: a map with one spot
  beat('map', {
    learn: 'Books on reading maps usually begin with one idea: coordinates, a way to say exactly where a place is. Here\'s a map with one spot marked.',
    teach: 'Watch the map and its spot appear.',
    ask: 'What do books on reading maps usually begin with?',
    answer: 'With coordinates: a way to say exactly where a place is. A plain map sheet with one marked spot shows the job they do.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.map = FIG.map(ctx);
    camNow(ctx, MAP);
    await ctx.play(S.map.show());
  });

  const HOW = [{ id: 'n1', text: 'One number' }, { id: 'n2', text: 'Two numbers' }, { id: 'n3', text: 'Three numbers' }];
  beat('how-many', {
    learn: 'Suppose you had to say exactly where the spot is, using only numbers. How many numbers would it take on a flat sheet?',
    teach: 'Tap One, Two or Three numbers below.',
    ask: 'To tell someone exactly where a spot on a flat map is, using only numbers, how many numbers do you need?',
    answer: 'Held until the lesson finds out: two. One number fixes only where a spot is from left to right; a second one is needed for its height.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.howW = options(ctx, HOW));
    await ctx.play(cam(ctx, MAP, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.how = await ctx.ask(w, { default: 'n2' });
    ctx.say('Your guess is saved. We\'ll build the tool for the job and check your guess along the way.', 'Guess saved for later.');
    await ctx.play(AnimGroup([Indicate(S.map.ring, { scale: 1.4, runTime: 0.8 }), Indicate(S.map.dot, { scale: 1.4, runTime: 0.8 })]));
    await ctx.wait(1);
  });

  // ================================================================== one numbered line
  beat('ruler', {
    learn: 'Start with one line. The Ruler Postulate gives each point one number, its coordinate, and each number one point.',
    teach: 'Watch the numbered line draw on.',
    ask: 'What does the Ruler Postulate say about the points of a line?',
    answer: 'They can be numbered so that every point gets exactly one number, its coordinate, and every number belongs to exactly one point.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.howW.hide(), S.map.dim(0.2)]));
    await ctx.play(cam(ctx, MAP, {}, 0.5));
    S.pl = makePlane(ctx);
    S.zero = zeroLabel(ctx);
    await ctx.play(S.pl.show({ parts: ['x', 'ticks', 'numbers'] }));
    await ctx.play(Write(S.zero, { runTime: 0.4 }));
  });

  const DIST = [{ id: 'd5', text: '5' }, { id: 'd1', text: '1' }, { id: 'dm5', text: '−5' }];
  const DIST_SAY = {
    d5: 'Right: 2 steps from −2 to 0, then 3 more to 3. That\'s 5 steps in all.',
    d1: '1 is 3 − 2, which forgets that −2 is left of 0. Count the steps: 2 to reach 0, then 3 more, 5 in all.',
    dm5: 'A distance is never negative. Count the steps from −2 to 3: 2 to reach 0, then 3 more, 5 in all.',
  };
  beat('line-dist', {
    learn: 'Here are two points on the line, at −2 and 3. How far apart are they?',
    teach: 'Tap 5, 1 or −5 below.',
    ask: 'Two points on a numbered line sit at −2 and 3. How far apart are they?',
    answer: '5: two steps from −2 to 0, then three more to 3. Taking 3 − 2 = 1 forgets that −2 is on the other side of 0, and a distance is never negative.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.lineDots = WD.line.map((v) => new Dot([v, 0], { r: 6, style: { fill: K.text, stroke: K.black, width: 2 }, z: 12 }));
    S.ask5 = new Label('?', { at: [0.5, 0.5], size: ctx.narrow ? 20 : 24, color: K.muted, z: 22 });
    S.three = ctx.narrow ? tickLabel(ctx, WD.line[1]) : null;
    await ctx.play(LaggedStart([...S.lineDots, ...(S.three ? [S.three] : [])].map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.5 }));
    await ctx.play(Write(S.ask5, { runTime: 0.4 }));
    const w = (S.distW = options(ctx, DIST));
    await ctx.play(cam(ctx, LINE, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd5' });
    paint(ctx, [TT('5')]); // teal starts with the reveal, never in the question
    ctx.say(DIST_SAY[g] || DIST_SAY.d5, 'The two points are 5 apart.');
    await ctx.play(w.reveal('d5'));
    S.br = FIG.bracket(ctx, WD.line[0], WD.line[1], teal('5'), K.teal);
    await ctx.play(AnimGroup([FadeOut(S.ask5, { runTime: 0.3 }), S.br.show()]));
    await ctx.wait(1);
  });

  beat('abs', {
    learn: 'The Ruler Postulate gives a rule for this: a distance is the absolute value of the coordinates\' difference. Here that is ${\\lvert 3 - (-2) \\rvert}$.',
    teach: 'Watch the difference appear.',
    ask: 'How does the Ruler Postulate give the distance between the points at −2 and 3?',
    answer: 'Subtract one coordinate from the other and take the absolute value: |3 − (−2)|. The absolute value keeps a distance from being negative, whichever point comes first.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(S.distW.hide());
    await ctx.play(cam(ctx, LINE, eq.inset(), 0.6));
    await ctx.play(eq.add('\\lvert 3 - (-2) \\rvert', { id: 'd' }).anim);
  });

  beat('abs-step', {
    learn: 'Subtracting −2 is the same as adding 2, so ${\\lvert 3 - (-2) \\rvert = \\lvert 3 + 2 \\rvert = 5}$, the 5 steps we counted.',
    teach: 'Watch the difference turn into 5.',
    ask: 'Why does |3 − (−2)| equal |3 + 2|, and what is it?',
    answer: 'Subtracting −2 is the same as adding 2, so |3 − (−2)| = |3 + 2| = 5, the 5 steps counted from −2 to 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TT('5'), ['5', K.teal, 'tex']]);
    ctx.say();
    await ctx.play(S.eqs.replace('d', `\\lvert 3 + 2 \\rvert = ${teal('5')}`, { runTime: 1.2 }));
    await ctx.play(Indicate(S.br.label, { scale: 1.4, runTime: 0.8 }));
  });

  beat('one-dim', {
    learn: 'A line numbered this way is a one-dimensional coordinate system: you can only move along it, so one number names each point.',
    teach: 'Read the gray words under the line.',
    ask: 'What is a one-dimensional coordinate system?',
    answer: 'A line numbered by the Ruler Postulate. You can only move along it, so a single number, the coordinate, names each of its points.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.lineDots, S.br.mobs, S.three], 0.5), S.eqs.clear()]));
    await ctx.play(cam(ctx, LINE_DIM, {}, 0.5));
    S.way = FIG.oneWay(ctx, 'along the line only: one number per point');
    await ctx.play(S.way.show());
  });

  // ================================================================== a spot off the line
  beat('spot-above', {
    learn: 'Our map spot sits off the line, so it has no number yet. Drop a perpendicular to the line: where it lands, its *foot*, is at 3.',
    teach: 'Watch the dashed line drop down.',
    ask: 'A spot sits off the numbered line. How can it be given a number from the line?',
    answer: 'Drop a perpendicular from the spot to the line. The point where it meets the line is its foot; for our spot the foot is at 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3')]);
    ctx.say();
    S.sy = WD.spot[1];
    S.spot = S.pl.point('spot', spotAt, { name: '' });
    await ctx.play(AnimGroup([fadeOf(S.way.mobs, 0.5), fadeOf([S.map.sheet, S.map.fold, S.map.ring, S.map.dot], 0.8), S.spot.show()]));
    S.dx = S.pl.drops(spotAt, { to: 'x', colorX: K.gold, values: true });
    await ctx.play(S.dx.show({ runTime: 1 }));
  });

  const ENOUGH = [{ id: 'yes', text: 'Yes, 3 is enough' }, { id: 'no', text: 'No, 3 is not enough' }];
  const ENOUGH_SAY = {
    no: 'Right: every spot straight above or below that foot drops to 3 as well. One number can\'t tell them apart.',
    yes: 'Not quite: every spot straight above or below the foot also drops to 3. Try it in the next step.',
  };
  beat('enough', {
    learn: 'Does the single number 3 tell us exactly where the spot is?',
    teach: 'Tap Yes or No below.',
    ask: 'The spot\'s foot on the line is at 3. Does that one number tell exactly where the spot is?',
    answer: 'No. Every spot straight above or below the foot drops to 3 as well, so one number can\'t tell them apart.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3')]);
    ctx.say();
    const w = (S.enoughW = options(ctx, ENOUGH));
    await ctx.play(cam(ctx, MAP, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(ENOUGH_SAY[g] || ENOUGH_SAY.no, 'One number is not enough.');
    await ctx.play(w.reveal('no'));
    await ctx.wait(1);
  });

  // the spot slides up and down the line x = 3
  const heightsState = () => { const hs = S.heights || []; return { n: hs.length, below: hs.some((y) => y < 0) }; };
  const heightsDone = () => { const s = heightsState(); return s.n >= 3 && s.below; };
  const heightsText = () => { const s = heightsState(); return `heights: ${Math.min(s.n, 3)} of 3     ${dotMark(s.below)} one below the line`; };
  const SLIDE_DONE = 'Every height gives the same foot, 3. One number tells where along the line, but nothing about how high.';
  beat('slide-spot', {
    learn: 'The spot is now a white dot you can drag. Drag it up and down, even below the line, and watch where its foot lands.',
    teach: 'Drag the white dot up and down.',
    ask: 'As the spot moves straight up and down, where does its foot land?',
    answer: 'Always at 3. Every height gives the same foot, so the one number says where along the line the spot is, but nothing about how high.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3')]);
    ctx.say();
    const n = ctx.narrow;
    S.heights = [];
    S.guide = Line([3, -4.5], [3, 4.5], { stroke: K.muted, width: 1.5, dash: '3 6', z: 3 });
    const ro = (S.ro = readoutOf(ctx, [{ id: 'foot', tex: '\\text{foot}', value: () => 3, color: K.gold, dp: 0 }]));
    S.counter = T(heightsText(), counterAt(ctx), { size: n ? 13 : 16, color: K.muted });
    await ctx.play(AnimGroup([S.enoughW.hide(), Create(S.guide, { runTime: 0.6 }), ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    await ctx.play(cam(ctx, MAP, ins(ro.inset(), counterIns(ctx)), 0.5));
    const h = (S.hSpot = CH10.handle(ctx.scene, spotAt(), {
      id: 'spot', label: '', project: (p) => [3, Math.max(-4.5, Math.min(4.5, Math.round(p[1] * 2) / 2))],
      valueText: (p) => `height ${CH10.num(p[1])}`,
    }));
    let told = false;
    const update = () => {
      S.counter.setContent(heightsText());
      ctx.store.heights = S.heights.slice(); ctx.store.sy = S.sy;
      if (heightsDone() && !told) {
        told = true;
        try { ctx.say(SLIDE_DONE, 'The foot stays at 3.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    h.on('change', (v) => { S.sy = v.p[1]; ctx.scene.requestRender(); });
    h.on('release', () => {
      const last = h.releases[h.releases.length - 1];
      if (last && last.moved !== false && !S.heights.some((y) => Math.abs(y - S.sy) < 1e-9)) S.heights.push(S.sy);
      update();
    });
    if (ctx.rebuilding) {
      S.heights = (ctx.store.heights || []).slice();
      if (ctx.store.sy !== undefined) h.setDraft([3, ctx.store.sy]);
      S.counter.setContent(heightsText());
      if (heightsDone()) ctx.say(SLIDE_DONE, 'The foot stays at 3.');
      h.lock();
      return;
    }
    await ctx.play(h.show());
    await ctx.explore({ done: heightsDone, progress: () => Math.min(heightsState().n, 3) + (heightsState().below ? 1 : 0) });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== the second line
  const NEED = [{ id: 'perp', text: 'A second numbered line, at right angles' }, { id: 'same', text: 'A second line on top of the first' }, { id: 'long', text: 'A longer first line' }];
  const NEED_SAY = {
    perp: 'Right: a numbered line pointing straight up catches the height, as the first line catches the left-right place.',
    same: 'A line on top of the first gives the same 3 again. The second line has to point a new way: straight up.',
    long: 'A longer line still gives only 3. The height needs a line that points another way: straight up.',
  };
  beat('need-second', {
    learn: 'We need a second number that measures the height. What could give it to us?',
    teach: 'Tap one of the three ideas below.',
    ask: 'One number gives only the foot on the line. What could give a second number, one that measures the height?',
    answer: 'A second numbered line at right angles to the first, pointing straight up: it catches the height as the first line catches the left-right place. A line on top of the first, or a longer one, gives the same 3 again.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3')]);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.hSpot.mobs, S.guide, S.counter], 0.4), S.ro.hide(), E.tween(S, { sy: WD.spot[1] }, { runTime: 0.8 })]));
    const w = (S.needW = options(ctx, NEED));
    await ctx.play(cam(ctx, MAP, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'perp' });
    ctx.say(NEED_SAY[g] || NEED_SAY.perp, 'A second numbered line, straight up.');
    await ctx.play(w.reveal('perp'));
    await ctx.wait(1);
  });

  beat('y-axis', {
    learn: 'Here it is: a copy of the numbered line, turned a quarter turn about its 0. The two lines are perpendicular and cross at 0 on each.',
    teach: 'Watch the copy turn up into place.',
    ask: 'Where does the second numbered line come from, and how does it sit against the first?',
    answer: 'It is a copy of the first, turned a quarter turn about its 0. The two lines are perpendicular and cross at the 0 of each.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.needW.hide());
    await ctx.play(cam(ctx, PLANE, {}, 0.8));
    await ctx.play(AnimGroup([S.pl.swingY({ runTime: 1.6 }), E.tween(S.zero, { shift: 1 }, { runTime: 0.6 })]));
    S.right = AN.arc(ctx.scene, [0, 0], [1, 0], [0, 1], { color: K.text, rpx: ctx.narrow ? 11 : 14, width: 1.6, label: '', right: true, z: 9 });
    await ctx.play(S.right.show());
  });

  beat('axes', {
    learn: 'These are the axes, the flat x-axis and the upright y-axis: two directions, so a two-dimensional coordinate system.',
    teach: 'Find x and y at the axes\' ends.',
    ask: 'What are the two numbered lines called, and what do they make together?',
    answer: 'The axes: the horizontal one is the x-axis and the vertical one the y-axis. Together they form a two-dimensional coordinate system: two directions, so two numbers for each point.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(S.right.hide());
    await ctx.play(S.pl.show({ parts: ['names'] }));
    await ctx.play(AnimGroup([...S.pl.part('arrows').map((m) => Indicate(m, { scale: 1.6, runTime: 0.8 })), ...S.pl.part('names').map((m) => Indicate(m, { scale: 1.4, runTime: 0.8 }))]));
  });

  beat('origin', {
    learn: 'The point where the axes cross, 0 on both, gets the letter O. It\'s called the origin: everything is measured from it.',
    teach: 'Find the letter O where the axes cross.',
    ask: 'What is the point where the axes cross called?',
    answer: 'The origin, labeled with the capital letter O. It is 0 on both axes, and every coordinate is measured from it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.oDot = new Dot([0, 0], { r: 4, style: { fill: K.text, stroke: 'none', width: 0 }, z: 9 });
    await ctx.play(AnimGroup([FadeOut(S.zero, { runTime: 0.4 }), FadeIn(S.oDot, { runTime: 0.4 })]));
    await ctx.play(S.pl.show({ parts: ['origin'] }));
    const ring = new Dot([0, 0], { r: 16, style: { fill: 'none', stroke: K.text, width: 2 }, z: 9 });
    await ctx.play(Succession([FadeIn(ring, { runTime: 0.3 }), AnimGroup([Indicate(S.pl.part('origin')[0], { scale: 1.5, runTime: 0.8 }), FadeOut(ring, { runTime: 0.8 })])]));
  });

  // ================================================================== two numbers for the spot
  beat('drop-x', {
    learn: 'Faint grid lines now help us read the numbers. Back to the spot: its perpendicular to the x-axis is the one from before, foot at 3.',
    teach: 'Find the gold 3 under the dashed line.',
    ask: 'Where does the perpendicular from the spot to the x-axis land?',
    answer: 'At 3, the same foot as on the single numbered line, since the x-axis is that line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3')]);
    ctx.say();
    await ctx.play(S.pl.show({ parts: ['grid'] }));
    await ctx.play(AnimGroup([Indicate(S.dx.values.x, { scale: 1.5, runTime: 0.9 }), Indicate(S.spot.mobs[0], { scale: 1.5, runTime: 0.9 })]));
  });

  const DROPY = [{ id: 'y4', text: '4' }, { id: 'y3', text: '3' }, { id: 'y7', text: '7' }];
  const DROPY_SAY = {
    y4: ['Right: the pink foot lands at 4, the spot\'s height above the x-axis.', [TP('4')]],
    y3: ['3 is the foot on the x-axis. The foot on the y-axis shows the height: 4.', [TG('3'), TP('4')]],
    y7: ['7 is 3 + 4, but the feet aren\'t added. The foot on the y-axis lands at the height: 4.', [TG('3'), TP('4')]],
  };
  beat('drop-y', {
    learn: 'Now drop a perpendicular from the spot to the y-axis. Where will its foot land?',
    teach: 'Tap 4, 3 or 7 below.',
    ask: 'A perpendicular is dropped from the spot to the y-axis. Where does its foot land?',
    answer: 'At 4, the spot\'s height above the x-axis. 3 is the foot on the other axis, and the two feet are not added.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.partial = Line(WD.spot, [1.5, WD.spot[1]], { stroke: K.muted, width: 1.5, dash: '6 5', z: 7 });
    await ctx.play(Create(S.partial, { runTime: 0.7 }));
    const w = (S.dropW = options(ctx, DROPY));
    await ctx.play(cam(ctx, PLANE, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'y4' });
    const s = DROPY_SAY[g] || DROPY_SAY.y4;
    paint(ctx, s[1]);
    ctx.say(s[0], 'The foot on the y-axis is at 4.');
    await ctx.play(w.reveal('y4'));
    S.dy = S.pl.drops(spotAt, { to: 'y', colorY: K.pink, values: true });
    await ctx.play(AnimGroup([FadeOut(S.partial, { runTime: 0.4 }), S.dy.show({ runTime: 0.9 })]));
    await ctx.wait(1);
  });

  const BACK_SAY = {
    n2: 'You said two numbers: right. One number gives the place from left to right, the other the height.',
    n1: 'One number fixed only the foot, 3; every height dropped there. The height needs a second number: two in all.',
    n3: 'Three is one too many here: on a flat sheet, left to right and height are all there is. 3 and 4 pin the spot down.',
  };
  beat('two-numbers', {
    learn: 'So a spot on a flat sheet takes exactly two numbers, 3 and 4: one from each axis. Compare with your guess from the start.',
    teach: 'Compare your guess with the answer.',
    ask: 'How many numbers does it take to say exactly where a spot on a flat sheet is?',
    answer: 'Two: one from each axis, here 3 and 4. One number gives only the place from left to right; the second gives the height.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3'), TP('4')]);
    ctx.say();
    await ctx.play(S.dropW.hide());
    const w = (S.howW = options(ctx, HOW));
    w.setDraft(S.how); w.lock();
    await ctx.play(cam(ctx, PLANE, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 1.2);
    ctx.say(BACK_SAY[S.how] || BACK_SAY.n2, 'A spot on a flat sheet takes two numbers.');
    await ctx.play(w.reveal('n2'));
    await ctx.play(AnimGroup([Indicate(S.dx.values.x, { scale: 1.5, runTime: 0.9 }), Indicate(S.dy.values.y, { scale: 1.5, runTime: 0.9 })]));
  });

  // ================================================================== names and the way to write them
  const CARD = {
    title: 'Coordinates',
    text: 'A point\'s *x-coordinate* is the number at the foot of its perpendicular to the x-axis. Its *y-coordinate* is the number at the foot of its perpendicular to the y-axis. We write them $(x, y)$, $x$ first.',
  };
  beat('coords-def', {
    learn: 'The two numbers get names. A point\'s x-coordinate is the number at its foot on the x-axis; its y-coordinate, at its foot on the y-axis.',
    teach: 'Read the card about coordinates.',
    ask: 'What are a point\'s x-coordinate and y-coordinate?',
    answer: 'Drop a perpendicular from the point to each axis. Where it meets the x-axis is the x-coordinate; where it meets the y-axis, the y-coordinate. Together they are the point\'s coordinates.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...XC, ...YC, ...XY]);
    ctx.say();
    await ctx.play(S.howW.hide());
    const c = (S.card = CH8.card(ctx.scene, { title: CARD.title, text: CARD.text }));
    await ctx.play(cam(ctx, PLANE, c.inset(), 0.6));
    await ctx.play(c.show());
    await ctx.play(AnimGroup([Indicate(S.dx.values.x, { scale: 1.5, runTime: 0.9 }), Indicate(S.dy.values.y, { scale: 1.5, runTime: 0.9 })]));
  });

  beat('write', {
    learn: 'We write them in parentheses with a comma between, the x-coordinate always first. Our spot is the point A(3, 4).',
    teach: 'Watch 3 and 4 fly into place.',
    ask: 'How are a point\'s coordinates written?',
    answer: 'In parentheses with a comma between them, the x-coordinate first: the spot is the point A(3, 4).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...XC, TG('3'), TP('4')]);
    ctx.say();
    await ctx.play(S.card.hide());
    await ctx.play(cam(ctx, PLANE, {}, 0.6));
    const u = ctx.uiScale;
    const mk = (tex) => new Label(tex, { at: WD.spot, align: 'left', size: ctx.narrow ? 17 : 20, color: K.text, dx: 10 * u, dy: -17 * u, z: 22 });
    const from = mk('(\\quad,\\quad)');
    S.aLab = mk(`\\mathrm{A}(${gold('3')},\\ ${pink('4')})`);
    await ctx.play(Write(from, { runTime: 0.5 }));
    await ctx.wait(0.3);
    await ctx.play(E.TransformMatchingTex(from, S.aLab, { extra: [S.dx.values.x, S.dy.values.y], runTime: 1.2 }));
  });

  const ORDER = [{ id: 'diff', text: 'No, a different point' }, { id: 'same', text: 'Yes, same two numbers' }];
  const ORDER_SAY = {
    diff: 'Right: (4, 3) is 4 across and 3 up, a different spot. Order matters, so we agree: the x-coordinate comes first.',
    same: 'Same numbers, different order, different place: (4, 3) is 4 across and 3 up. The order carries meaning.',
  };
  beat('order', {
    learn: 'Swap the two numbers. Is the point (4, 3) the same point as (3, 4)?',
    teach: 'Tap Yes or No below.',
    ask: 'Is the point (4, 3) the same as the point (3, 4)?',
    answer: 'No: (4, 3) is 4 across and 3 up, a different spot from A(3, 4). Order matters, so we agree that the x-coordinate comes first.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, PLANE, eq.inset(), 0.6));
    await ctx.play(eq.add('(3,\\ 4)', { id: 'o' }).anim);
    await ctx.wait(0.3);
    await ctx.play(eq.replace('o', `(4,\\ 3)\\;${gray('?')}`, { key: [['3', '3'], ['4', '4']], runTime: 1 }));
    const w = (S.orderW = options(ctx, ORDER));
    await ctx.play(cam(ctx, PLANE, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'diff' });
    paint(ctx, [...XC]);
    ctx.say(ORDER_SAY[g] || ORDER_SAY.diff, '(4, 3) is a different point.');
    await ctx.play(w.reveal('diff'));
    // on a phone the label goes to the right of the dot, clear of the letter x at the axis end
    S.swap = S.pl.point('sw', WD.swapped, { name: '', color: K.truth, coords: true, nameDeg: ctx.narrow ? 0 : -40, size: ctx.narrow ? 16 : 18 });
    // the question is answered: the gray ? goes
    await ctx.play(AnimGroup([S.swap.show(), S.eqs.replace('o', '(4,\\ 3)', { runTime: 0.8 })]));
    await ctx.wait(1);
  });

  // ================================================================== negative coordinates and quadrants
  beat('negatives', {
    learn: 'Both axes carry negative numbers too: on the x-axis they lie left of O, and on the y-axis below O.',
    teach: 'Watch the negative numbers light up.',
    ask: 'Where are the negative numbers on each axis?',
    answer: 'Left of the origin on the x-axis and below it on the y-axis, just as on the single numbered line, which had −5 to −1 on the left.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.orderW.hide(), S.eqs.clear(), S.swap.hide(), S.dx.hide(), S.dy.hide(), S.spot.hide(), fadeOf(S.aLab, 0.5)]));
    await ctx.play(cam(ctx, PLANE, {}, 0.6));
    const neg = S.pl.part('numbers').filter((l) => l.v < 0);
    const onX = neg.filter((l) => Array.isArray(l.at)); // x numbers sit at fixed points; y numbers follow the turning axis
    const onY = neg.filter((l) => !onX.includes(l));
    const lit = (list) => LaggedStart(list.sort((a, b) => b.v - a.v).map((l) => Indicate(l, { scale: 1.6, runTime: 0.6 })), { lagRatio: 0.25 });
    await ctx.play(lit(onX));
    await ctx.play(lit(onY));
  });

  const B_SAY = {
    right: ['Right: 5 to the left of O, then 2 up. A negative x-coordinate means left of the y-axis.', [...XC]],
    swapped: ['That\'s the point with the numbers swapped. B\'s x-coordinate comes first: 5 to the left of O, then 2 up.', [...XC]],
    other: ['B is 5 to the left of O, since its x-coordinate is −5, and 2 up. Its perpendiculars land at −5 and 2.', [...XC, TG('−5'), TP('2')]],
  };
  beat('plot-b', {
    learn: 'Where is the point B(−5, 2)? Tap the grid where you think it is.',
    teach: 'Tap the grid where you think B is.',
    ask: 'Where is the point B(−5, 2)?',
    answer: '5 units to the left of O (its x-coordinate is −5) and 2 units up (its y-coordinate is 2), in the upper left. Swapping the numbers gives the different point (2, −5).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('−5'), TP('2')]);
    ctx.say();
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(cam(ctx, PLANE, eq.inset(), 0.6));
    await ctx.play(eq.add(`\\mathrm{B}(${gold('-5')},\\ ${pink('2')})`, { id: 'b' }).anim);
    const g = (S.bGuess = CH8.pointGuess(ctx.scene, { id: 'b', bounds: [-6, -6, 6, 6], snap: 1, label: 'Tap the grid where you think B is' }));
    const p = await ctx.ask(g, { default: WD.B.slice() });
    const near = (q) => Math.abs(p[0] - q[0]) < 0.3 && Math.abs(p[1] - q[1]) < 0.3;
    const s = near(WD.B) ? B_SAY.right : near([WD.B[1], WD.B[0]]) ? B_SAY.swapped : B_SAY.other;
    paint(ctx, s[1]);
    ctx.say(s[0], 'B is 5 left of O and 2 up.');
    await ctx.play(g.reveal(WD.B, { tol: 0.3, name: 'B', nameDeg: 135 }));
    S.bDrops = S.pl.drops(WD.B, { to: 'both', colorX: K.gold, colorY: K.pink, values: true });
    await ctx.play(S.bDrops.show({ runTime: 0.9 }));
    await ctx.wait(1);
  });

  beat('quadrants', {
    learn: 'The axes cut the plane into four quadrants, numbered with the Roman numerals I to IV, counterclockwise from the upper right.',
    teach: 'Watch the quadrants light up.',
    ask: 'What are the quadrants, and how are they numbered?',
    answer: 'The four regions the axes cut the plane into. They are numbered I, II, III, IV (Roman numerals for 1 to 4), counterclockwise, starting from the upper right.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // the tap marker and its mark or miss line go; B, its blue dot and its perpendiculars stay
    const gb = S.bGuess, keep = (gb.revealMobs || []).slice(0, 2);
    await ctx.play(AnimGroup([S.eqs.clear(), fadeOf([gb.mobs.filter((m) => !keep.includes(m))], 0.4)]));
    await ctx.play(cam(ctx, PLANE, {}, 0.5));
    const R = [[0, 0, 6, 6], [-6, 0, 0, 6], [-6, -6, 0, 0], [0, -6, 6, 0]];
    const regs = R.map(([a, b, c, d]) => Poly([[a, b], [c, b], [c, d], [a, d]], { closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.12, z: 1 }));
    const nums = S.pl.part('quadrants');
    await ctx.play(LaggedStart(regs.map((r, i) => Succession([FadeIn(r, { runTime: 0.35 }), Write(nums[i], { runTime: 0.4 }), FadeOut(r, { runTime: 0.45 })])), { lagRatio: 0.7 }));
  });

  const QUAD = [{ id: 'q1', text: 'I' }, { id: 'q2', text: 'II' }, { id: 'q3', text: 'III' }, { id: 'q4', text: 'IV' }];
  const QUAD_SAY = {
    q2: 'Right: B is left of the y-axis and above the x-axis: the upper left, quadrant II.',
    q1: 'I is the upper right. B\'s x-coordinate is negative (left) and its y-coordinate positive (up): quadrant II.',
    q3: 'III is the lower left. B is above the x-axis, since its y-coordinate is 2: quadrant II.',
    q4: 'IV is the lower right. B is left and up: quadrant II.',
  };
  beat('which-quadrant', {
    learn: 'Which quadrant is B(−5, 2) in?',
    teach: 'Tap I, II, III or IV below.',
    ask: 'Which quadrant is B(−5, 2) in?',
    answer: 'Quadrant II, the upper left: its x-coordinate is negative (left of the y-axis) and its y-coordinate positive (above the x-axis).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('−5'), TP('2')]);
    ctx.say();
    const w = (S.quadW = options(ctx, QUAD));
    await ctx.play(cam(ctx, PLANE, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'q2' });
    paint(ctx, g === 'q3' ? [...YC, TP('2')] : g === 'q1' ? [...XC, ...YC] : [...XC]);
    ctx.say(QUAD_SAY[g] || QUAD_SAY.q2, 'B is in quadrant II.');
    await ctx.play(w.reveal('q2'));
    await ctx.wait(1);
  });

  // P is dragged through the quadrants; its coordinates' signs show in the readout
  const ROMAN = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };
  const quadText = (p) => { const q = CH17.quadrant(p); return ROMAN[q] ? `\\mathrm{${ROMAN[q]}}` : '\\text{on an axis}'; };
  const signsSeen = () => [1, 2, 3, 4].filter((q) => (S.quads || []).includes(q)).length;
  const signsDone = () => signsSeen() >= 4;
  const SIGNS_DONE = 'Each quadrant had its own pair of signs. The signs alone tell you which quadrant a point is in.';
  beat('signs', {
    learn: 'Now drag the white dot P into each of the four quadrants. Watch the signs of its two coordinates as it moves.',
    teach: 'Drag P into all four quadrants.',
    ask: 'As P moves from quadrant to quadrant, what happens to the signs of its coordinates?',
    answer: 'Each quadrant has its own pair of signs: I (+, +), II (−, +), III (−, −), IV (+, −). So the signs alone tell which quadrant a point is in.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const n = ctx.narrow;
    S.quads = [];
    S.P = WD.signP.slice();
    await ctx.play(AnimGroup([S.quadW.hide(), fadeOf([S.bGuess.mobs, S.bGuess.revealMobs || []], 0.5), S.bDrops.hide()]));
    const ro = (S.ro = readoutOf(ctx, [
      { id: 'x', tex: gold('x'), value: () => S.P[0], color: K.gold, dp: 0 },
      { id: 'y', tex: pink('y'), value: () => S.P[1], color: K.pink, dp: 0 },
      { id: 'q', tex: '\\text{quadrant}', value: () => quadText(S.P), color: K.text },
    ]));
    S.counter = T(`quadrants: ${signsSeen()} of 4`, counterAt(ctx), { size: n ? 13 : 16, color: K.muted });
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    await ctx.play(cam(ctx, PLANE, ins(ro.inset(), counterIns(ctx)), 0.5));
    const h = (S.hP = CH10.handle(ctx.scene, S.P.slice(), { id: 'p', label: '', bounds: WD.signBounds, snap: 1, valueText: (p) => `P at ${CH10.num(p[0])}, ${CH10.num(p[1])}` }));
    const at = () => S.P;
    S.pPt = S.pl.point('P', at, { nameDeg: 135, dot: false });
    S.pDrops = S.pl.drops(at, { to: 'both', colorX: K.gold, colorY: K.pink, values: true });
    let told = false;
    const update = () => {
      S.counter.setContent(`quadrants: ${signsSeen()} of 4`);
      ctx.store.quads = S.quads.slice(); ctx.store.P = S.P.slice();
      if (signsDone() && !told) {
        told = true;
        try { ctx.say(SIGNS_DONE, 'Each quadrant has its own signs.'); } catch (e) { /* moved on */ }
      }
      ctx.poke();
    };
    h.on('change', (v) => { S.P = v.p.slice(); ctx.scene.requestRender(); });
    h.on('release', () => {
      const q = CH17.quadrant(S.P);
      if (typeof q === 'number' && !S.quads.includes(q)) S.quads.push(q);
      update();
    });
    await ctx.play(AnimGroup([h.show(), S.pPt.show(), S.pDrops.show()]));
    if (ctx.rebuilding) {
      S.quads = (ctx.store.quads || []).slice();
      if (ctx.store.P) h.setDraft(ctx.store.P);
      S.counter.setContent(`quadrants: ${signsSeen()} of 4`);
      if (signsDone()) ctx.say(SIGNS_DONE, 'Each quadrant has its own signs.');
      h.lock();
      return;
    }
    await ctx.explore({ done: signsDone, progress: signsSeen });
    h.lock();
    await moveOn(ctx);
  });

  beat('sign-chart', {
    learn: 'The signs in each quadrant: I (+, +), II (−, +), III (−, −), IV (+, −). The first sign is the x-coordinate\'s, the second the y-coordinate\'s.',
    teach: 'Read the signs in each quadrant.',
    ask: 'What are the signs of the coordinates in each quadrant?',
    answer: 'I (+, +), II (−, +), III (−, −), IV (+, −): x is positive right of the y-axis and negative left of it; y is positive above the x-axis and negative below it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...XC, ...YC]);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.hP.mobs, S.pPt.mobs, S.counter], 0.4), S.pDrops.hide(), S.ro.hide()]));
    await ctx.play(cam(ctx, PLANE, {}, 0.5));
    S.chart = FIG.signs(ctx);
    await ctx.play(S.chart.show());
  });

  beat('on-axis', {
    learn: 'And a point whose x-coordinate is 0? It\'s neither left nor right of the y-axis, so it lies on the y-axis itself.',
    teach: 'Watch the point slide onto the y-axis.',
    ask: 'Where is a point whose x-coordinate is 0?',
    answer: 'On the y-axis: with x-coordinate 0 it is neither left nor right of the y-axis. The point (3, −2) slides to (0, −2), and its foot on the x-axis slides into O.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...XC]);
    ctx.say();
    // the quadrant numerals go: this point ends in no quadrant, and IV would sit under its label
    await ctx.play(fadeOf([...S.chart.mobs, ...S.pl.part('quadrants')], 0.4));
    S.ox = WD.onAxis[0];
    const at = () => [S.ox, WD.onAxis[1]];
    S.oPt = S.pl.point('', at, { name: '', nameDeg: 0, coords: (p) => pairC(p) });
    S.oDrops = S.pl.drops(at, { to: 'both', colorX: K.gold, colorY: K.pink });
    await ctx.play(AnimGroup([S.oPt.show(), S.oDrops.show()]));
    await ctx.wait(0.4);
    await ctx.play(E.tween(S, { ox: 0 }, { runTime: 1.6 }));
    await ctx.play(Indicate(S.oPt.mobs[0], { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== your turn
  const YT = [{ id: 'xaxis', text: 'On the x-axis' }, { id: 'yaxis', text: 'On the y-axis' }, { id: 'origin', text: 'At the origin O' }, { id: 'q1', text: 'In quadrant I' }];
  const YT_SAY = {
    xaxis: ['Right: a y-coordinate of 0 means no height at all, so the point sits on the x-axis, like (3, 0) or (−2, 0).', [...YC]],
    yaxis: ['Tempting, since the letters match, but no. The next step shows why.', []],
    origin: ['Only (0, 0) is at the origin; that needs both coordinates 0. With just $y = 0$, the point is on the x-axis.', [...XY]],
    q1: ['Points in quadrant I have both coordinates positive. A y-coordinate of 0 isn\'t positive: the point is on the x-axis.', [...YC]],
  };
  beat('your-turn', {
    learn: 'Your turn. Where is a point whose y-coordinate is 0?',
    teach: 'Tap one of the four places below.',
    ask: 'Where is a point whose y-coordinate is 0?',
    answer: 'On the x-axis, like (3, 0) or (−2, 0): a y-coordinate of 0 means no height above or below the x-axis. The tempting answer is the y-axis, because the letters match.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...YC]);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.oPt.mobs, S.oDot], 0.4), S.oDrops.hide()]));
    const eq = (S.eqs = eqsOf(ctx));
    const w = (S.ytW = options(ctx, YT, { markWrong: true }));
    await ctx.play(cam(ctx, PLANE, ins(eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(eq.add(`${pink('y')}\\text{-coordinate} = 0`, { id: 'y0' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'xaxis' });
    const s = YT_SAY[g] || YT_SAY.xaxis;
    paint(ctx, s[1]);
    ctx.say(s[0], 'It lies on the x-axis.');
    await ctx.play(w.reveal('xaxis'));
    await ctx.wait(1);
  });

  beat('your-turn-why', {
    learn: 'The y-axis is tempting because the letters match. But the y-coordinate is a height, and height 0 is the x-axis itself.',
    teach: 'Watch each point drop to height 0.',
    ask: 'Why is a point with y-coordinate 0 on the x-axis and not on the y-axis?',
    answer: 'The y-coordinate measures height above or below the x-axis. Points such as (−5, 3), (−2, −2) and (3, 2) dropped to height 0 all land on the x-axis: (−5, 0), (−2, 0), (3, 0).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...YC]);
    ctx.say();
    await ctx.play(S.ytW.hide());
    await ctx.play(cam(ctx, PLANE, S.eqs.inset(), 0.5));
    S.fall = { t: 0 };
    S.fallPts = WD.drop.map((q, i) => S.pl.point(`f${i}`, () => [q[0], q[1] * (1 - S.fall.t)], { name: '', nameDeg: 90, size: ctx.narrow ? 11 : 18, coords: (p) => pairC(p) })); // small on a phone, where (−5, 0) and (−2, 0) sit 3 apart
    await ctx.play(LaggedStart(S.fallPts.map((p) => p.show()), { lagRatio: 0.3 }));
    await ctx.wait(0.4);
    await ctx.play(E.tween(S.fall, { t: 1 }, { runTime: 1.8 }));
    await ctx.play(AnimGroup(S.pl.part('x').filter((m) => m instanceof E.PathMob).map((m) => ShowPassingFlash(m, { color: K.text, strokeWidth: 6, runTime: 1 }))));
  });

  // ================================================================== back to the map
  beat('resolve', {
    learn: 'Back to the map: lay axes on it and the spot gets two numbers, (3, 4). Two numbers say exactly where it is.',
    teach: 'Watch the map fade in under the axes.',
    ask: 'How do the axes answer the map question from the start?',
    answer: 'Laid on the map with O as the starting point, the axes give the spot two numbers, its coordinates (3, 4): 3 across and 4 up. Two numbers say exactly where it is.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3'), TP('4')]);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf(S.fallPts.map((p) => p.mobs), 0.5), S.eqs.clear(), S.pl.hide({ parts: ['grid'] })]));
    await ctx.play(cam(ctx, PLANE, {}, 0.6));
    S.map = FIG.map(ctx);
    S.mapA = S.pl.point('A', WD.spot, { name: '' });
    S.aDrops = S.pl.drops(WD.spot, { to: 'both', colorX: K.gold, colorY: K.pink, values: true });
    await ctx.play(AnimGroup([FadeIn(S.map.sheet, { runTime: 1 }), FadeIn(S.map.fold, { runTime: 1 })]));
    await ctx.play(AnimGroup([S.mapA.show(), Create(S.map.ring, { runTime: 0.6 })]));
    await ctx.play(S.aDrops.show({ runTime: 0.9 }));
    const u = ctx.uiScale;
    // on a phone the plane is small: the label is the pair alone, as the caption says it, a little smaller and close to the spot,
    // so it ends inside the sheet, clear of the right chevron (to the left it would run into the y-axis)
    const n = ctx.narrow;
    S.aLab = new Label(n ? pairC(WD.spot, 0) : `\\mathrm{A}${pairC(WD.spot, 0)}`, { at: WD.spot, align: 'left', size: n ? 14 : 20, color: K.text, dx: (n ? 6 : 17) * u, dy: 24 * u, z: 22 });
    await ctx.play(Write(S.aLab, { runTime: 0.6 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Two numbered lines at right angles, the x-axis and the y-axis, cross at the origin O.',
    'A point\'s coordinates $(x, y)$ are the numbers where its perpendiculars meet the axes; $x$ comes first.',
    'The signs of $x$ and $y$ tell the quadrant; a coordinate of 0 puts the point on an axis.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson: the axes and the origin, how to read and write coordinates, and what their signs tell you.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'Two numbered lines at right angles, the x-axis and the y-axis, cross at the origin O. A point\'s coordinates (x, y) are the numbers where its perpendiculars meet the axes, x first. The signs of x and y tell the quadrant, and a coordinate of 0 puts the point on an axis.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [...XY]);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 620 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: a basketball free throw. How far is the ball from the basket when it leaves the player\'s hands? Coordinates will measure it.',
    teach: 'Next: The Distance Formula',
    ask: 'A free throw leaves the player\'s hands 7 feet up; the basket is 10 feet up and 15 feet ahead. How far apart are the ball and the basket?',
    answer: 'The next lesson puts the court on a coordinate system, with the ball at (0, 7) and the basket at (15, 10), and finds the distance with the Distance Formula: about 15.3 feet.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    camNow(ctx, ctx.narrow ? WD.teaseBoxNarrow : WD.teaseBox);
    S.ft = FIG.freeThrow(ctx);
    await ctx.play(S.ft.show());
  });

  root.LESSON = { title: 'Coordinate Systems', beats, tint: [] };
})(window);
