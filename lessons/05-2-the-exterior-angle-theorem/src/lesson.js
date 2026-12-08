// "The Exterior Angle Theorem": the opening quote, then 47 beats, written for someone meeting the topic for the first time:
// every angle is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (ufo) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold ∠1 = ∠A (and ∠U), pink every exterior angle, periwinkle the interior angle beside it,
// teal ∠C (and its copy ∠CBP), lavender ∠PBD; the learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, Anim, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, X = root.EXT, SK = X.SKY, PF = X.PROOF;
  const { tc, lerp } = FIG;
  // Colors in the words: each angle named in a caption or direction takes the color its arc has on screen (matched as whole
  // tokens, inside $...$ TeX). Points, sides and triangles are white on screen, so they stay white in the words; the
  // expressions (3x − 4) and (x + 40) stay white too, so no caption carries more than three tinted quantities.
  const TINT = [
    ['\\angle 1', K.gold], ['\\measuredangle 1', K.gold], ['\\angle A', K.gold], ['\\measuredangle A', K.gold],
    ['\\angle ABQ', K.gold], ['\\measuredangle ABQ', K.gold], ['\\angle U', K.gold], ['\\measuredangle U', K.gold],
    ['\\angle 2', K.pink], ['\\measuredangle 2', K.pink], ['\\angle CBD', K.pink], ['\\measuredangle CBD', K.pink],
    ['\\angle ABE', K.pink], ['\\measuredangle ABE', K.pink], ['\\angle JDE', K.pink], ['\\measuredangle JDE', K.pink],
    ['\\angle ABC', K.peri], ['\\measuredangle ABC', K.peri], ['\\angle JDU', K.peri], ['\\measuredangle JDU', K.peri],
    ['\\angle C', K.teal], ['\\measuredangle C', K.teal], ['\\angle CBP', K.teal], ['\\measuredangle CBP', K.teal],
    ['\\angle PBD', K.lav], ['\\measuredangle PBD', K.lav],
  ];
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const hideAll = (...ms) => AnimGroup(ms.flat(Infinity).filter(Boolean).map((m) => (m.hide ? m.hide() : FadeOut(m, { runTime: 0.5 }))));

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus `topPx`/`botPx` screen pixels of
  // labels, so the labels always have room whatever the zoom. `ins` are extra insets (an options band, rows of text).
  function fitBox(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const tp = (o.topPx || 0) * ui, bp = (o.botPx || 0) * ui;
    let s = Math.max(4, Math.min(bw / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0)));
    if (o.maxS) s = Math.min(s, o.maxS * ui);
    return [o.x0, o.y0 - bp / s, o.x1, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));

  // ---- rows of text at the top of the stage. lines: [[item, ...], ...]; item { tex | text, color, size, key }.
  // A line too wide for the stage puts each of its items on a line of its own; an item still too wide shrinks.
  const lineH = (ctx) => Math.round((ctx.narrow ? 30 : 36) * ctx.uiScale);
  function rowsPlan(ctx, lines, o = {}) {
    const ui = ctx.uiScale, base = o.size || (ctx.narrow ? 17 : 21), gap = 30 * ui, maxW = stageW(ctx);
    const phys = [];
    const one = (it) => {
      let size = it.size || base, w = W.measure(it.tex || it.text, { tex: !!it.tex, size: size * ui }).w;
      if (w > maxW) { size = size * maxW / w; w = maxW; }
      return { it, w, size };
    };
    for (const line of lines) {
      const ms = line.map(one);
      const total = ms.reduce((s, m) => s + m.w, 0) + gap * (ms.length - 1);
      if (total <= maxW) phys.push({ items: ms, total });
      else for (const m of ms) phys.push({ items: [m], total: m.w });
    }
    return { phys, gap, height: phys.length * lineH(ctx) + 8 };
  }
  function rowsMake(ctx, plan, yTop = ctx.insets.top + 4) {
    const lh = lineH(ctx), cx = centerX(ctx), out = [];
    plan.phys.forEach((pl, k) => {
      let x = cx - pl.total / 2;
      const y = yTop + (k + 0.5) * lh;
      for (const m of pl.items) {
        const op = { space: 'hud', at: [x + m.w / 2, y], size: m.size, color: m.it.color || K.text, z: 30 };
        x += m.w + plan.gap;
        const mob = m.it.tex ? new Label(m.it.tex, op) : Text(m.it.text, op);
        mob.key = m.it.key;
        mob.rowW = m.w;
        out.push(mob);
      }
    });
    out.by = (key) => out.filter((m) => m.key === key);
    return out;
  }
  const writeRows = (ms, lag = 0.5) => LaggedStart(ms.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: lag });

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const gd = (s) => tc(K.gold, s), pk = (s) => tc(K.pink, s), pr = (s) => tc(K.peri, s), tl = (s) => tc(K.teal, s), lv = (s) => tc(K.lav, s), bl = (s) => tc(K.truth, s);
  const nm = (s) => `\\mathrm{${s}}`;
  const deg = (v) => `${Math.round(v)}^{\\circ}`;

  // ---- points, names, arcs
  const pdot = (p, color = K.text) => new Dot(p, { r: 4, style: { fill: color, stroke: 'none' }, z: 15 });
  // a name `gap` px from a point (or a function returning one), on a heading in degrees
  const pname = (ctx, p, s, hd = -90, gap = 22, o = {}) => new Label(nm(s), Object.assign({ at: p, dx: Math.cos(hd * Math.PI / 180) * gap * ctx.uiScale, dy: -Math.sin(hd * Math.PI / 180) * gap * ctx.uiScale, size: ctx.narrow ? 16 : 19, color: K.text, z: 25 }, o));
  // slide a point name to a new heading and gap around its point
  const nudge = (ctx, m, hd, gap, runTime = 0.6) => {
    let f = [0, 0];
    const to = [Math.cos(hd * Math.PI / 180) * gap * ctx.uiScale, -Math.sin(hd * Math.PI / 180) * gap * ctx.uiScale];
    return new Anim({ runTime }, { begin: () => { f = [m.dx, m.dy]; }, update: (t) => { m.dx = lerp(f[0], to[0], t); m.dy = lerp(f[1], to[1], t); } });
  };
  const arc = (ctx, v, p, q, color, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ color, rpx: ctx.narrow ? 26 : 38, width: 2.5, fill: 0.16, label: '', size: ctx.narrow ? 15 : 17, labelGap: 8 }, o));
  const dimArc = (a, k) => new Anim({ runTime: 0.6 }, { update: (t) => { const v = lerp(1, k, t); a.style.opacity = v; a.parts.wedge.style.opacity = v; a.parts.label.style.opacity = v; } });
  const fadeTo = (m, k, runTime = 0.8) => { let from = 1; return new Anim({ runTime }, { begin: () => { from = m.style.opacity; }, update: (t) => { m.style.opacity = lerp(from, k, t); } }); };
  const flashLine = (p, q, color = K.text, w = 5) => ShowPassingFlash(Line(p, q, { stroke: color, width: 3 }), { color, strokeWidth: w, runTime: 0.9 });
  const glide = (st, to, runTime = 1.6) => { let from = st.x; return new Anim({ runTime }, { begin: () => { from = st.x; }, update: (a) => { st.x = lerp(from, to, a); }, finish: () => { st.x = to; } }); };

  // ---- readouts of live measures, in a row at the top of the stage: [{ name, color, val: () => degrees }]
  const RH = (ctx) => lineH(ctx);
  function readouts(ctx, list, yTop = ctx.insets.top + 4) {
    const ui = ctx.uiScale, size = ctx.narrow ? 16 : 19;
    const tmpl = (r) => `${mA(r.name)} = 188^{\\circ}`;
    const ws = list.map((r) => W.measure(tmpl(r), { tex: true, size: size * ui }).w);
    const gap = 26 * ui, total = ws.reduce((a, b) => a + b, 0) + gap * (list.length - 1);
    let x = centerX(ctx) - total / 2;
    const y = yTop + RH(ctx) / 2;
    return list.map((r, i) => {
      const content = () => `${mA(r.name)} = ${deg(r.val())}`;
      const lab = new Label(content(), { space: 'hud', at: [x + ws[i] / 2, y], size, color: r.color, z: 30 });
      x += ws[i] + gap;
      lab.addUpdater(() => lab.setContent(content()));
      return lab;
    });
  }

  // ================================================================== the sky: two watchers and a flying object
  const NARROW_X = 7.4, WIDE_X = 12.5;
  const skyBox = (ctx) => (ctx.narrow ? { x0: -NARROW_X, x1: NARROW_X } : { x0: -WIDE_X, x1: WIDE_X });
  const skySpec = (ctx, ins) => Object.assign({}, skyBox(ctx), { y0: -0.2, y1: 6.0, topPx: 8, botPx: 34, ins: merge({ top: RH(ctx) + 6 }, ins), maxS: 70 });
  const dragX = (ctx) => (ctx.narrow ? NARROW_X - 0.8 : 11);
  function buildSky(ctx, x) {
    const st = { x, y: SK.H };
    const Cf = () => [st.x, st.y];
    const b = skyBox(ctx);
    const sky = { st, Cf };
    sky.stars = FIG.stars(ctx, [b.x0, 2.4, b.x1, 6.4], ctx.narrow ? 20 : 40);
    sky.ground = FIG.ground(ctx, b.x0 - 1, b.x1 + 1, [SK.A[0], SK.B[0], SK.D[0]]);
    sky.wA = FIG.watcher(ctx, SK.A[0]);
    sky.wB = FIG.watcher(ctx, SK.B[0]);
    sky.saucer = FIG.saucer(ctx, st, ctx.narrow ? 0.95 : 0.8);
    sky.dots = [pdot(SK.A), pdot(SK.B)];
    sky.names = [pname(ctx, SK.A, 'A', -90, 20), pname(ctx, SK.B, 'B', -90, 20)];
    const off = ctx.narrow ? 1.6 : 1.35;
    sky.cName = new Label(nm('C'), { at: () => [st.x + off, st.y + 0.3], size: ctx.narrow ? 16 : 19, color: K.text, z: 25 });
    sky.AC = CH5.seg(ctx.scene, SK.A, Cf, { color: K.text, width: 2, z: 7 });
    sky.BC = CH5.seg(ctx.scene, SK.B, Cf, { color: K.text, width: 2, z: 7 });
    sky.a1 = arc(ctx, SK.A, SK.B, Cf, K.gold, { label: '1' });
    sky.a2 = arc(ctx, SK.B, SK.D, Cf, K.pink, { label: '2' });
    sky.ac = arc(ctx, Cf, SK.A, SK.B, K.teal, { label: '', rpx: ctx.narrow ? 30 : 42, z: 12 });
    sky.watchers = [sky.wA, sky.wB];
    return sky;
  }
  const skyVals = (sky) => ({ a1: () => X.sky(sky.st.x).a1, a2: () => X.sky(sky.st.x).a2, c: () => X.sky(sky.st.x).c });
  const skyRead = (ctx, sky, keys) => {
    const v = skyVals(sky);
    const all = { a1: { name: '1', color: K.gold, val: v.a1 }, a2: { name: '2', color: K.pink, val: v.a2 }, c: { name: 'C', color: K.teal, val: v.c } };
    return readouts(ctx, keys.map((k) => all[k]));
  };
  // once the arcs show, the watchers fade almost away, so the arc names 1 and 2 never sit on a watcher's outline
  const WATCH_DIM = 0.12;
  // the whole sky at once (with the arcs, readouts and dimmed watchers), for the beats that come back to it
  async function skyAgain(ctx, x, { c = false } = {}) {
    const sky = (S.sky = buildSky(ctx, x));
    camNow(ctx, skySpec(ctx));
    // with ∠C on screen only ∡2 and ∡C are read out, so the three measures never sit side by side
    S.read = skyRead(ctx, sky, c ? ['a2', 'c'] : ['a1', 'a2']);
    sky.wA.style.opacity = WATCH_DIM; sky.wB.style.opacity = WATCH_DIM;
    await ctx.play(AnimGroup([
      LaggedStart(sky.stars.map((s) => FadeIn(s, { runTime: 0.4 })), { lagRatio: 0.03 }),
      FIG.drawGround(sky.ground),
      FadeIn([sky.wA, sky.wB, ...sky.dots, ...sky.names], { runTime: 0.8 }),
    ]));
    await ctx.play(AnimGroup([sky.saucer.show(), sky.AC.show(), sky.BC.show(), Write(sky.cName, { runTime: 0.6 })]));
    await ctx.play(LaggedStart([sky.a1.show(), sky.a2.show(), ...(c ? [sky.ac.show()] : []), ...S.read.map((m) => Write(m, { runTime: 0.7 }))], { lagRatio: 0.3 }));
    return sky;
  }

  // ================================================================== 2. ufo: the hook
  beat('ufo', {
    learn: 'A strange object, C, flies over two watchers standing at A and B. Each follows it with a line of sight, AC or BC, that turns as it moves.',
    teach: 'Two watchers follow a flying object, C.',
    ask: 'What changes as the object flies?',
    answer: 'The lines of sight AC and BC turn, so the angles they make with the ground change.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const enter = ctx.narrow ? 7.0 : 10, b = skyBox(ctx);
    const sky = (S.sky = buildSky(ctx, b.x1 + 2.5));
    camNow(ctx, skySpec(ctx));
    await ctx.play(AnimGroup([LaggedStart(sky.stars.map((s) => FadeIn(s, { runTime: 0.4 })), { lagRatio: 0.04 }), FIG.drawGround(sky.ground)]));
    await ctx.play(LaggedStart([Create(sky.wA, { runTime: 0.8 }), Create(sky.wB, { runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(LaggedStart([...sky.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...sky.names.map((n) => Write(n, { runTime: 0.5 }))], { lagRatio: 0.25 }));
    ctx.scene.add(...sky.saucer.mobs);
    await ctx.play(glide(sky.st, enter, 1.6));
    await ctx.play(AnimGroup([Write(sky.cName, { runTime: 0.6 }), LaggedStart([sky.AC.show(), sky.BC.show()], { lagRatio: 0.5 })]));
    await ctx.play(glide(sky.st, SK.start, 1.6));
  });

  // ================================================================== 3. sight-angles: ∠1 and ∠2, and their measures
  beat('sight-angles', {
    learn: 'Each line of sight makes an angle with the ground to its right: $\\angle 1$ at A and $\\angle 2$ at B. Above: their measures, $\\measuredangle 1$ and $\\measuredangle 2$.',
    teach: '$\\angle 1$ at A, $\\angle 2$ at B, and their measures.',
    ask: 'Where are ∠1 and ∠2? What does ∡1 mean?',
    answer: '∠1 is at A, between the ground toward B and the line of sight AC; ∠2 is at B, between the ground beyond B and BC. ∡1 is the measure of ∠1, in degrees.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky;
    // the watchers step back, so the angles at their feet read clearly
    await ctx.play(AnimGroup([fadeTo(sky.wA, WATCH_DIM), fadeTo(sky.wB, WATCH_DIM)]));
    await ctx.play(LaggedStart([sky.a1.show(), sky.a2.show()], { lagRatio: 0.6 }));
    S.read = skyRead(ctx, sky, ['a1', 'a2']);
    await ctx.play(LaggedStart(S.read.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.5 }));
  });

  // ================================================================== 4. stops: three places, ∠2 bigger each time
  beat('stops', {
    learn: 'Now the object glides on and stops twice more. At each stop, compare the two measures above: $\\measuredangle 2$ is the bigger one every time.',
    teach: 'Three stops: $\\measuredangle 2 > \\measuredangle 1$ each time.',
    ask: 'At each of the three stops, which angle is bigger?',
    answer: '∠2 every time: 59° > 29°, then 112° > 51°, then 148° > 112°.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky;
    await ctx.play(AnimGroup(S.read.map((m) => Indicate(m, { scale: 1.12, runTime: 0.8 }))));
    for (const x of SK.stops.slice(1)) {
      await ctx.play(glide(sky.st, x, 1.8));
      await ctx.play(AnimGroup([sky.a2.flash(), Indicate(S.read[1], { scale: 1.15, runTime: 0.8 })]));
      await ctx.wait(0.4);
    }
  });

  // ================================================================== 5. always: the held guess, judged at the end
  const ALWAYS_ITEMS = [
    // plain text, so a key can wrap onto two lines on a narrow screen (a TeX label cannot)
    { id: 'yes', text: 'Yes, ∠2 stays bigger' },
    { id: 'catch', text: 'No, ∠1 catches up' },
    { id: 'equal', text: 'No, they become equal' },
  ];
  beat('always', {
    learn: 'Will $\\angle 2$ stay bigger than $\\angle 1$ until the object flies out of sight? Tap one of the three boxes below. We’ll check at the end.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Will ∡2 > ∡1 stay true wherever the object flies?',
    answer: 'Answered at the end of the lesson: yes, always, because ∠2 is an exterior angle of triangle ABC and ∠1 a remote interior angle.',
  }, async (ctx) => {
    ctx.say();
    const w = options(ctx, ALWAYS_ITEMS);
    await ctx.play(cam(ctx, skySpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    S.always = await ctx.ask(w, { default: 'yes' });
    ctx.say('Saved. Keep your guess in mind: the answer needs a reason, and it comes at the end. First, fly the object yourself.', 'Guess saved for the end.');
    await ctx.wait(0.6);
    await ctx.play(AnimGroup([w.hide(), cam(ctx, skySpec(ctx), { runTime: 0.8 })]));
  });

  // ================================================================== 6. fly: explore the three places
  // the counter sits just above the caption band; the sky is framed clear of it
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 16 * ctx.uiScale];
  async function flyExplore(ctx, o) {
    const sky = S.sky, st = sky.st, b = dragX(ctx);
    S.path = FIG.path(ctx, -b - 0.6, b + 0.6, SK.H);
    S.counter = T(o.count(0), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, skySpec(ctx, counterIns(ctx)), { runTime: 0.6 }), Create(S.path, { runTime: 1 }), FadeIn(S.counter, { runTime: 0.6 })]));
    const w = (S.drag = W.dragPoint(ctx.scene, [st.x, st.y], { bounds: [-b, SK.H, b, SK.H], label: 'The flying object: drag it along its path' }));
    const seen = new Set();
    let told = false;
    w.on((v) => {
      st.x = v[0];
      const r = X.region(v[0]);
      if (o.counts(r)) seen.add(r);
      S.counter.setContent(o.count(seen.size));
      if (!told && o.done(seen)) { told = true; say(ctx, o.after, o.afterTeach); }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.explore({ done: () => o.done(seen), progress: () => seen.size });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const endExplore = (ctx) => [S.drag && S.drag.mobs, S.path, S.counter];

  beat('fly', {
    learn: 'Fly it yourself: drag the white dot on the object to the left of A, between the watchers, and to the right of B. Watch the measures above.',
    teach: 'Drag the white dot: left, middle, right.',
    ask: 'Did ∠1 ever catch up with ∠2?',
    answer: 'No: wherever the object was, ∡2 > ∡1.',
  }, async (ctx) => {
    ctx.say();
    await flyExplore(ctx, {
      count: (n) => `places tried: ${n} of 3`,
      counts: () => true,
      done: (seen) => seen.size >= 3,
      after: 'In every place you tried, $\\measuredangle 2 > \\measuredangle 1$. But tries can’t reach every place. Could a place you skipped break it?',
      afterTeach: '$\\measuredangle 2 > \\measuredangle 1$ in every place tried.',
    });
  });

  // ================================================================== 7. triangle: ABC, and ∠1 is one of its angles
  beat('triangle', {
    learn: 'The object stops between the watchers. The lines of sight and the ground AB make a triangle, $\\triangle ABC$; $\\angle 1$ is one of its angles.',
    teach: '$\\triangle ABC$; $\\angle 1$ is one of its angles.',
    ask: 'Which triangle do the watchers and the object make? Which angle of it is ∠1?',
    answer: 'Triangle ABC; ∠1 is its angle at A.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky;
    await fadeAway(ctx, endExplore(ctx), 0.5);
    S.drag = S.path = S.counter = null;
    await ctx.play(cam(ctx, skySpec(ctx), { runTime: 0.5 }));
    await ctx.play(glide(sky.st, 1, 1.6));
    sky.AB = CH5.seg(ctx.scene, SK.A, SK.B, { color: K.text, width: 3.2, z: 7 });
    await ctx.play(sky.AB.show({ runTime: 0.8 }));
    await ctx.play(sky.AB.flash());
    await ctx.play(sky.BC.flash());
    await ctx.play(sky.AC.flash());
    await ctx.play(sky.a1.flash());
  });

  // ================================================================== 8. interior-exterior
  beat('interior-exterior', {
    learn: 'Its three angles are its *interior* angles: inside it. $\\angle 2$ lies outside, between side BC and the ground beyond B.',
    teach: 'Interior angles inside; $\\angle 2$ outside.',
    ask: 'Why isn’t ∠2 an angle of triangle ABC?',
    answer: 'Its side BD is not a side of the triangle: it runs along the ground beyond B, outside the triangle.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky;
    sky.wash = new PathMob([SK.A, SK.B, sky.Cf()], { closed: true, stroke: 'none', width: 0, z: 2, style: { fill: K.text, fillOpacity: 0.08 } });
    sky.wash.addUpdater((m) => { m.pts = [SK.A, SK.B, sky.Cf()]; });
    await ctx.play(FadeIn(sky.wash, { runTime: 0.8 }));
    await ctx.play(sky.a1.flash());
    sky.D = [pdot(SK.D), pname(ctx, SK.D, 'D', -90, 20)];
    await ctx.play(AnimGroup([flashLine(SK.B, [SK.D[0] + 1.5, 0]), FadeIn(sky.D[0], { runTime: 0.5 }), Write(sky.D[1], { runTime: 0.6 })]));
    await ctx.play(sky.a2.flash());
  });

  // ================================================================== 9. exterior: the name
  beat('exterior', {
    learn: 'So $\\angle 2$, or $\\angle CBD$, is called an *exterior* angle of the triangle.',
    teach: '$\\angle 2$ is an exterior angle.',
    ask: 'What is an angle like ∠2 called, and why?',
    answer: 'An exterior angle of triangle ABC: it lies outside the triangle, between side BC and the extension of side AB.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky;
    S.extWord = new Label('\\text{exterior}', { at: () => AN.polar(SK.B, (ctx.narrow ? 80 : 90) * ctx.uiScale / ctx.scene.cam.s, X.sky(sky.st.x).a2 / 2), size: ctx.narrow ? 15 : 18, color: K.pink, z: 26 });
    await ctx.play(Write(S.extWord, { runTime: 0.8 }));
    await ctx.play(sky.a2.flash());
  });

  // ================================================================== 10. linear-pair
  beat('linear-pair', {
    learn: 'Look at B. $\\angle 2$ and the triangle’s own angle there, $\\angle ABC$, share side BC, and BA and BD are opposite rays: a *linear pair*.',
    teach: '$\\angle ABC$ and $\\angle 2$: a linear pair.',
    ask: 'What do ∠2 and ∠ABC form, and why?',
    answer: 'A linear pair: they share side BC, and their other sides, BA and BD, are opposite rays.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky;
    await fadeAway(ctx, [S.extWord], 0.4);
    sky.abc = arc(ctx, SK.B, sky.Cf, SK.A, K.peri, { rpx: ctx.narrow ? 26 : 38 });
    await ctx.play(sky.abc.show());
    await ctx.play(flashLine([SK.A[0] - 0.5, 0], [SK.D[0] + 1, 0]));
    await ctx.play(AnimGroup([sky.abc.flash(), sky.a2.flash()]));
  });

  // ================================================================== 11. definition
  const DEF = 'An exterior angle of a polygon makes a linear pair with one of the polygon’s own angles.';
  beat('definition', {
    learn: 'That is the test for an exterior angle: it makes a linear pair with an angle of the polygon. So by the Linear Pair Theorem they add to 180°.',
    teach: 'Exterior angle: makes a linear pair.',
    ask: 'Define an exterior angle of a polygon. What do it and the angle beside it add up to?',
    answer: 'An angle that makes a linear pair with one of the polygon’s own angles. The two add up to 180° (Linear Pair Theorem).',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky, ui = ctx.uiScale;
    const size = ctx.narrow ? 15 : 18, width = Math.min(stageW(ctx), 720 * ui);
    const h = W.measure(DEF, { size: size * ui, width }).h;
    await fadeAway(ctx, S.read, 0.5);
    S.read = [];
    S.def = T(DEF, [centerX(ctx), ctx.insets.top + 4 + h / 2], { size, width });
    S.sum = new Label(`${pk(mA('2'))} + ${pr(mA('ABC'))} = 180^{\\circ}`, { space: 'hud', at: [centerX(ctx), ctx.insets.top + 4 + h + 8 * ui + RH(ctx) / 2], size: ctx.narrow ? 16 : 19, z: 30 });
    S.defIns = { top: Math.ceil(h + 12 * ui + RH(ctx)) };
    await ctx.play(cam(ctx, skySpec(ctx, S.defIns), { runTime: 0.8 }));
    await ctx.play(Write(S.def, { runTime: 1.8 }));
    await ctx.play(AnimGroup([sky.abc.flash(), sky.a2.flash()]));
    await ctx.play(Write(S.sum, { runTime: 1 }));
    void sky;
  });

  // ================================================================== the close-up of triangle ABC (the object stopped at x = 1)
  const CU = { A: SK.A, B: SK.B, D: SK.D, C: [1, SK.H] };
  const unitV = (p, q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
  const past = (from, at, len) => { const u = unitV(from, at); return [at[0] + u[0] * len, at[1] + u[1] * len]; };
  const EXT_LEN = 1.6;
  CU.E = past(CU.C, CU.B, EXT_LEN);
  const cuSpec = (ins) => ({ x0: -4.9, x1: 7.0, y0: -1.7, y1: 6.6, topPx: 10, botPx: 12, ins, maxS: 80 });
  const dashed = (p, q) => Line(p, q, { stroke: K.text, width: 2, dash: '6 5', z: 6 });

  // ================================================================== 12. per-vertex
  const N123 = [{ id: 'n1', text: '1' }, { id: 'n2', text: '2' }, { id: 'n3', text: '3' }];
  beat('per-vertex', {
    learn: 'Now just the triangle. How many exterior angles does it have at the one corner B? Tap 1, 2 or 3 below.',
    teach: 'Tap 1, 2 or 3 below.',
    ask: 'How many exterior angles does a triangle have at one vertex, and how do they compare?',
    answer: 'Two: extend either side through that vertex. They are vertical angles, so they are equal.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky;
    const w = (S.opts = options(ctx, N123));
    // the sky goes; the triangle stays, with AB and the ground beyond B as plain segments
    S.cu = { names: [pname(ctx, CU.A, 'A', 205, 22), pname(ctx, CU.B, 'B', 326, 28), pname(ctx, CU.C, 'C', 82, 24), pname(ctx, CU.D, 'D', -90, 20)] };
    S.cu.BD = Line(CU.B, CU.D, { stroke: K.text, width: 2, z: 7 });
    S.cu.dots = [pdot(CU.A), pdot(CU.B), pdot(CU.C), pdot(CU.D)];
    await ctx.play(AnimGroup([
      FadeOut(live(sky.stars, sky.ground.mobs, sky.wA, sky.wB, sky.saucer.mobs, sky.names, sky.cName, sky.dots, sky.D, S.def, S.sum), { runTime: 0.8 }),
      cam(ctx, cuSpec({ bottom: w.inset().bottom }), { runTime: 1.2 }),
    ]));
    S.def = S.sum = null;
    ctx.scene.add(S.cu.BD);
    sky.AB.set({ width: 2 });
    await ctx.play(LaggedStart([...S.cu.dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...S.cu.names.map((n) => Write(n, { runTime: 0.5 }))], { lagRatio: 0.12 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n2' });
    const SAY = {
      n2: 'Two. Extend AB past B, or extend CB past B: each gives one. They are vertical angles, so they’re equal (Vertical Angle Theorem).',
      n1: 'There’s a second one: extend side CB past B, to E. $\\angle ABE$ forms a linear pair with $\\angle ABC$ too. The two are vertical angles: equal.',
      n3: 'Only two: extend AB past B, or CB past B to E. $\\angle DBE$, across from $\\angle ABC$, isn’t exterior: it’s vertical to $\\angle ABC$.',
    };
    ctx.say(SAY[g], 'Two at each corner, and they are equal.');
    await ctx.play(w.reveal('n2'));
    S.cu.BE = dashed(CU.B, CU.E);
    S.cu.Ename = [pdot(CU.E), pname(ctx, CU.E, 'E', -20, 20)];
    S.cu.abe = arc(ctx, CU.B, CU.A, CU.E, K.pink);
    await ctx.play(Create(S.cu.BE, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(S.cu.Ename[0], { runTime: 0.4 }), Write(S.cu.Ename[1], { runTime: 0.5 })]));
    await ctx.play(S.cu.abe.show());
    await ctx.play(AnimGroup([sky.a2.flash(), S.cu.abe.flash()]));
  });

  // ================================================================== 13. all-six
  const N369 = [{ id: 'n3', text: '3' }, { id: 'n6', text: '6' }, { id: 'n9', text: '9' }];
  beat('all-six', {
    learn: 'Then how many exterior angles does a triangle have in all? Tap 3, 6 or 9 below.',
    teach: 'Tap 3, 6 or 9 below.',
    ask: 'How many exterior angles does a triangle have in all?',
    answer: 'Six, two at each vertex.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky, cu = S.cu;
    await ctx.play(S.opts.hide());
    const w = (S.opts = options(ctx, N369));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n6' });
    const SAY = {
      n6: 'Six: two at each of the three corners. Each side, extended past each of its ends, makes one.',
      n3: 'Three corners, but two exterior angles at each corner: six in all. Each side, extended past each end, makes one.',
      n9: 'Two at each of the three corners: six. The angle across from the triangle’s own angle isn’t exterior: it’s vertical to it.',
    };
    ctx.say(SAY[g], 'Six exterior angles: two at each corner.');
    await ctx.play(w.reveal('n6'));
    const ends = [past(CU.B, CU.A, EXT_LEN), past(CU.C, CU.A, EXT_LEN), past(CU.A, CU.C, EXT_LEN), past(CU.B, CU.C, EXT_LEN)];
    cu.more = [dashed(CU.A, ends[0]), dashed(CU.A, ends[1]), dashed(CU.C, ends[2]), dashed(CU.C, ends[3])];
    cu.moreArcs = [
      arc(ctx, CU.A, ends[0], CU.C, K.pink), arc(ctx, CU.A, ends[1], CU.B, K.pink),
      arc(ctx, CU.C, ends[2], CU.B, K.pink, { rpx: ctx.narrow ? 22 : 30 }), arc(ctx, CU.C, ends[3], CU.A, K.pink, { rpx: ctx.narrow ? 22 : 30 }),
    ];
    // A and C step out from between the new dashed sides
    await ctx.play(AnimGroup([nudge(ctx, cu.names[0], 205, 54), nudge(ctx, cu.names[2], 81, 54)]));
    await ctx.play(LaggedStart(cu.more.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(cu.moreArcs.map((a) => a.show()), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([sky.a2.flash(), cu.abe.flash(), ...cu.moreArcs.map((a) => a.flash())]));
  });

  // ================================================================== 14. remote
  beat('remote', {
    learn: 'For $\\angle 2$ at B, the angles at the two far corners, $\\angle A$ (our $\\angle 1$) and $\\angle C$, are its *remote interior angles*. Remote means far away.',
    teach: '$\\angle A$ and $\\angle C$: remote interior angles.',
    ask: 'Name the remote interior angles for the exterior angle at B.',
    answer: '∠A and ∠C, the triangle’s angles at the other two corners.',
  }, async (ctx) => {
    ctx.say();
    const sky = S.sky, cu = S.cu;
    await ctx.play(AnimGroup([S.opts.hide(), hideAll(cu.more, cu.moreArcs, cu.abe, cu.BE, cu.Ename), cam(ctx, cuSpec({}), { runTime: 0.9 }), nudge(ctx, cu.names[0], 205, 22), nudge(ctx, cu.names[2], 82, 24)]));
    S.opts = null;
    await ctx.play(AnimGroup([dimArc(sky.abc, 0.3), sky.a2.flash()]));
    await ctx.play(sky.a1.flash());
    sky.ac.set({ rpx: ctx.narrow ? 26 : 38 });
    await ctx.play(sky.ac.show());
    // "remote" sits just past each far corner's arc: inside the triangle (on a phone, A's sits outside, left of side AC)
    const size = ctx.narrow ? 14 : 17, ui = ctx.uiScale;
    const at = (p, hd, gap) => ({ at: p, dx: Math.cos(hd * Math.PI / 180) * gap * ui, dy: -Math.sin(hd * Math.PI / 180) * gap * ui });
    cu.remote = [
      new Label('\\text{remote}', Object.assign(at(CU.A, ctx.narrow ? 115 : 22, ctx.narrow ? 44 : 92), { size, color: K.gold, z: 26 })),
      new Label('\\text{remote}', Object.assign(at(CU.C, 262, ctx.narrow ? 44 : 92), { size, color: K.teal, z: 26 })),
    ];
    await ctx.play(LaggedStart(cu.remote.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
  });

  // ================================================================== 15. fly-c: explore ∠C too
  beat('fly-c', {
    learn: 'Does $\\angle 2$ beat $\\angle C$ too? Drag the white dot on the object far to the left of A, then far to the right of B. Watch the two measures above.',
    teach: 'Drag the white dot far left, then far right.',
    ask: 'How does ∡2 compare with ∡C?',
    answer: '∡2 > ∡C in every position, as ∡2 > ∡1.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    await skyAgain(ctx, 1, { c: true });
    await flyExplore(ctx, {
      count: (n) => `places tried: ${n} of 2`,
      counts: (r) => r !== 'between',
      done: (seen) => seen.size >= 2,
      after: '$\\angle 2$ beats $\\angle C$ as well, everywhere we tried: an exterior angle seems bigger than both remote interior angles.',
      afterTeach: '$\\measuredangle 2 > \\measuredangle 1$ and $\\measuredangle 2 > \\measuredangle C$.',
    });
  });

  // ================================================================== 16. theorem
  const THM = 'The Exterior Angle Theorem: each exterior angle of a triangle is larger than both of its remote interior angles.';
  beat('theorem', {
    learn: 'This is the *Exterior Angle Theorem*. Trying places can’t cover every place, so it needs a proof, built from rules we already have.',
    teach: 'The Exterior Angle Theorem.',
    ask: 'State the Exterior Angle Theorem.',
    answer: 'Each exterior angle of a triangle is larger than both of its remote interior angles.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, size = ctx.narrow ? 19 : 24, width = Math.min(stageW(ctx), 680 * ui);
    const cy = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
    S.thm = T(THM, [centerX(ctx), cy], { size, width });
    await ctx.play(Write(S.thm, { runTime: 2 }));
    await ctx.play(Indicate(S.thm, { scale: 1.04, runTime: 0.8 }));
  });

  // ================================================================== the proof figure
  const PROOF_TOP = { x0: -5.5, x1: 6.5, y0: -0.6, y1: 5.4 };
  const PROOF_ALL = { x0: -5.5, x1: 6.5, y0: -5.2, y1: 5.4 };
  // a rewritten line changes in place (TransformMatchingTex), so the first half needs four rows and the second half three
  const NOTE_SLOTS = 4;
  // the notes: a column beside the figure on a wide stage, rows above it on a narrow one
  function notesFrame(ctx) {
    const ui = ctx.uiScale, lh = lineH(ctx);
    if (ctx.narrow) {
      const top = ctx.insets.top + 4;
      return { ins: { top: NOTE_SLOTS * lh + 8 }, at: (k) => [centerX(ctx), top + (k + 0.5) * lh], align: 'center', width: stageW(ctx), size: 15 };
    }
    const colW = Math.round(Math.min(360 * ui, 0.38 * stageW(ctx)));
    const x = ctx.size.w - ctx.insets.right - colW;
    const top = ctx.insets.top + 14 * ui;
    return { ins: { right: colW }, at: (k) => [x, top + (k + 0.5) * lh], align: 'left', width: colW - 12 * ui, size: 19 };
  }
  // o.left: the row's left edge in px (a centered row of a phone then starts there instead)
  function note(ctx, k, tex, o = {}) {
    const f = S.nf, ui = ctx.uiScale;
    let size = o.size || f.size;
    let w = W.measure(tex, { tex: true, size: size * ui }).w;
    if (w > f.width) { size = size * f.width / w; w = f.width; }
    const at = f.at(k), left = o.left != null ? o.left : null;
    const m = new Label(tex, { space: 'hud', at: left != null ? [left, at[1]] : at, align: left != null ? 'left' : f.align, size, color: o.color || K.text, z: 30 });
    m.noteW = w;
    S.notes[k] = m;
    return m;
  }
  // the left edge of a note row, in px
  const noteLeft = (m) => (m.align === 'left' ? m.at[0] : m.at[0] - m.noteW / 2);
  // rewrite note row k in place: the symbols that stay keep their places, the rest fade out or fly in (from `extra` rows).
  // A centered row (a phone) keeps its old left edge, so the part that stays does not slide when the row gets shorter.
  async function rewrite(ctx, k, tex, o = {}) {
    const from = S.notes[k], to = note(ctx, k, tex, S.nf.align === 'center' ? { left: noteLeft(from) } : {});
    await ctx.play(TransformMatchingTex(from, to, { runTime: o.runTime || 1.3, extra: o.extra, key: o.key }));
    return to;
  }
  const proofSpec = (ctx, box, ins) => Object.assign({}, box, { topPx: 14, botPx: 24, ins: merge(S.nf.ins, ins), maxS: 80 });
  const tickLen = (ctx) => (ctx.narrow ? 10 : 12);
  const arcR = (ctx, k) => (ctx.narrow ? [20, 28, 36] : [30, 42, 54])[k];

  // ================================================================== 17. proof-figure
  beat('proof-figure', {
    learn: 'Take any triangle ABC, with AB extended past B to D. Is $\\angle CBD$ bigger than $\\angle C$, whatever the triangle?',
    teach: 'Prove: $\\measuredangle CBD > \\measuredangle C$.',
    ask: 'What do we set out to prove, and why not just measure?',
    answer: 'That the exterior angle ∠CBD is greater than the remote interior angle ∠C. A measurement shows it for this one triangle only; the theorem is about every triangle.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.nf = notesFrame(ctx);
    S.notes = [];
    camNow(ctx, proofSpec(ctx, PROOF_TOP));
    const n = ctx.narrow;
    const t = (S.tri = CH5.tri(ctx.scene, [{ id: 'A', p: PF.A }, { id: 'B', p: PF.B }, { id: 'C', p: PF.C }], { size: n ? 16 : 19, nameGap: 12 }));
    S.pf = {};
    S.pf.BD = t.extend('B', 'A', 4, { name: 'D', dash: null, nameDeg: -90 });
    S.pf.cbd = t.markAt('B', 'C', 'D', { color: K.pink, rpx: arcR(ctx, 2), fill: 0.12, width: 2.5 });
    S.pf.c = t.mark('C', { color: K.teal, rpx: arcR(ctx, 1), fill: 0.16, width: 2.5 });
    await ctx.play(t.show());
    await ctx.play(S.pf.BD.show());
    await ctx.play(LaggedStart([S.pf.cbd.show(), S.pf.c.show()], { lagRatio: 0.5 }));
    const m = note(ctx, 0, `\\text{Prove: }${pk(mA('CBD'))} > ${tl(mA('C'))}`);
    await ctx.play(Write(m, { runTime: 1 }));
    // a measurement, for this one triangle only
    const v = X.proofAngles();
    S.measure = note(ctx, 1, `${tl(mA('C'))} \\approx ${deg(v.C)},\\ ${pk(mA('CBD'))} \\approx ${deg(v.CBD)}\\ \\text{(this one only)}`, { color: K.muted });
    S.notes[1] = null;
    await ctx.play(Write(S.measure, { runTime: 0.9 }));
  });

  // ================================================================== goal: a copy of ∠C inside ∠CBD would make it a part of a whole
  const rotAbout = (p, c, d) => { const a = d * Math.PI / 180, x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)]; };
  // a wedge for the angle at v from heading of p to heading of q, radius r (world)
  const wedgePts = (v, p, q, r) => {
    const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b0 = Math.atan2(q[1] - v[1], q[0] - v[0]);
    let d = b0 - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    return [v, ...Array.from({ length: 17 }, (_, i) => [v[0] + r * Math.cos(a + d * i / 16), v[1] + r * Math.sin(a + d * i / 16)])];
  };
  const wedgeR = (ctx) => (arcR(ctx, 1) * ctx.uiScale) / ctx.scene.cam.s;
  beat('goal', {
    learn: 'The two angles sit at different corners. But a copy of $\\angle C$ at B, inside $\\angle CBD$, would be a part of it, and a whole is greater than its part.',
    teach: 'Wanted: a copy of $\\angle C$ inside $\\angle CBD$.',
    ask: 'The angles sit at different corners: how would a copy of ∠C at B, inside ∠CBD, help?',
    answer: 'The copy would be a part of ∠CBD, and a whole is greater than its part, so ∡CBD would be greater than the copy, which has the size of ∠C.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.measure, 0.5);
    S.measure = null;
    // the imagined copy: a dashed teal wedge at B, opening from BC toward D
    S.pf.ghost = new PathMob(wedgePts(PF.B, PF.C, PF.P, wedgeR(ctx)), { closed: true, stroke: K.teal, width: 2, dash: '5 4', z: 13, style: { fill: K.teal, fillOpacity: 0.12 } });
    await ctx.play(S.pf.c.flash());
    await ctx.play(Create(S.pf.ghost, { runTime: 1 }));
    await ctx.play(S.pf.cbd.flash());
  });

  // ================================================================== which-move: what carries an angle elsewhere without changing its size?
  const MOVE_ITEMS = [{ id: 'slide', text: 'Slide it across' }, { id: 'fold', text: 'Fold it over' }, { id: 'spin', text: 'Spin the triangle half a turn' }];
  beat('which-move', {
    learn: '$\\angle C$ opens down; $\\angle CBD$ opens up. Which move carries $\\angle C$ to B unchanged, opening into $\\angle CBD$? Tap one of the three moves below.',
    teach: 'Tap one of the three moves below.',
    ask: 'Which move carries ∠C to B, keeping its size, and lands it inside ∠CBD?',
    answer: 'A half turn: spinning the triangle half a turn about a point keeps every length and angle. A slide or a fold keeps the sizes too, but lands the copy outside ∠CBD.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, MOVE_ITEMS));
    await ctx.play(cam(ctx, proofSpec(ctx, PROOF_TOP, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'spin' });
    const SAY = {
      spin: 'Yes, a half turn. A spun triangle keeps every length and every angle, and the spin turns $\\angle C$ around to open into $\\angle CBD$.',
      slide: 'A slide keeps the size and the direction, so a copy slid to B still opens downward, below line AD, outside $\\angle CBD$. A half turn works.',
      fold: 'A fold keeps the size, but folding C onto B leaves the copy on A’s side of line CB, outside $\\angle CBD$. A half turn works.',
    };
    ctx.say(SAY[g], 'A half turn keeps every size.');
    await ctx.play(w.reveal('spin'));
    // the two angles the move must bring together pulse once more
    await ctx.play(AnimGroup([S.pf.c.flash(), S.pf.cbd.flash()]));
  });

  // ================================================================== half-turn: spin about the middle of CB, so C lands on B
  // a white copy of a triangle, carrying a colored wedge at one corner, that turns half a turn about c
  function halfTurnCopy(ctx, tri3, c, wedge, color) {
    const r = wedgeR(ctx);
    const base = tri3.map((p) => p.slice()), wbase = wedgePts(wedge[0], wedge[1], wedge[2], r);
    const st = { d: 0 };
    const body = new PathMob(base, { closed: true, stroke: K.text, width: 2.5, z: 13, style: { fill: K.text, fillOpacity: 0.14 } });
    const wd = new PathMob(wbase, { closed: true, stroke: color, width: 2, z: 14, style: { fill: color, fillOpacity: 0.45 } });
    const place = () => { body.pts = base.map((p) => rotAbout(p, c, st.d)); wd.pts = wbase.map((p) => rotAbout(p, c, st.d)); };
    body.addUpdater(place);
    const turn = new Anim({ runTime: 2.4 }, { update: (a) => { st.d = 180 * a; }, finish: () => { st.d = 180; } });
    return { mobs: [body, wd], body, wd, turn };
  }
  // after the spin the copy stays, faint, so its corners show where the construction must put its points
  const COPY_DIM = 0.3;
  beat('half-turn', {
    learn: 'Spin about which point? A half turn sends a point through the center and as far again, so: the point halfway from C to B.',
    teach: 'A half turn about the middle of CB.',
    ask: 'Around which point must the triangle spin, and why there?',
    answer: 'The point halfway between C and B: a half turn about it sends C exactly onto B, so the copy of ∠C lands at B, inside ∠CBD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, proofSpec(ctx, PROOF_TOP), { runTime: 0.8 })]));
    S.opts = null;
    S.pf.mid = pdot(PF.M);
    await ctx.play(FadeIn(S.pf.mid, { runTime: 0.5 }));
    await ctx.play(Indicate(S.pf.mid, { scale: 2, runTime: 0.6 }));
    const cp = (S.pf.copy = halfTurnCopy(ctx, [PF.A, PF.B, PF.C], PF.M, [PF.C, PF.A, PF.B], K.teal));
    await ctx.play(FadeIn(cp.mobs, { runTime: 0.6 }));
    await ctx.play(cp.turn);
    // the copy's wedge stays on the imagined one; the copy itself stays faint, showing where A landed
    await ctx.play(AnimGroup([FadeOut(live(S.pf.ghost), { runTime: 0.8 }), fadeTo(cp.body, COPY_DIM)]));
    S.pf.ghost = null;
  });

  // ================================================================== 18. midpoint
  beat('midpoint', {
    learn: 'That point is M, the *midpoint* of CB: CM = MB, which is why C lands on B. Each segment has one midpoint (Midpoint Postulate).',
    teach: 'M, the midpoint of CB: CM = MB.',
    ask: 'Why is M the midpoint of CB, and why is CM = MB?',
    answer: 'The spin must send C exactly onto B, so its center is halfway between them. A segment has exactly one midpoint (Midpoint Postulate), and it cuts the segment into two equal parts.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    S.pf.M = t.point('M', PF.M, { nameDeg: 78 });
    S.pf.t1 = [CH5.ticks(ctx.scene, PF.C, PF.M, 1, { len: tickLen(ctx) }), CH5.ticks(ctx.scene, PF.M, PF.B, 1, { len: tickLen(ctx) })];
    await ctx.play(AnimGroup([S.pf.M.show(), FadeOut(live(S.pf.mid), { runTime: 0.3 })]));
    S.pf.mid = null;
    await ctx.play(LaggedStart(S.pf.t1.map((k) => k.show()), { lagRatio: 0.5 }));
  });

  // ================================================================== 19. double
  beat('double', {
    learn: 'Same for A: the spin carries it through M and as far again. So draw a line from A through M on to P, with MP = AM (Ruler Postulate).',
    teach: 'P on line AM, past M, with MP = AM.',
    ask: 'How is P placed, and why there?',
    answer: 'On line AM, past M, with MP = AM: that is where the half turn about M sends A. The Ruler Postulate gives a point at any distance along a line.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    S.pf.P = t.point('P', PF.P, { nameDeg: 45 });
    S.pf.AP = t.seg('A', 'P', { color: K.text, width: 2 });
    await ctx.play(S.pf.AP.show({ runTime: 1.4 }));
    await ctx.play(AnimGroup([S.pf.P.show(), FadeOut(live(S.pf.copy.body), { runTime: 0.6 })]));
    S.pf.t2 = [CH5.ticks(ctx.scene, PF.A, PF.M, 2, { len: tickLen(ctx) }), CH5.ticks(ctx.scene, PF.M, PF.P, 2, { len: tickLen(ctx) })];
    await ctx.play(LaggedStart(S.pf.t2.map((k) => k.show()), { lagRatio: 0.5 }));
  });

  // ================================================================== 20. join
  const triFlash = (pts, color = K.text) => ShowPassingFlash(new PathMob([...pts, pts[0]], { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime: 1.1, width: 0.4 });
  beat('join', {
    learn: 'Join B to P. If the spin really works, it carries $\\triangle ACM$ exactly onto $\\triangle PBM$, and $\\angle C$ onto $\\angle CBP$.',
    teach: 'Join BP: $\\triangle ACM$ and $\\triangle PBM$.',
    ask: 'Which two triangles does the construction make, and what should the spin do with them?',
    answer: '△ACM and △PBM, which meet at M. The half turn about M should carry △ACM onto △PBM, and ∠C onto ∠CBP.',
  }, async (ctx) => {
    ctx.say();
    S.pf.BP = S.tri.seg('B', 'P', { color: K.text, width: 2 });
    await ctx.play(S.pf.BP.show({ runTime: 0.9 }));
    await ctx.play(triFlash([PF.A, PF.C, PF.M]));
    await ctx.play(triFlash([PF.P, PF.B, PF.M]));
  });

  // ================================================================== 21. vertical
  beat('vertical', {
    learn: 'But a picture can fool us, so let’s prove it. Lines CB and AP cross at M, so $\\angle AMC$ and $\\angle PMB$ are vertical angles: equal.',
    teach: '$\\measuredangle AMC = \\measuredangle PMB$: vertical angles.',
    ask: 'Why is ∡AMC = ∡PMB?',
    answer: 'They are vertical angles, made by the crossing lines CB and AP (Vertical Angle Theorem).',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri, r = arcR(ctx, 0) - 6;
    S.pf.vm = [t.markAt('M', 'A', 'C', { color: K.text, rpx: r, width: 2, fill: 0.1 }), t.markAt('M', 'P', 'B', { color: K.text, rpx: r, width: 2, fill: 0.1 }),
      t.markAt('M', 'A', 'C', { color: K.text, rpx: r + 5, width: 2 }), t.markAt('M', 'P', 'B', { color: K.text, rpx: r + 5, width: 2 })];
    await ctx.play(LaggedStart(S.pf.vm.map((a) => a.show()), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup(S.pf.vm.map((a) => a.flash())));
  });

  // ================================================================== 22. sas
  const SAS_ITEMS = [{ id: 'sas', text: 'SAS' }, { id: 'asa', text: 'ASA' }, { id: 'sss', text: 'SSS' }];
  beat('sas', {
    learn: 'CM = MB, AM = MP and $\\measuredangle AMC = \\measuredangle PMB$. Which rule proves ${\\triangle ACM \\cong \\triangle PBM}$? Tap SAS, ASA or SSS below.',
    teach: 'Tap SAS, ASA or SSS below.',
    ask: 'Why is △ACM ≅ △PBM?',
    answer: 'SAS: CM = MB, ∡AMC = ∡PMB, AM = PM, and the equal angles are the ones between the equal sides.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, SAS_ITEMS));
    await ctx.play(cam(ctx, proofSpec(ctx, PROOF_TOP, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(AnimGroup(S.pf.t1.map((k) => Indicate(k.mob, { scale: 1.6, runTime: 0.8 }))));
    await ctx.play(AnimGroup(S.pf.vm.map((a) => a.flash())));
    await ctx.play(AnimGroup(S.pf.t2.map((k) => Indicate(k.mob, { scale: 1.6, runTime: 0.8 }))));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    const SAY = {
      sas: 'Yes, SAS: CM = MB and AM = MP, with the equal angles at M between them. So ${\\triangle ACM \\cong \\triangle PBM}$.',
      asa: 'ASA needs two pairs of equal angles. We have two pairs of equal sides and the angle between them, at M: that’s SAS.',
      sss: 'We don’t know AC = PB yet. Two pairs of sides and the angles between them are equal: SAS.',
    };
    ctx.say(SAY[g], '$\\triangle ACM \\cong \\triangle PBM$ by SAS.');
    await ctx.play(w.reveal('sas'));
    const m = note(ctx, 1, `\\triangle ACM \\cong \\triangle PBM\\ ${bl('(\\text{SAS})')}`);
    await ctx.play(Write(m, { runTime: 1 }));
  });

  // ================================================================== 24. matching
  beat('matching', {
    learn: 'So $\\measuredangle CBP = \\measuredangle C$ for certain (corresponding parts of congruent triangles). The angle inside $\\angle CBD$ really is a copy of $\\angle C$.',
    teach: '$\\measuredangle CBP = \\measuredangle C$.',
    ask: 'Why is ∡C = ∡CBP?',
    answer: 'They are corresponding parts of the congruent triangles ACM and PBM. So the copy the spin promised is proved, not just seen.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, proofSpec(ctx, PROOF_TOP), { runTime: 0.8 })]));
    S.opts = null;
    S.pf.cbp = S.tri.markAt('B', 'C', 'P', { color: K.teal, rpx: arcR(ctx, 1), fill: 0.16, width: 2.5 });
    await ctx.play(AnimGroup([FadeOut(live(S.pf.copy.wd), { runTime: 0.8 }), S.pf.cbp.show()]));
    await ctx.play(AnimGroup([S.pf.c.flash(), S.pf.cbp.flash()]));
    const m = note(ctx, 2, `${tl(mA('CBP'))} = ${tl(mA('C'))}`);
    await ctx.play(Write(m, { runTime: 0.9 }));
  });

  // ================================================================== 25. split
  beat('split', {
    learn: 'Ray BP lies between BC and BD, so it splits $\\angle CBD$ in two: $\\measuredangle CBD = \\measuredangle CBP + \\measuredangle PBD$ (Betweenness of Rays Theorem).',
    teach: '$\\measuredangle CBD = \\measuredangle CBP + \\measuredangle PBD$.',
    ask: 'How does ray BP split ∠CBD?',
    answer: '∡CBD = ∡CBP + ∡PBD, by the Betweenness of Rays Theorem.',
  }, async (ctx) => {
    ctx.say();
    S.pf.pbd = S.tri.markAt('B', 'P', 'D', { color: K.lav, rpx: arcR(ctx, 1), fill: 0.16, width: 2.5 });
    await ctx.play(S.pf.pbd.show());
    await ctx.play(S.pf.BP.flash());
    const m = note(ctx, 3, `${pk(mA('CBD'))} = ${tl(mA('CBP'))} + ${lv(mA('PBD'))}`);
    await ctx.play(Write(m, { runTime: 1.2 }));
    await ctx.play(AnimGroup([S.pf.cbd.flash()]));
    await ctx.play(AnimGroup([S.pf.cbp.flash(), S.pf.pbd.flash()]));
  });

  // ================================================================== 26. whole-guess
  const WHOLE_ITEMS = [{ id: 'whole', text: 'Whole greater than its part' }, { id: 'trans', text: 'Transitive' }, { id: 'three', text: 'Three possibilities' }];
  beat('whole-guess', {
    learn: 'Back to the plan: which property gives $\\measuredangle CBD > \\measuredangle CBP$? Tap one of the three properties below.',
    teach: 'Tap one of the three properties below.',
    ask: 'Why is ∡CBD > ∡CBP?',
    answer: '∡CBD = ∡CBP + ∡PBD and ∡PBD > 0: the whole is greater than its part.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, WHOLE_ITEMS));
    await ctx.play(cam(ctx, proofSpec(ctx, PROOF_TOP, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'whole' });
    const SAY = {
      whole: 'Yes: $\\measuredangle PBD > 0$, so the whole, $\\measuredangle CBD$, is greater than its part, $\\measuredangle CBP$.',
      trans: 'There’s no chain of > here yet. Since $\\measuredangle PBD > 0$, the whole, $\\measuredangle CBD$, is greater than its part, $\\measuredangle CBP$.',
      three: 'That only says one of three things is true. Since $\\measuredangle PBD > 0$, the whole, $\\measuredangle CBD$, is greater than its part, $\\measuredangle CBP$.',
    };
    ctx.say(SAY[g], 'Whole greater than its part.');
    await ctx.play(w.reveal('whole'));
    await ctx.play(S.pf.pbd.flash());
    // the split line drops its part: "= ∡CBP + ∡PBD" becomes "> ∡CBP", while ∡CBD and ∡CBP stay where they are
    await rewrite(ctx, 3, `${pk(mA('CBD'))} > ${tl(mA('CBP'))}`, { key: [[mA('CBP'), mA('CBP')]] });
  });

  // ================================================================== 27. proved
  beat('proved', {
    learn: 'Substitution: $\\measuredangle C$ equals $\\measuredangle CBP$, so it may take its place. The last line now reads exactly like the goal.',
    teach: 'Substitution: $\\measuredangle CBD > \\measuredangle C$.',
    ask: 'How does the proof finish?',
    answer: '∡CBD > ∡CBP and ∡CBP = ∡C, so by substitution ∡CBD > ∡C.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, proofSpec(ctx, PROOF_TOP), { runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(AnimGroup([Indicate(S.notes[3], { scale: 1.08 }), Indicate(S.notes[2], { scale: 1.08 })]));
    await ctx.play(AnimGroup([S.pf.cbp.flash(), S.pf.c.flash()]));
    // substitution: CBP fades out of "∡CBD > ∡CBP", and the C of "∡CBP = ∡C" flies down into its place
    await rewrite(ctx, 3, `${pk(mA('CBD'))} > ${tl(mA('C'))}`, { extra: [S.notes[2]], key: [['CBP', null], [null, 'C']] });
    // the line now reads exactly as the goal at the top
    await ctx.play(AnimGroup([Indicate(S.notes[0], { scale: 1.06 }), Indicate(S.notes[3], { scale: 1.1 }), S.pf.cbd.flash(), S.pf.c.flash()]));
  });

  // ================================================================== 28. proof-table
  const PROOF_ROWS = () => [
    { id: 's1', s: '\\mathrm{CM} = \\mathrm{MB},\\ \\mathrm{AM} = \\mathrm{MP}', r: 'M is the midpoint of CB; P placed by the Ruler Postulate' },
    { id: 's2', s: `${mA('AMC')} = ${mA('PMB')}`, r: 'Vertical Angle Theorem' },
    { id: 's3', s: '\\triangle ACM \\cong \\triangle PBM', r: 'SAS (steps 1 and 2)' },
    { id: 's4', s: `${tl(mA('C'))} = ${tl(mA('CBP'))}`, r: 'Corresponding parts of congruent triangles' },
    { id: 's5', s: `${pk(mA('CBD'))} = ${tl(mA('CBP'))} + ${lv(mA('PBD'))}`, r: 'Betweenness of Rays Theorem' },
    { id: 's6', s: `${pk(mA('CBD'))} > ${tl(mA('CBP'))}`, r: 'Whole greater than its part' },
    { id: 's7', s: `${pk(mA('CBD'))} > ${tl(mA('C'))}`, r: 'Substitution (steps 4 and 6)' },
  ];
  const GIVEN = 'Given: ∠CBD is an exterior angle of △ABC. Prove: ∡CBD > ∡C.';
  beat('proof-table', {
    learn: 'Here is the whole argument written as a proof: each statement, with the reason it is true.',
    teach: 'The proof, step by step.',
    ask: 'Give the steps of the proof and a reason for each.',
    answer: '1 CM = MB, AM = MP (midpoint; Ruler Postulate). 2 ∡AMC = ∡PMB (vertical angles). 3 △ACM ≅ △PBM (SAS). 4 ∡C = ∡CBP (corresponding parts). 5 ∡CBD = ∡CBP + ∡PBD (Betweenness of Rays). 6 ∡CBD > ∡CBP (whole greater than its part). 7 ∡CBD > ∡C (substitution).',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    await fadeAway(ctx, S.notes, 0.5);
    S.notes = [];
    const gsize = n ? 14 : 16, gw = n ? stageW(ctx) : Math.round(0.56 * ctx.size.w);
    const gh = W.measure(GIVEN, { size: gsize * ui, width: gw }).h;
    const gx = n ? centerX(ctx) : ctx.insets.left + 8 * ui + gw / 2;
    S.given = T(GIVEN, [gx, ctx.insets.top + 4 + gh / 2], { size: gsize, width: gw, color: K.muted });
    // the table sits under the given line: beside the figure on a wide stage, above it on a narrow one
    const keep = ctx.scene.baseInsets;
    ctx.scene.baseInsets = Object.assign({}, keep, { top: keep.top + Math.ceil(gh + 10 * ui) });
    const p = (S.proof = W.proof(ctx.scene, PROOF_ROWS(), n ? { place: 'top', size: 13 } : { place: 'left', width: Math.round(0.56 * ctx.size.w), size: 15 }));
    ctx.scene.baseInsets = keep;
    const pin = p.inset();
    const ins = n ? { top: pin.top + Math.ceil(gh + 10 * ui) } : { left: pin.left };
    await ctx.play(AnimGroup([cam(ctx, Object.assign({}, PROOF_TOP, { topPx: 14, botPx: 24, ins, maxS: 80 }), { runTime: 1 }), Write(S.given, { runTime: 1 })]));
    await ctx.play(p.show({ from: 's1', upTo: 's7' }));
  });

  // ================================================================== 29. confess
  beat('confess', {
    learn: 'I have to confess: we proved only half. The theorem says *both* remote interior angles, and we never compared $\\angle CBD$ with $\\angle A$.',
    teach: 'Only half proved: $\\angle A$ is left.',
    ask: 'What did the proof leave out?',
    answer: 'The other remote interior angle: that ∡CBD > ∡A.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.proof.hide(), FadeOut(live(S.given), { runTime: 0.5 }), cam(ctx, proofSpec(ctx, PROOF_TOP), { runTime: 1 })]));
    S.proof = S.given = null;
    S.pf.a = S.tri.mark('A', { color: K.gold, rpx: arcR(ctx, 1), fill: 0.16, width: 2.5 });
    await ctx.play(S.pf.a.show());
    const m = note(ctx, 0, `${pk(mA('CBD'))} > ${gd(mA('A'))}\\ ?`, { color: K.muted });
    await ctx.play(Write(m, { runTime: 0.9 }));
    await ctx.play(AnimGroup([S.pf.a.flash(), S.pf.cbd.flash()]));
  });

  // ================================================================== 30. other-half: the same trick about N
  beat('other-half', {
    learn: 'Same trick for $\\angle A$: give the triangle a half turn about N, the midpoint of AB. A lands on B, carrying a copy of $\\angle A$.',
    teach: 'Same trick: a half turn about N.',
    ask: 'How do we copy ∠A to B?',
    answer: 'With a half turn about N, the midpoint of AB (Midpoint Postulate): it sends A exactly onto B, so the copy of ∠A lands at B.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri, pf = S.pf;
    // the first half's construction steps back; the figure grows downward
    await ctx.play(AnimGroup([
      hideAll(pf.M, pf.P, pf.AP, pf.BP, pf.t1, pf.t2, pf.vm, pf.cbp, pf.pbd),
      cam(ctx, proofSpec(ctx, PROOF_ALL), { runTime: 1.2 }),
    ]));
    pf.N = t.point('N', PF.N, { nameDeg: 228 });
    pf.u1 = [CH5.ticks(ctx.scene, PF.A, PF.N, 1, { len: tickLen(ctx) }), CH5.ticks(ctx.scene, PF.N, PF.B, 1, { len: tickLen(ctx) })];
    await ctx.play(AnimGroup([pf.N.show(), ...pf.u1.map((k) => k.show())]));
    const cp = (pf.copy2 = halfTurnCopy(ctx, [PF.A, PF.B, PF.C], PF.N, [PF.A, PF.B, PF.C], K.gold));
    await ctx.play(FadeIn(cp.mobs, { runTime: 0.5 }));
    await ctx.play(cp.turn);
    // the gold wedge stays at B; the copy stays faint, showing where C landed
    await ctx.play(fadeTo(cp.body, COPY_DIM));
  });

  // ================================================================== other-guess: predict the construction of Q
  const LINE_ITEMS = [{ id: 'an', text: 'From A through N' }, { id: 'cb', text: 'From C through B' }, { id: 'cn', text: 'From C through N' }];
  beat('other-guess', {
    learn: 'C lands at a new point; call it Q. Which line builds Q, the way the line through M built P? Tap one of the three lines below.',
    teach: 'Tap one of the three lines below.',
    ask: 'Which line builds Q?',
    answer: 'From C through N, on past N the same distance again: NQ = CN (Ruler Postulate), just as MP = AM. Join B to Q: △ANC ≅ △BNQ by SAS (AN = NB, the vertical angles at N, CN = NQ).',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri, pf = S.pf;
    const w = (S.opts = options(ctx, LINE_ITEMS));
    // on a phone only one note row is in use here, so the tall figure takes the rest of the notes band
    const spec = ctx.narrow ? Object.assign({}, PROOF_ALL, { topPx: 14, botPx: 24, ins: { top: lineH(ctx) + 8, bottom: w.inset().bottom }, maxS: 80 })
      : proofSpec(ctx, PROOF_ALL, { bottom: w.inset().bottom });
    await ctx.play(cam(ctx, spec, { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'cn' });
    const SAY = {
      cn: 'Yes: C goes through N and as far again. Then join B to Q. SAS again: AN = NB, the vertical angles at N, CN = NQ, so ${\\triangle ANC \\cong \\triangle BNQ}$.',
      an: 'A and N both lie on AB, so that line never leaves it. C goes through N and as far again: NQ = CN. SAS again: ${\\triangle ANC \\cong \\triangle BNQ}$.',
      cb: 'That line misses N, the center of the spin. C goes through N and as far again: NQ = CN. SAS again: ${\\triangle ANC \\cong \\triangle BNQ}$.',
    };
    ctx.say(SAY[g], '${\\triangle ANC \\cong \\triangle BNQ}$ by SAS.');
    await ctx.play(w.reveal('cn'));
    pf.Q = t.point('Q', PF.Q, { nameDeg: -90 });
    pf.CQ = t.seg('C', 'Q', { color: K.text, width: 2 });
    pf.BQ = t.seg('B', 'Q', { color: K.text, width: 2 });
    pf.u2 = [CH5.ticks(ctx.scene, PF.C, PF.N, 2, { len: tickLen(ctx), at: 0.35 }), CH5.ticks(ctx.scene, PF.N, PF.Q, 2, { len: tickLen(ctx) })];
    await ctx.play(pf.CQ.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([pf.Q.show(), FadeOut(live(pf.copy2.body), { runTime: 0.6 }), ...pf.u2.map((k) => k.show())]));
    await ctx.play(pf.BQ.show({ runTime: 0.8 }));
    // the vertical angles at N, marked as those at M were: double white arcs
    const r = arcR(ctx, 0) - 6;
    pf.vn = [t.markAt('N', 'A', 'C', { color: K.text, rpx: r, width: 2, fill: 0.1 }), t.markAt('N', 'B', 'Q', { color: K.text, rpx: r, width: 2, fill: 0.1 }),
      t.markAt('N', 'A', 'C', { color: K.text, rpx: r + 5, width: 2 }), t.markAt('N', 'B', 'Q', { color: K.text, rpx: r + 5, width: 2 })];
    await ctx.play(LaggedStart(pf.vn.map((a) => a.show()), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([...pf.u1.map((k) => Indicate(k.mob, { scale: 1.6, runTime: 0.8 })), ...pf.vn.map((a) => a.flash()), ...pf.u2.map((k) => Indicate(k.mob, { scale: 1.6, runTime: 0.8 }))]));
    await ctx.play(AnimGroup([triFlash([PF.A, PF.N, PF.C]), triFlash([PF.B, PF.N, PF.Q])]));
  });

  // ================================================================== 31. other-copy: the copy of ∠A lands inside ∠ABE
  beat('other-copy', {
    learn: 'This copy lands below AB, outside $\\angle CBD$. So extend CB past B to E: the copy sits inside $\\angle ABE$, the other exterior angle at B.',
    teach: 'The copy of $\\angle A$ lands inside $\\angle ABE$.',
    ask: 'Where does the copy of ∠A land, and what follows?',
    answer: 'At B, as ∠ABQ, below AB: outside ∠CBD, but inside ∠ABE (CB extended past B to E). ∡ABQ = ∡A (corresponding parts); ∡ABE > ∡ABQ (whole greater than its part); so ∡ABE > ∡A.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri, pf = S.pf;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, proofSpec(ctx, PROOF_ALL), { runTime: 0.8 })]));
    S.opts = null;
    pf.abq = t.markAt('B', 'A', 'Q', { color: K.gold, rpx: arcR(ctx, 1), fill: 0.16, width: 2.5 });
    await ctx.play(AnimGroup([FadeOut(live(pf.copy2.wd), { runTime: 0.8 }), pf.abq.show()]));
    pf.BE = t.extend('B', 'C', 3.5, { name: 'E', dash: '6 5', nameDeg: -10 });
    pf.abe = t.markAt('B', 'A', 'E', { color: K.pink, rpx: arcR(ctx, 2), fill: 0.12, width: 2.5 });
    // B's name steps out of the way of the new dashed side BE, into the gap between BE and BD
    pf.Bname = pname(ctx, PF.B, 'B', -22, 32, { size: ctx.narrow ? 16 : 19 });
    await ctx.play(AnimGroup([pf.BE.show(), fadeTo(t._vertex('B').nameMob, 0, 0.5), FadeIn(pf.Bname, { runTime: 0.6 })]));
    await ctx.play(pf.abe.show());
    await ctx.play(AnimGroup([pf.abe.flash(), pf.abq.flash()]));
    await fadeAway(ctx, S.notes, 0.4);
    S.notes = [];
    const rows = [note(ctx, 0, `${gd(mA('ABQ'))} = ${gd(mA('A'))}`), note(ctx, 1, `${pk(mA('ABE'))} > ${gd(mA('ABQ'))}`)];
    await ctx.play(writeRows(rows, 0.7));
    // substitution: ABQ fades out of "∡ABE > ∡ABQ", and the A of "∡ABQ = ∡A" flies down into its place
    await rewrite(ctx, 1, `${pk(mA('ABE'))} > ${gd(mA('A'))}`, { extra: [rows[0]], key: [['ABQ', null], [null, 'A']] });
  });

  // ================================================================== 32. vertical-swap
  beat('vertical-swap', {
    learn: 'Recall: the two exterior angles at B, $\\angle ABE$ and $\\angle CBD$, are vertical angles, so equal. Substitution: $\\measuredangle CBD > \\measuredangle A$ too.',
    teach: 'Vertical angles: $\\measuredangle CBD > \\measuredangle A$ too.',
    ask: 'Why does ∡ABE > ∡A give ∡CBD > ∡A?',
    answer: '∠ABE and ∠CBD are vertical angles, so ∡ABE = ∡CBD; substitution turns ∡ABE > ∡A into ∡CBD > ∡A.',
  }, async (ctx) => {
    ctx.say();
    const pf = S.pf;
    await ctx.play(AnimGroup([flashLine(PF.A, PF.D), flashLine(PF.C, PF.E)]));
    await ctx.play(AnimGroup([pf.abe.flash(), pf.cbd.flash()]));
    const eq = note(ctx, 2, `${pk(mA('ABE'))} = ${pk(mA('CBD'))}`);
    await ctx.play(Write(eq, { runTime: 0.9 }));
    // substitution: ABE fades out of "∡ABE > ∡A", and CBD flies up from "∡ABE = ∡CBD" into its place
    await rewrite(ctx, 1, `${pk(mA('CBD'))} > ${gd(mA('A'))}`, { extra: [eq], key: [['ABE', null], [null, 'CBD']] });
    // the result pulses last, so the beat ends on it
    await ctx.play(AnimGroup([Indicate(S.notes[1], { scale: 1.1, runTime: 0.9 }), pf.cbd.flash(), pf.a.flash()]));
  });

  // ================================================================== one triangle of any kind, reshaped by dragging C
  // A and B stay put; C follows the drag (S.rs.st.c). The figure, the arcs, the comparisons and the kind label all read C
  // every frame, so a drag updates them live; the beat that builds it (any-kind) resets S.rs, so a replay rebuilds the same
  // picture. The three measures are never shown side by side, so their sum stays for a later lesson to find.
  const RS = X.RESHAPE;
  // a phone, whose stage is narrow, gets a shorter extension BD, a narrower and taller box for C and a narrower x range, so
  // the triangle is drawn larger and C still has room to move (left of A and right of B for the obtuse shapes)
  const rsBox = (ctx) => (ctx.narrow ? [-4.6, RS.box[1], 3.4, 5.6] : RS.box);
  const rsD = (ctx) => (ctx.narrow ? [4.2, 0] : RS.D);
  const rsSpec = (ctx, ins) => Object.assign(ctx.narrow ? { x0: -4.9, x1: 4.5 } : { x0: -6.1, x1: 5.6 }, { y0: 0, y1: rsBox(ctx)[3], topPx: 42, botPx: 62, ins: merge(ins, counterIns(ctx)), maxS: 70 });
  const KIND_TEX = { acute: '\\text{acute triangle}', right: '\\text{right triangle}', obtuse: '\\text{obtuse triangle}' };
  // C snaps onto a right angle when it comes within RS_SNAP px of one: the circle on diameter AB (a right angle at C), or
  // the upright lines through A and B (a right angle at A or at B). Held there, the triangle reads exactly 90°.
  const RS_SNAP = 8;
  function snapRight(ctx, q, box) {
    const tol = RS_SNAP * ctx.uiScale / ctx.scene.cam.s;
    const A = RS.A, B = RS.B, O = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], r = Math.hypot(B[0] - A[0], B[1] - A[1]) / 2;
    const d = Math.hypot(q[0] - O[0], q[1] - O[1]);
    const cands = [[A[0], q[1]], [B[0], q[1]]];
    if (d > 1e-9) cands.push([O[0] + (q[0] - O[0]) * r / d, O[1] + (q[1] - O[1]) * r / d]);
    let best = null, bd = tol;
    for (const c of cands) {
      const e = Math.hypot(c[0] - q[0], c[1] - q[1]);
      const inside = c[0] >= box[0] && c[0] <= box[2] && c[1] >= box[1] && c[1] <= box[3];
      if (inside && e <= bd) { best = c; bd = e; }
    }
    return best || q;
  }
  // the readouts: the two comparisons, whose sign is read from the measures (whole degrees)
  function rsReadouts(ctx, val) {
    const rel = (a, b) => (a > b ? '>' : a < b ? '<' : '=');
    const items = [[
      { key: 'gtA', live: () => `${pk(mA('CBD'))} ${rel(Math.round(val().cbd), Math.round(val().a))} ${gd(mA('A'))}`, tex: `${pk(mA('CBD'))} > ${gd(mA('A'))}` },
      { key: 'gtC', live: () => `${pk(mA('CBD'))} ${rel(Math.round(val().cbd), Math.round(val().c))} ${tl(mA('C'))}`, tex: `${pk(mA('CBD'))} > ${tl(mA('C'))}` },
    ]];
    const plan = rowsPlan(ctx, items, { size: ctx.narrow ? 16 : 20 });
    const ms = rowsMake(ctx, plan);
    const live = Object.fromEntries(items.flat().map((it) => [it.key, it.live]));
    for (const m of ms) { m.setContent(live[m.key]()); m.addUpdater(() => m.setContent(live[m.key]())); }
    return { mobs: ms, height: plan.height };
  }
  function buildReshape(ctx) {
    const st = { c: RS.C.slice() };
    const Cf = () => st.c, val = () => X.reshape(st.c), n = ctx.narrow;
    // the names are placed by hand (A down-left, B and D below, C above), clear of the extension and of the white dot at C
    const t = CH5.tri(ctx.scene, [{ id: 'A', p: RS.A, name: '' }, { id: 'B', p: RS.B, name: '' }, { id: 'C', p: Cf, name: '' }], { size: n ? 16 : 19 });
    const rs = { st, val, t };
    const D = rsD(ctx);
    rs.BD = t.extend('B', 'A', D[0] - RS.B[0], { dash: null });
    rs.names = [pname(ctx, RS.A, 'A', 225, 22), pname(ctx, RS.B, 'B', -90, 22), pname(ctx, D, 'D', -90, 22), pname(ctx, Cf, 'C', 90, 28)];
    rs.dots = [pdot(RS.A), pdot(RS.B), pdot(D)];
    rs.cbd = arc(ctx, RS.B, D, Cf, K.pink, { rpx: n ? 26 : 38, fill: 0.14, width: 2.5 });
    rs.a = t.mark('A', { color: K.gold, rpx: n ? 26 : 38, fill: 0.16, width: 2.5 });
    rs.c = t.mark('C', { color: K.teal, rpx: n ? 26 : 38, fill: 0.16, width: 2.5 });
    rs.kind = new Label(KIND_TEX[val().kind], { at: [(RS.A[0] + RS.B[0]) / 2, 0], dy: (n ? 46 : 48) * ctx.uiScale, size: n ? 15 : 17, color: K.text, z: 25 });
    rs.kind.addUpdater((m) => m.setContent(KIND_TEX[val().kind]));
    rs.read = rsReadouts(ctx, val);
    rs.ins = { top: rs.read.height };
    return rs;
  }

  // ================================================================== any-kind: the figure, and the three kinds named
  beat('any-kind', {
    learn: 'The proof never used the kind of triangle: *acute* (every angle under 90°), *right* (one angle of 90°) or *obtuse* (one angle over 90°).',
    teach: 'Acute, right or obtuse: the proof covers each.',
    ask: 'What are the three kinds of triangle, by their angles? Which kind did the proof need?',
    answer: 'Acute (every angle under 90°), right (one angle of 90°), obtuse (one angle over 90°). The proof needed none in particular: it never used the kind.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const rs = (S.rs = buildReshape(ctx));
    camNow(ctx, rsSpec(ctx, rs.ins));
    await ctx.play(rs.t.show());
    await ctx.play(AnimGroup([rs.BD.show(), ...rs.dots.map((d) => FadeIn(d, { runTime: 0.4 })), LaggedStart(rs.names.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.2 })]));
    await ctx.play(LaggedStart([rs.cbd.show(), rs.a.show(), rs.c.show()], { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(rs.read.mobs.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(Write(rs.kind, { runTime: 0.6 }));
    await ctx.play(Indicate(rs.kind, { scale: 1.15, runTime: 0.8 }));
  });

  // ================================================================== reshape: drag C, try to break the theorem
  beat('reshape', {
    learn: 'Try to break the theorem: drag the white dot at C to reshape the triangle, through all three kinds. Watch the two comparisons at the top.',
    teach: 'Drag the white dot at C: all three kinds.',
    ask: 'Can you place C so that ∠CBD is not greater than ∠A or ∠C?',
    answer: 'No: acute, right or obtuse, ∡CBD stays greater than both ∡A and ∡C, as the proof says it must.',
  }, async (ctx) => {
    ctx.say();
    const rs = S.rs, st = rs.st, box = rsBox(ctx);
    // the kind it starts as counts as seen; Continue opens once all three kinds have been
    const seen = new Set([rs.val().kind]);
    const count = () => `kinds seen: ${seen.size} of 3`;
    S.counter = T(count(), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    const w = (S.drag = W.dragPoint(ctx.scene, st.c.slice(), { bounds: box, label: 'The white dot at C: drag it to reshape the triangle' }));
    if (!ctx.rebuilding) await ctx.play(AnimGroup([FadeIn(S.counter, { runTime: 0.6 }), Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 })]));
    else ctx.scene.add(S.counter);
    let told = false;
    w.on((v) => {
      // near a right angle, C snaps onto it (the handle follows; the next move of the pointer lets it go again)
      const q = snapRight(ctx, v, box);
      if (Math.hypot(q[0] - v[0], q[1] - v[1]) > 1e-9) { w.setDraft(q); return; }
      st.c = v.slice();
      seen.add(rs.val().kind);
      S.counter.setContent(count());
      if (!told && seen.size >= 3) {
        told = true;
        say(ctx, 'It never breaks: acute, right or obtuse, $\\measuredangle CBD$ stays greater than both $\\measuredangle A$ and $\\measuredangle C$, as the proof said it must.', 'It never breaks, whatever the kind.');
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.explore({ done: () => seen.size >= 3, progress: () => seen.size });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== the three kinds of triangle
  function kindsLayout(ctx, ins) {
    const n = ctx.narrow;
    // a phone puts them in two rows (acute and right side by side, obtuse under them), so each is drawn as large as the
    // room above the true-or-false bins allows
    const off = n ? [[-3.7, 0], [3.7, 0], [0, -5.9]] : [[-8.2, 0], [0, 0], [8.2, 0]];
    const box = n ? { x0: -7.5, x1: 7.5, y0: -8.7, y1: 4.6 } : { x0: -12.2, x1: 12.2, y0: -1.6, y1: 4.6 };
    return { off, spec: Object.assign(box, { topPx: 6, botPx: 22, ins, maxS: 70 }) };
  }
  function buildKinds(ctx, ins) {
    const L = kindsLayout(ctx, ins), n = ctx.narrow;
    const rS = n ? 11 : 20;
    const kinds = X.KINDS.map((k, i) => {
      const o = L.off[i], P = k.pts.map((p) => [p[0] + o[0], p[1] + o[1]]);
      const sides = [0, 1, 2].map((j) => Line(P[j], P[(j + 1) % 3], { stroke: K.text, width: 2, z: 7 }));
      const ext = [], arcs = [], pairs = [];
      P.forEach((v, j) => {
        const a = P[(j + 1) % 3], b = P[(j + 2) % 3];
        const ea = past(a, v, X.EXTEND), eb = past(b, v, X.EXTEND);
        ext.push(Line(v, ea, { stroke: K.text, width: 1.6, dash: '5 4', z: 6 }), Line(v, eb, { stroke: K.text, width: 1.6, dash: '5 4', z: 6 }));
        const x1 = arc(ctx, v, ea, b, K.pink, { rpx: rS, fill: 0.18, width: 2 }), x2 = arc(ctx, v, eb, a, K.pink, { rpx: rS, fill: 0.18, width: 2 });
        arcs.push(x1, x2);
        pairs.push([x1, x2]);
      });
      const inner = k.id === 'right' ? arc(ctx, P[0], P[1], P[2], K.text, { rpx: rS - 4, fill: 0, width: 2 }) : null;
      // on a phone the stack can shrink a lot, so the name sits a fixed world distance under its triangle
      const label = new Label(`\\text{${k.name}}`, { at: [o[0], o[1] - (n ? 2.0 : 1.4)], dy: n ? 0 : 14 * ctx.uiScale, size: n ? 14 : 16, color: K.muted, z: 20 });
      return { id: k.id, P, sides, ext, arcs, pairs, inner, label };
    });
    return { L, kinds };
  }

  // ================================================================== 33. three-kinds
  beat('three-kinds', {
    learn: 'Now the three kinds side by side, each with every side extended both ways, so all six of its exterior angles show.',
    teach: 'Six exterior angles on each kind of triangle.',
    ask: 'Which kinds of triangle does the theorem cover?',
    answer: 'All of them: acute, right and obtuse. The proof never used the kind of triangle.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const B = (S.kinds = buildKinds(ctx, {}));
    camNow(ctx, B.L.spec);
    for (const k of B.kinds) {
      await ctx.play(AnimGroup([LaggedStart(k.sides.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }), Write(k.label, { runTime: 0.6 })]));
    }
    await ctx.play(LaggedStart(B.kinds.map((k) => LaggedStart(k.ext.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.15 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(B.kinds.map((k) => LaggedStart(k.arcs.map((a) => a.show({ runTime: 0.4 })), { lagRatio: 0.15 })), { lagRatio: 0.3 }));
    const r = B.kinds[1];
    await ctx.play(r.inner.show());
  });

  // ================================================================== 34. true-false
  const TF_CARDS = [
    { id: 'c1', text: 'In some triangles, every exterior angle is obtuse.', tag: 'All six obtuse' },
    { id: 'c2', text: 'An exterior angle can be smaller than a remote interior angle.', tag: 'Smaller than remote' },
    { id: 'c3', text: 'A triangle’s six exterior angles can all be different sizes.', tag: 'All six different' },
    { id: 'c4', text: 'An exterior angle can equal one of the triangle’s angles.', tag: 'Equals triangle angle' },
  ];
  const TF_BINS = [{ id: 't', text: 'True' }, { id: 'f', text: 'False' }];
  const TF_KEY = { c1: 't', c2: 'f', c3: 'f', c4: 't' };
  beat('true-false', {
    learn: 'Use the three triangles to decide. Drag each card below onto True or False.',
    teach: 'Drag each card onto True or False.',
    ask: 'True or false: all six exterior angles can be obtuse; one can be smaller than a remote interior angle; all six can differ; one can equal an angle of the triangle.',
    answer: 'True; false; false; true.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.sorter = W.sorter(ctx.scene, TF_CARDS.map((c) => Object.assign({}, c)), TF_BINS, { size: ctx.narrow ? 14 : 16, counter: true }));
    await ctx.play(cam(ctx, kindsLayout(ctx, { bottom: w.inset().bottom + 8 }).spec, { runTime: 0.8 }));
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, TF_KEY) });
    ctx.say('Next, the reason behind each card, using the triangles above.', 'Each card in its bin.');
    await ctx.play(w.reveal(TF_KEY));
  });

  // ================================================================== 35. tf-why: cards 1 and 2
  beat('tf-why', {
    learn: 'All six obtuse: true for the acute triangle, since each is 180° minus an acute angle. Smaller than a remote angle: false, by the theorem.',
    teach: 'Six obtuse: true. Smaller: false.',
    ask: 'Why can all six exterior angles be obtuse, but none be smaller than a remote interior angle?',
    answer: 'An acute angle’s supplement is obtuse, so an acute triangle has six obtuse exterior angles. The Exterior Angle Theorem says an exterior angle is always the greater.',
  }, async (ctx) => {
    ctx.say();
    const acute = S.kinds.kinds[0];
    await ctx.play(LaggedStart(acute.arcs.map((a) => a.flash()), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup(S.kinds.kinds.flatMap((k) => k.sides.map((m) => ShowPassingFlash(m, { color: K.text, strokeWidth: 4, runTime: 0.9 })))));
  });

  // ================================================================== 36. tf-why-2: cards 3 and 4
  beat('tf-why-2', {
    learn: 'All six different: false; the two at a corner are vertical angles, so equal. Equal to a triangle’s angle: true at a right angle, 90° and 90°.',
    teach: 'All different: false. Equal: true.',
    ask: 'Why can’t all six exterior angles differ? When does an exterior angle equal an angle of the triangle?',
    answer: 'The two exterior angles at a vertex are vertical angles, so equal: three sizes at most. At a right angle, the exterior angle is also 90°.',
  }, async (ctx) => {
    ctx.say();
    const [acute, right] = S.kinds.kinds;
    for (const pair of acute.pairs) await ctx.play(AnimGroup(pair.map((a) => a.flash())));
    await ctx.play(AnimGroup([right.inner.flash(), ...right.pairs[0].map((a) => a.flash())]));
  });

  // ================================================================== triangle JUD
  const JU = X.JUD;
  const judSpec = (ctx, ins) => ({ x0: -5.0, x1: 6.4, y0: -0.6, y1: 4.7, topPx: 20, botPx: 26, ins, maxS: 80 });
  const JUD_LINES = () => [[
    { tex: `(${pk('3x-4')}) + (${pr('x+40')}) = 180`, key: 'e1' },
    { tex: '4x + 36 = 180', key: 'e2' },
    { tex: bl('x = 36'), key: 'e3' },
  ], [{ tex: `${gd(mA('U'))} < ${pk('104^{\\circ}')}`, key: 'u' }]];
  // a line of the worked equation as it reads before a substitution, in the size of the line it becomes and starting at its
  // left edge, so the symbols both lines share stay put
  const lineBefore = (to, tex) => new Label(tex, { space: 'hud', at: [to.at[0] - to.rowW / 2, to.at[1]], align: 'left', size: to.size, color: K.text, z: 30 });

  // ================================================================== 37. jud
  beat('jud', {
    learn: 'Triangle JUD, with UD extended to E. The exterior angle $\\angle JDE$ measures $(3x - 4)^\\circ$; $\\angle JDU$, beside it, measures $(x + 40)^\\circ$.',
    teach: '$\\measuredangle JDE = (3x-4)^\\circ$, $\\measuredangle JDU = (x+40)^\\circ$.',
    ask: 'Which angle is exterior, and which interior angle forms a linear pair with it?',
    answer: '∠JDE is exterior; ∠JDU forms the linear pair with it.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const plan = (S.judPlan = rowsPlan(ctx, JUD_LINES()));
    S.judIns = { top: plan.height };
    camNow(ctx, judSpec(ctx, S.judIns));
    const st = (S.judSt = { t: X.DJ });
    const Jf = () => X.judAt(st.t).J;
    const n = ctx.narrow;
    const t = (S.jt = CH5.tri(ctx.scene, [{ id: 'J', p: Jf }, { id: 'U', p: JU.U }, { id: 'D', p: JU.D }], { size: n ? 16 : 19, nameGap: 12 }));
    S.jj = {};
    S.jj.DE = t.extend('D', 'U', 3.5, { name: 'E', dash: null, nameDeg: -90 });
    const lsz = n ? 13 : 16, rr = n ? 20 : 34, lg = n ? 3 : 6;
    S.jj.jde = t.markAt('D', 'E', 'J', { color: K.pink, rpx: rr, fill: 0.14, label: '(3x-4)^{\\circ}', size: lsz, labelGap: lg });
    S.jj.jdu = t.markAt('D', 'J', 'U', { color: K.peri, rpx: rr, fill: 0.14, label: n ? '' : '(x+40)^{\\circ}', size: lsz, labelGap: lg });
    // a phone has no room for (x + 40)° on the arc's bisector, next to side DJ: it sits inside the triangle, above the arc and
    // off the baseline, so it stays clear of the "?" that later marks ∠U. Teaching mode enlarges text but not the figure, so
    // its gap is in plain px (not times uiScale), or the label would reach side UJ.
    const JHD = 150, JGAP = 56;
    S.jj.jduLab = n ? new Label('(x+40)^{\\circ}', { at: JU.D, dx: Math.cos(JHD * Math.PI / 180) * JGAP, dy: -Math.sin(JHD * Math.PI / 180) * JGAP, size: lsz, color: K.peri, z: 26 }) : null;
    await ctx.play(t.show());
    await ctx.play(S.jj.DE.show());
    await ctx.play(S.jj.jde.show());
    await ctx.play(S.jj.jdu.show());
    if (S.jj.jduLab) await ctx.play(Write(S.jj.jduLab, { runTime: 0.6 }));
  });

  // ================================================================== 38. jud-x
  const JX_ITEMS = [{ id: 'x22', text: 'x = 22', tex: true }, { id: 'x34', text: 'x = 34', tex: true }, { id: 'x36', text: 'x = 36', tex: true }];
  beat('jud-x', {
    learn: 'Find x. Tap $x = 22$, $x = 34$ or $x = 36$ below.',
    teach: 'Tap $x = 22$, $x = 34$ or $x = 36$ below.',
    ask: 'Find x, ∡JDE and ∡JDU.',
    answer: 'The two angles are a linear pair, so (3x − 4) + (x + 40) = 180: 4x + 36 = 180, x = 36. Then ∡JDE = 104° and ∡JDU = 76°.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, JX_ITEMS));
    await ctx.play(cam(ctx, judSpec(ctx, merge(S.judIns, { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x36' });
    const SAY = {
      x36: 'Yes. A linear pair adds to 180°: $4x + 36 = 180$, so $x = 36$. Then $\\measuredangle JDE = 104^\\circ$ and $\\measuredangle JDU = 76^\\circ$.',
      x22: '$x = 22$ makes the two angles equal. But they’re a linear pair, so they add to 180°: ${4x + 36 = 180}$, and ${x = 36}$.',
      x34: 'Check the numbers: $-4 + 40 = 36$, so $4x + 36 = 180$ and $x = 36$. Then $\\measuredangle JDE = 104^\\circ$, $\\measuredangle JDU = 76^\\circ$.',
    };
    ctx.say(SAY[g], '$x = 36$: $\\measuredangle JDE = 104^\\circ$, $\\measuredangle JDU = 76^\\circ$.');
    await ctx.play(w.reveal('x36'));
    const rows = (S.judRows = rowsMake(ctx, S.judPlan));
    // a linear pair adds to 180; then each angle's expression flies up from its arc into the place of the angle
    const e1 = rows.by('e1')[0], pair = lineBefore(e1, `${pk(mA('JDE'))} + ${pr(mA('JDU'))} = 180`);
    await ctx.play(Write(pair, { runTime: 0.9 }));
    await ctx.play(TransformMatchingTex(pair, e1, { runTime: 1.4, extra: [S.jj.jduLab || S.jj.jdu.parts.label, S.jj.jde.parts.label], key: [['+', '+']] }));
    await ctx.play(writeRows(rows.filter((m) => m.key === 'e2' || m.key === 'e3'), 0.7));
    S.jj.jde.set({ label: '104^{\\circ}' });
    if (S.jj.jduLab) S.jj.jduLab.setContent('76^{\\circ}'); else S.jj.jdu.set({ label: '76^{\\circ}' });
    await ctx.play(AnimGroup([S.jj.jde.flash(), S.jj.jdu.flash(), ...(S.jj.jduLab ? [Indicate(S.jj.jduLab, { scale: 1.25 })] : [])]));
  });

  // ================================================================== 39. your-turn
  const YT_ITEMS = [
    { id: 'less', text: '\\measuredangle U < 104^{\\circ}', tex: true },
    { id: 'eq76', text: '\\measuredangle U = 76^{\\circ}', tex: true },
    { id: 'more', text: '\\measuredangle U > 104^{\\circ}', tex: true },
  ];
  beat('your-turn', {
    learn: 'Your turn: what can you say about $\\angle U$? Tap $\\measuredangle U < 104^\\circ$, $\\measuredangle U = 76^\\circ$ or $\\measuredangle U > 104^\\circ$ below.',
    teach: 'Tap the true statement about $\\angle U$.',
    ask: 'What can you conclude about ∡U?',
    answer: '∡U < 104°, by the Exterior Angle Theorem; its exact size is not determined.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    const w = (S.opts = options(ctx, YT_ITEMS, { markWrong: true }));
    S.jj.u = S.jt.mark('U', { color: K.gold, rpx: ctx.narrow ? 28 : 40, fill: 0.16, label: '?', size: ctx.narrow ? 15 : 17, labelGap: 6 });
    await ctx.play(S.jj.u.show());
    await ctx.play(S.jj.u.flash());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'less' });
    const SAY = {
      less: 'Right. For $\\angle JDE$ the angle $\\angle U$ is a remote interior angle, so the theorem gives $\\measuredangle U < 104^\\circ$ and no more.',
      eq76: '76° belongs to $\\angle JDU$, the angle right beside $\\angle JDE$ at D. $\\angle U$ is at a far corner: the theorem only says $\\measuredangle U < 104^\\circ$.',
      more: 'The other way around: the exterior angle is the greater one. $\\angle U$ is remote from $\\angle JDE$, so $\\measuredangle U < 104^\\circ$.',
    };
    ctx.say(SAY[g], '$\\measuredangle U < 104^\\circ$.');
    await ctx.play(w.reveal('less'));
    S.jj.u.set({ label: '' });
    // the theorem gives ∡U < ∡JDE; the 104° flies up from the arc into the place of ∡JDE
    const u = S.judRows.by('u')[0], thm = lineBefore(u, `${gd(mA('U'))} < ${pk(mA('JDE'))}`);
    await ctx.play(Write(thm, { runTime: 0.8 }));
    await ctx.play(TransformMatchingTex(thm, u, { runTime: 1.3, extra: [S.jj.jde.parts.label], key: [['\\measuredangle JDE', null], [null, '104^{\\circ}']] }));
  });

  // ================================================================== 40. your-turn-why
  beat('your-turn-why', {
    learn: 'Why only a limit? Watch J slide along its line: $\\measuredangle JDE$ stays $104^\\circ$, but $\\measuredangle U$ takes many sizes, every one under $104^\\circ$.',
    teach: '$\\measuredangle U$ changes, but stays under $104^\\circ$.',
    ask: 'Why can’t we find ∡U exactly from this figure?',
    answer: 'Moving J along line DJ keeps ∡JDE = 104° but changes ∡U; the theorem only says ∡U < 104°, a bound, not a size.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const st = S.judSt;
    await fadeAway(ctx, S.judRows.filter((m) => m.key !== 'u'), 0.5);
    // live readouts in place of the worked equation
    S.jj.u.set({ label: '' });
    S.jj.jde.set({ label: '' }); S.jj.jdu.set({ label: '' });
    if (S.jj.jduLab) S.jj.jduLab.setContent('');
    S.jRead = readouts(ctx, [{ name: 'U', color: K.gold, val: () => X.judAt(st.t).U }, { name: 'JDE', color: K.pink, val: () => X.judAt(st.t).JDE }]);
    // "∡U < 104°" moves up to sit just under the readouts (on a phone the worked equation took three rows above it)
    const uRow = S.judRows.by('u'), uY = ctx.insets.top + 4 + 1.5 * lineH(ctx);
    const rise = uRow.map((m) => { let y0 = m.at[1]; return new Anim({ runTime: 0.6 }, { begin: () => { y0 = m.at[1]; }, update: (a) => { m.at[1] = lerp(y0, uY, a); }, finish: () => { m.at[1] = uY; } }); });
    await ctx.play(AnimGroup([LaggedStart(S.jRead.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.4 }), ...rise]));
    const slide = (to, runTime) => { let from = st.t; return new Anim({ runTime }, { begin: () => { from = st.t; }, update: (a) => { st.t = lerp(from, to, a); }, finish: () => { st.t = to; } }); };
    const ins = S.judIns;
    await ctx.play(slide(X.SLIDE[0], 2));
    await ctx.wait(0.3);
    const far = X.judAt(X.SLIDE[1]).J;
    const big = { x0: Math.min(-5.0, far[0] - 1), x1: 6.4, y0: -0.6, y1: far[1] + 0.6, topPx: 20, botPx: 26, ins, maxS: 80 };
    await ctx.play(AnimGroup([slide(X.SLIDE[1], 3.2), cam(ctx, big, { runTime: 3.2 })]));
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([slide(X.DJ, 2.4), cam(ctx, judSpec(ctx, ins), { runTime: 2.4 })]));
  });

  // ================================================================== 41. resolve: the held guess
  const RESOLVE = {
    yes: 'You said $\\angle 2$ stays bigger, and it must: $\\angle 2$ is an exterior angle of $\\triangle ABC$, $\\angle 1$ a remote interior one. The theorem settles it.',
    catch: '$\\angle 1$ never catches up: $\\angle 2$ is an exterior angle of $\\triangle ABC$ and $\\angle 1$ a remote interior one: the theorem keeps $\\angle 2$ larger.',
    equal: 'They never become equal: $\\angle 2$ is an exterior angle of $\\triangle ABC$ and $\\angle 1$ a remote interior one: the theorem keeps $\\angle 2$ larger.',
  };
  beat('resolve', {
    learn: RESOLVE.yes,
    teach: 'Back to the watchers: $\\measuredangle 2 > \\measuredangle 1$, always.',
    ask: 'Does ∡2 > ∡1 stay true until the object is out of sight? Why?',
    answer: 'Yes. Wherever the object is, ∠2 is an exterior angle of triangle ABC and ∠1 a remote interior angle, so the theorem gives ∡2 > ∡1.',
  }, async (ctx) => {
    await wipe(ctx);
    const pick = S.always || 'yes';
    ctx.say(RESOLVE[pick] || RESOLVE.yes, 'Back to the watchers: $\\measuredangle 2 > \\measuredangle 1$, always.');
    const sky = await skyAgain(ctx, 1);
    sky.wash = new PathMob([SK.A, SK.B, sky.Cf()], { closed: true, stroke: 'none', width: 0, z: 2, style: { fill: K.text, fillOpacity: 0.07 } });
    sky.wash.addUpdater((m) => { m.pts = [SK.A, SK.B, sky.Cf()]; });
    await ctx.play(FadeIn(sky.wash, { runTime: 0.6 }));
    const w = (S.opts = options(ctx, ALWAYS_ITEMS));
    await ctx.play(cam(ctx, skySpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    w.setDraft(pick);
    w.lock();
    await ctx.play(w.show());
    await ctx.play(w.reveal('yes'));
    await ctx.play(AnimGroup([sky.a2.flash(), sky.a1.flash()]));
    // the object flies on and out of sight; the measures keep ∡2 ahead
    await ctx.play(glide(sky.st, -24, 5));
  });

  // ================================================================== 42. takeaway
  const KEEP = [
    DEF,
    'A triangle has six exterior angles: two at each corner, equal because they are vertical angles.',
    'For an exterior angle, the triangle’s angles at the other two corners are its remote interior angles.',
    THM,
    'It says “greater,” not how much greater: it sets a limit (a bound), not a measure.',
  ];
  beat('takeaway', {
    learn: 'Keep this: an exterior angle always beats its triangle’s two far angles. It sets a limit (a bound), not an exact size.',
    teach: 'What to keep from this lesson.',
    ask: 'State what this lesson proved, and what the theorem does not tell you.',
    answer: 'Each exterior angle of a triangle is larger than both of its remote interior angles. It does not give the remote angles’ exact sizes, only a bound.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 720 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * ui;
    const availH = ctx.size.h - i.top - i.bottom - 16 * ui;
    let size = n ? 15 : 18, hs, gap, total;
    for (;;) {
      hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25);
      gap = (n ? 10 : 12) * ui;
      total = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
      if (total <= availH || size <= 12) break;
      size -= 0.5;
    }
    let y = Math.max(i.top + 8 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = KEEP.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 1, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: width - numW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.4 }), Write(r[1], { runTime: 0.9 })])), { lagRatio: 0.55 }));
  });

  // ================================================================== 43. teaser
  beat('teaser', {
    learn: 'Next: a portrait that looks stretched until seen from near its edge. And where is a triangle’s biggest angle?',
    teach: 'Next: a triangle’s sides and angles.',
    ask: 'How might the place you view a picture from change the angles you see?',
    answer: 'Open; the next lesson shows that in a triangle the longer side is opposite the larger angle.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const SX = 4.2;
    camNow(ctx, { x0: -3.3, x1: 3.3, y0: -1.5, y1: 1.5, topPx: 10, botPx: 10, maxS: 120 });
    const st = { t: 0 };
    const parts = FIG.portraitParts().map((pa) => {
      const m = new PathMob(pa.pts.map((p) => FIG.portraitView(p, 0, SX)), { closed: !!pa.closed, stroke: pa.frame ? K.muted : K.text, width: pa.frame ? 2.5 : 2, z: 10, join: 'round' });
      m.addUpdater(() => { m.pts = pa.pts.map((p) => FIG.portraitView(p, st.t, SX)); });
      return m;
    });
    // a wider stage shows the portrait stretched to its full width; a phone shows it a little smaller
    const k = ctx.narrow ? 0.62 : 1;
    if (k !== 1) camNow(ctx, { x0: -3.3 / k, x1: 3.3 / k, y0: -1.5, y1: 1.5, topPx: 10, botPx: 10, maxS: 120 });
    await ctx.play(LaggedStart(parts.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.15 }));
    await ctx.wait(0.6);
    // as the view moves to near the edge, the camera closes in on the squeezed portrait
    await ctx.play(AnimGroup([
      new Anim({ runTime: 3 }, { update: (a) => { st.t = a; }, finish: () => { st.t = 1; } }),
      cam(ctx, { x0: -1.5, x1: 1.5, y0: -1.45, y1: 1.45, topPx: 10, botPx: 10, maxS: 150 }, { runTime: 3 }),
    ]));
  });

  root.LESSON = { title: 'The Exterior Angle Theorem', beats, tint: TINT };
})(window);
