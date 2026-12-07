// "The Triangle Inequality Theorem": the opening quote, then the beats, written for someone meeting the topic for the first
// time: every jump, side and arc is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (frogs) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the first jump (4 ft) and side AB; pink the second jump (6 ft), side BC and BD = BC;
// periwinkle ∡ACD; teal the distance d and side AC; lavender ∡1 = ∡2. The learner's guess yellow, the truth blue;
// green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, TR = root.TRIP, PF = TR.PROOF;
  const { tc, lerp } = FIG;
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
  const midY = (ctx) => (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  // a dot swells and settles (Indicate scales labels, not dots)
  const pulse = (dot, k = 2, runTime = 0.8) => { let r0 = dot.r; return new Anim({ runTime }, { begin: () => { r0 = dot.r; }, update: (a) => { dot.r = r0 * (1 + (k - 1) * Math.sin(Math.PI * a)); }, finish: () => { dot.r = r0; } }); };

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }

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
  const lineH = (ctx) => Math.round((ctx.narrow ? 30 : 36) * ctx.uiScale);
  // a KaTeX line at the top of the stage, in row k, shrunk to fit the stage's width
  function topLine(ctx, k, tex, o = {}) {
    const ui = ctx.uiScale;
    let s = o.size || (ctx.narrow ? 17 : 21);
    const wd = W.measure(tex, { tex: true, size: s * ui }).w, max = o.width || stageW(ctx);
    if (wd > max) s = s * max / wd;
    return new Label(tex, { space: 'hud', at: o.at || [centerX(ctx), ctx.insets.top + 6 + (k + 0.5) * lineH(ctx)], size: s, color: o.color || K.text, z: 30 });
  }
  const topIns = (ctx, rows) => ({ top: rows * lineH(ctx) + 10 });

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const gd = (s) => tc(K.gold, s), pk = (s) => tc(K.pink, s), pr = (s) => tc(K.peri, s), tl = (s) => tc(K.teal, s), lv = (s) => tc(K.lav, s), bl = (s) => tc(K.truth, s), gr = (s) => tc(K.muted, s);
  const nm = (s) => `\\mathrm{${s}}`;
  const ft = (v) => `${v}\\text{ ft}`;

  // ---- flashes
  const pathFlash = (pts, color = K.text, closed = false) => ShowPassingFlash(new PathMob(closed ? [...pts, pts[0]] : pts, { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime: 1.1, width: 0.4 });
  const triFlash = (pts, color = K.text) => pathFlash(pts, color, true);

  // ---- a statement in a gray frame, centered at st.cy (hud px)
  function stmtBox(ctx, text, cy, o = {}) {
    const ui = ctx.uiScale, pad = (ctx.narrow ? 10 : 14) * ui;
    const size = o.size || (ctx.narrow ? 16 : 20), width = Math.min(stageW(ctx) - 2 * pad, (o.maxW || 640) * ui);
    const h = W.measure(text, { size: size * ui, width }).h;
    const st = { cy };
    const txt = T(text, () => [centerX(ctx), st.cy], { size, width, color: o.color || K.text });
    const frame = new PathMob([[0, 0], [0, 0]], { space: 'hud', closed: true, stroke: o.frameColor || K.muted, width: 1.5, z: 29, join: 'miter' });
    frame.addUpdater((m) => {
      const x0 = centerX(ctx) - width / 2 - pad, x1 = centerX(ctx) + width / 2 + pad, y0 = st.cy - h / 2 - pad, y1 = st.cy + h / 2 + pad;
      m.pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    });
    const B = { txt, frame, st, h: h + 2 * pad, w: width + 2 * pad, mobs: [txt, frame] };
    B.show = () => AnimGroup([Create(frame, { runTime: 0.8 }), Write(txt, { runTime: 1.8 })]);
    return B;
  }

  // a name beside a moving point: `deg` (a number or a function) is the world heading it sits along, `gap` px away
  function nameBy(ctx, tex, P, deg, o = {}) {
    const ui = ctx.uiScale, size = o.size || (ctx.narrow ? 16 : 19);
    const m = new Label(tex, { at: P, size, color: o.color || K.text, z: 20 });
    const half = W.measure(tex, { tex: true, size: size * ui });
    m.addUpdater(() => {
      const h = (typeof deg === 'function' ? deg() : deg) * Math.PI / 180, ux = Math.cos(h), uy = Math.sin(h);
      const gap = typeof o.gap === 'function' ? o.gap() : (o.gap ?? 10);
      const off = gap * ui + Math.abs(ux) * half.w / 2 + Math.abs(uy) * half.h / 2;
      m.dx = ux * off; m.dy = -uy * off;
    });
    return m;
  }

  // ================================================================== the contest, from the side
  const sideSpec = (ctx) => { const b = FIG.side(ctx).box; return { x0: b[0], x1: b[2], y0: b[1], y1: b[3], topPx: 8, botPx: 8, maxS: 80 }; };

  // ================================================================== 2. frogs: the hook
  beat('frogs', {
    learn: 'In Angels Camp, California, a frog-jumping contest is held every spring. Hundreds of frogs enter, and the longest jump wins.',
    teach: 'A frog-jumping contest.',
    ask: 'What is the contest about?',
    answer: 'Which frog jumps the farthest from the start mark.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, sideSpec(ctx));
    const stage = FIG.stage(ctx), tape = FIG.tape(ctx);
    await ctx.play(FIG.drawStage(stage));
    await ctx.play(FIG.drawTape(tape));
    const st = { x: 0, y: 0, rot: 0, pose: 0, k: ctx.narrow ? 1.3 : 1 }; // a bigger frog on a phone
    const frog = FIG.sideFrog(ctx, st);
    await ctx.play(LaggedStart(frog.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.15 }));
    const from = [0, 0], to = [4, 0], h = 2.2;
    const path = FIG.leapPath(from, to, h);
    await ctx.wait(0.3);
    const leap = new Anim({ runTime: 1.6 }, {
      update: (a) => {
        const p = FIG.leapAt(from, to, h, a), q = FIG.leapAt(from, to, h, Math.min(1, a + 0.01)), r = FIG.leapAt(from, to, h, Math.max(0, a - 0.01));
        st.x = p[0]; st.y = p[1]; st.rot = Math.atan2(q[1] - r[1], q[0] - r[0]) * 180 / Math.PI * 0.6; st.pose = Math.sin(Math.PI * Math.min(1, a * 1.15));
      },
      finish: () => { st.x = to[0]; st.y = 0; st.rot = 0; st.pose = 0; },
    });
    await ctx.play(AnimGroup([Create(path, { runTime: 1.6 }), leap]));
  });

  // ================================================================== the top view: S, J, F, the jumps and d
  // the readout and the statement under discussion share the top row on a wide stage; a phone stacks them
  const topRows = (ctx) => (ctx.narrow ? 2 : 1);
  const topAt = (ctx, k) => {
    const y = ctx.insets.top + 6 + ((ctx.narrow ? k : 0) + 0.5) * lineH(ctx);
    return ctx.narrow ? [centerX(ctx), y] : [centerX(ctx) + (k ? 120 : -150) * ctx.uiScale, y];
  };
  // a phone frames the jumps alone (x up to 10) until the tape comes in, so the triangle and the frog fill the width
  const TOP_NARROW = [-1.2, TR.TOP[1], 10.2, TR.TOP[3]];
  const topSpec = (ctx, ins) => {
    const b = ctx.narrow && !(S.top && S.top.wide) ? TOP_NARROW : TR.TOP;
    return { x0: b[0], x1: b[2], y0: b[1], y1: b[3], topPx: 22, botPx: 30, ins: merge(topIns(ctx, topRows(ctx)), ins), maxS: 80 };
  };
  function buildTop(ctx, deg) {
    const n = ctx.narrow, ui = ctx.uiScale;
    const fan = AN.fan(ctx.scene, { at: TR.J, rays: [{ id: 'j2', deg, len: TR.JUMP2, arrow: false }] });
    const Ff = () => fan.ray('j2').tip();
    const dNow = () => TR.dist(TR.S, Ff());
    // wide: the camera takes in the tape; onF: 1 while the frog sits on F (F's name then moves out to its side, clear of it)
    const tp = { fan, Ff, dNow, read: 'live', wide: false, onF: 0 };
    tp.frogSt = { p: TR.S.slice(), deg: 0, k: n ? 1 : 0.75 };
    const lz = n ? 15 : 17;
    // 4 ft sits under SJ, clear of the dashed d, until the tape's numbers take that space (see showTape)
    tp.SJ = CH5.seg(ctx.scene, TR.S, TR.J, { color: K.gold, width: 3, label: ft(4), labelColor: K.gold, side: -1, labelAt: 0.5, size: lz, z: 11 });
    tp.JF = CH5.seg(ctx.scene, TR.J, Ff, { color: K.pink, width: 3, label: ft(6), labelColor: K.pink, side: 'auto', away: () => TR.S, size: lz, z: 11 });
    tp.SF = CH5.seg(ctx.scene, TR.S, Ff, { color: K.teal, width: 2.5, dash: '8 6', label: 'd', labelColor: K.teal, side: 1, size: lz + 1, z: 9 });
    const dot = (P) => { const m = new Dot(typeof P === 'function' ? P() : P, { r: 4.5, style: { fill: K.text, stroke: 'none' }, z: 14 }); if (typeof P === 'function') m.addUpdater(() => { m.p = P(); }); return m; };
    tp.dots = { S: dot(TR.S), J: dot(TR.J), F: dot(Ff) };
    tp.names = {
      S: nameBy(ctx, nm('S'), TR.S, 135),
      J: nameBy(ctx, nm('J'), TR.J, -90),
      F: nameBy(ctx, nm('F'), Ff, () => fan.ray('j2').deg() + lerp(40, 90, tp.onF), { gap: () => lerp(20, (0.9 * tp.frogSt.k * ctx.scene.cam.s + 4) / ui, tp.onF) }),
    };
    // the readout: d live in teal, or "d = ?" in gray while a guess is open
    tp.readout = topLine(ctx, 0, 'd = 88.8\\text{ ft}', { color: K.teal, at: topAt(ctx, 0) });
    tp.readout.addUpdater(() => {
      if (tp.read === 'ask') { tp.readout.setContent('d = \\text{?}'); tp.readout.color = K.muted; }
      else { tp.readout.setContent(`d = ${ft(TR.fmt(dNow()))}`); tp.readout.color = K.teal; }
    });
    // the frog itself, seen from above (its state comes first: F's name reads its size)
    tp.frog = FIG.topFrog(ctx, tp.frogSt);
    // the tape along the line of the first jump: ticks every foot, numbers at the distances the lesson talks about
    tp.tape = Line([-2.6, 0], [12.6, 0], { stroke: K.text, width: 1.5, z: 7 });
    tp.ticks = [];
    for (let x = -2; x <= 12; x += 1) {
      const t = new PathMob([[x, 0], [x, 0]], { stroke: K.muted, width: 1.2, z: 7, cap: 'butt' });
      t.addUpdater((m, sc) => { const k = (x % 2 === 0 ? 8 : 5) * ui / sc.cam.s; m.pts = [[x, 0], [x, -k]]; });
      tp.ticks.push(t);
    }
    tp.nums = [2, 8, 10, 12].map((x) => new Label(`${x}`, { at: [x, 0], dy: 20 * ui, size: n ? 12 : 14, color: K.muted, z: 8 }));
    tp.twelve = new Dot([12, 0], { r: 9, style: { fill: 'none', stroke: K.muted, width: 1.5, dash: '3 3' }, z: 8 });
    // the possible distances, 2 ft to 10 ft, as a teal band on the tape
    tp.band = new PathMob([[TR.MIN, 0], [TR.MAX, 0]], { stroke: K.teal, width: 12, z: 6, cap: 'butt', style: { opacity: 0.35 } });
    tp.stmt = null;
    return tp;
  }
  const tapeMobs = (tp) => [tp.tape, ...tp.ticks];
  const showTape = (tp) => AnimGroup([new Anim({ runTime: 0.01 }, { begin: () => tp.SJ.set({ side: 1, labelAt: 0.82 }) }), Create(tp.tape, { runTime: 0.9 }), LaggedStart(tp.ticks.map((m) => Create(m, { runTime: 0.2 })), { lagRatio: 0.12 }), LaggedStart(tp.nums.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }), FadeIn(tp.twelve, { runTime: 0.6 })]);
  const turnTo = (deg, runTime = 1.8) => S.top.fan.turn('j2', deg, { runTime });
  // the whole top view at once, for the beats that come back to it
  async function topAgain(ctx, deg) {
    const tp = (S.top = buildTop(ctx, deg));
    tp.wide = true; tp.onF = 1;
    camNow(ctx, topSpec(ctx));
    Object.assign(tp.frogSt, { p: TR.F(deg), deg });
    await ctx.play(AnimGroup([showTape(tp), tp.SJ.show(), tp.JF.show(), tp.SF.show(), ...Object.values(tp.dots).map((m) => FadeIn(m, { runTime: 0.5 })), ...Object.values(tp.names).map((m) => Write(m, { runTime: 0.6 })), Write(tp.readout, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(tp.frog.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.1 }));
    return tp;
  }
  // a statement in the second row at the top of the top view
  async function topStmt(ctx, tex, o = {}) {
    const tp = S.top;
    if (tp.stmt) { await fadeAway(ctx, [tp.stmt], 0.4); }
    tp.stmt = topLine(ctx, 1, tex, Object.assign({ at: topAt(ctx, 1), width: ctx.narrow ? stageW(ctx) : 300 * ctx.uiScale }, o));
    await ctx.play(Write(tp.stmt, { runTime: 0.9 }));
  }
  // the frog hops from its spot to p, turning to face the way it goes
  function hop(st, p, runTime = 1.1) {
    let from = st.p.slice();
    const deg = Math.atan2(p[1] - st.p[1], p[0] - st.p[0]) * 180 / Math.PI;
    return new Anim({ runTime }, {
      begin: () => { from = st.p.slice(); st.deg = deg; },
      update: (a) => { st.deg = deg; st.p = [lerp(from[0], p[0], a), lerp(from[1], p[1], a)]; },
      finish: () => { st.deg = deg; st.p = p.slice(); },
    });
  }

  // ================================================================== 3. two-jumps
  beat('two-jumps', {
    learn: 'Now from above: the frog starts at S, jumps 4 ft to J, turns, then jumps 6 ft to F. Its distance from S is called d: here, 9.4 ft.',
    teach: 'Jumps of 4 ft and 6 ft; d is the distance SF.',
    ask: 'What is d?',
    answer: 'The straight-line distance from the start S to where the frog lands, F: 9.4 ft here.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const tp = (S.top = buildTop(ctx, TR.FIRST));
    camNow(ctx, topSpec(ctx));
    await ctx.play(AnimGroup([FadeIn(tp.dots.S, { runTime: 0.4 }), Write(tp.names.S, { runTime: 0.5 })]));
    await ctx.play(LaggedStart(tp.frog.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.1 }));
    await ctx.play(AnimGroup([hop(tp.frogSt, TR.J), tp.SJ.show({ runTime: 1.1 })]));
    await ctx.play(AnimGroup([FadeIn(tp.dots.J, { runTime: 0.4 }), Write(tp.names.J, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([hop(tp.frogSt, TR.F(TR.FIRST), 1.3), tp.JF.show({ runTime: 1.3 })]));
    tp.onF = 1;
    await ctx.play(AnimGroup([FadeIn(tp.dots.F, { runTime: 0.4 }), Write(tp.names.F, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([tp.SF.show({ runTime: 1 }), Write(tp.readout, { runTime: 0.8 })]));
  });

  // ================================================================== 4. eight
  const YES_NO = [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }];
  beat('eight', {
    learn: 'Same lengths, 4 ft then 6 ft, but the frog may turn any amount. Could it land exactly 8 ft from S? Tap Yes or No below.',
    teach: 'Tap Yes or No below.',
    ask: 'Can jumps of 4 ft and 6 ft, turning any amount, end exactly 8 ft from the start?',
    answer: 'Yes: turn the second jump farther (about 76° from straight on) and the frog lands exactly 8 ft from S.',
  }, async (ctx) => {
    ctx.say();
    const tp = S.top;
    // the frog goes; F's name slides back in beside F
    await ctx.play(AnimGroup([FadeOut(live(tp.frog), { runTime: 0.5 }), new Anim({ runTime: 0.5 }, { update: (a) => { tp.onF = 1 - a; }, finish: () => { tp.onF = 0; } })]));
    tp.read = 'ask';
    const w = (S.opts = options(ctx, YES_NO));
    await ctx.play(cam(ctx, topSpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    const SAY = {
      yes: 'Yes. Turn the second jump farther to the left and the frog lands closer to S. At this turn it lands exactly 8 ft away.',
      no: 'It can. Turn the second jump farther to the left and the frog lands closer to S. At this turn it lands exactly 8 ft away.',
    };
    ctx.say(SAY[g], 'Yes: 8 ft away.');
    await ctx.play(w.reveal('yes'));
    tp.read = 'live';
    await ctx.play(turnTo(TR.EIGHT, 2));
    await ctx.play(AnimGroup([tp.SF.flash(), Indicate(tp.readout, { scale: 1.2 })]));
  });

  // ================================================================== 5. twelve
  beat('twelve', {
    learn: 'Could it land 12 ft from S, with jumps of 4 ft and 6 ft, turning any way? Tap Yes or No below.',
    teach: 'Tap Yes or No below.',
    ask: 'Can the frog land 12 ft away?',
    answer: 'No; at most 10 ft, by jumping straight on. Any turn lands it closer.',
  }, async (ctx) => {
    ctx.say();
    const tp = S.top;
    await ctx.play(S.opts.hide());
    const w = (S.opts = options(ctx, YES_NO));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    const SAY = {
      no: 'No. Even jumping straight on, it gets only 4 + 6 = 10 ft away. Any turn lands it closer than that.',
      yes: 'No: straight on is the farthest it can go, and that’s 4 + 6 = 10 ft. Any turn lands it closer than 10 ft.',
    };
    ctx.say(SAY[g], 'No: 10 ft at most.');
    await ctx.play(w.reveal('no'));
    // on a phone the camera widens as the jump goes straight on, making room for the tape
    tp.wide = true;
    await ctx.play(AnimGroup([turnTo(0, 1.8), cam(ctx, topSpec(ctx, { bottom: w.inset().bottom }), { runTime: 1.8 })]));
    await ctx.play(showTape(tp));
    await ctx.play(AnimGroup([Indicate(tp.readout, { scale: 1.2 }), Indicate(tp.nums[2], { scale: 1.6 })]));
    await ctx.play(AnimGroup([pulse(tp.twelve, 1.6), Indicate(tp.nums[3], { scale: 1.6 })]));
  });

  // ================================================================== 6. swing-jump: explore
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 16 * ctx.uiScale];
  beat('swing-jump', {
    learn: 'Drag the white dot at the end of the 6 ft jump to swing it around. Try straight on, then straight back toward S. When is d smallest?',
    teach: 'Drag the white dot on the 6 ft jump.',
    ask: 'What are the largest and smallest values of d?',
    answer: '10 ft, jumping straight on, and 2 ft, jumping straight back toward S.',
  }, async (ctx) => {
    ctx.say();
    const tp = S.top;
    await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(turnTo(TR.EIGHT, 1.2));
    const count = (k) => `directions tried: ${k} of 2`;
    S.counter = T(count(0), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, topSpec(ctx, counterIns(ctx)), { runTime: 0.6 }), FadeIn(S.counter, { runTime: 0.6 })]));
    // the handle: a white dot on the tip of the second jump
    S.tip = new Dot(tp.Ff(), { r: 7, style: { fill: K.text, stroke: 'none' }, z: 15 });
    S.tip.addUpdater((m) => { m.p = tp.Ff(); });
    await ctx.play(FadeIn(S.tip, { runTime: 0.4 }));
    const w = (S.drag = tp.fan.drag('j2', { range: [0, 180], snap: 1, label: 'The end of the 6 foot jump: drag it to swing the jump around J' }));
    const seen = new Set();
    let told = false;
    w.on((v) => {
      // pointing straight back, the 6 ft jump lies on top of the 4 ft one: its label goes above, clear of d and the tape's numbers
      tp.JF.set({ side: v.deg > 170 ? -1 : 'auto' });
      if (Math.abs(v.deg) <= 1) seen.add('on');
      if (Math.abs(v.deg - 180) <= 1) seen.add('back');
      S.counter.setContent(count(seen.size));
      if (!told && seen.size >= 2) {
        told = true;
        say(ctx, 'Straight on, d = 10 ft; straight back, d = 2 ft. Every other direction lands the frog somewhere in between.', 'd goes from 2 ft to 10 ft.');
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { tp.fan.set('j2', 180); tp.JF.set({ side: -1 }); w.lock(); return; }
    await ctx.explore({ done: () => seen.size >= 2, progress: () => seen.size });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 7. range
  beat('range', {
    learn: 'So d is never more than 10 ft or less than 2 ft: the teal band marks those distances. Only straight on or straight back reaches an end.',
    teach: 'd is between 2 ft and 10 ft.',
    ask: 'Between which values does d lie?',
    answer: 'Between 2 ft and 10 ft; it reaches 10 only straight on and 2 only straight back.',
  }, async (ctx) => {
    ctx.say();
    const tp = S.top;
    await fadeAway(ctx, [S.drag && S.drag.mobs, S.tip, S.counter], 0.5);
    S.drag = S.tip = S.counter = null;
    tp.JF.set({ side: 'auto' });
    await ctx.play(AnimGroup([cam(ctx, topSpec(ctx), { runTime: 0.6 })]));
    await ctx.play(Create(tp.band, { runTime: 1.2 }));
    await ctx.play(AnimGroup([Indicate(tp.nums[0], { scale: 1.6 }), Indicate(tp.nums[2], { scale: 1.6 })]));
    await ctx.play(turnTo(TR.EIGHT, 1.8));
  });

  // ================================================================== 8. turned
  beat('turned', {
    learn: 'When the frog turns, S, J and F are the corners of a triangle. Its side SF is shorter than the other two sides together: d < 4 + 6.',
    teach: 'A turn makes a triangle: d < 4 + 6.',
    ask: 'Why is d < 10 whenever the frog turns?',
    answer: 'S, J and F make a triangle, and its side SF is shorter than the other two sides together.',
  }, async (ctx) => {
    ctx.say();
    const tp = S.top;
    await ctx.play(LaggedStart(['S', 'J', 'F'].map((k) => pulse(tp.dots[k])), { lagRatio: 0.4 }));
    await ctx.play(triFlash([TR.S, TR.J, tp.Ff()]));
    await topStmt(ctx, `${tl('d')} < ${gd('4')} + ${pk('6')}`);
  });

  // ================================================================== 9. detour
  beat('detour', {
    learn: 'Going by J is a detour: a straight path between two points is shorter than any path that bends. Even a donkey walks straight to its food.',
    teach: 'The straight path is shorter.',
    ask: 'Why is SF shorter than SJ + JF?',
    answer: 'SF is the straight path from S to F; going through J bends the path, which makes it longer.',
  }, async (ctx) => {
    ctx.say();
    const tp = S.top, F = tp.Ff(), d = TR.dist(TR.S, F), L = TR.JUMP1 + TR.JUMP2;
    const along = (s) => (s <= TR.JUMP1 ? [s, 0] : TR.along(TR.J, F, s - TR.JUMP1));
    const white = new Dot(TR.S, { r: 6, style: { fill: K.text, stroke: 'none' }, z: 18 });
    const teal = new Dot(TR.S, { r: 6, style: { fill: K.teal, stroke: 'none' }, z: 19 });
    S.racers = [white, teal];
    await ctx.play(AnimGroup([FadeIn(white, { runTime: 0.4 }), FadeIn(teal, { runTime: 0.4 })]));
    const race = new Anim({ runTime: 3, rateFunc: (t) => t }, {
      update: (a) => { const s = a * L; white.p = along(s); teal.p = TR.along(TR.S, F, Math.min(s, d)); },
      finish: () => { white.p = F.slice(); teal.p = F.slice(); },
    });
    await ctx.play(race);
    await ctx.play(AnimGroup([tp.SF.flash()]));
    await fadeAway(ctx, S.racers, 0.5);
    S.racers = null;
  });

  // ================================================================== 10. theorem
  const THM = 'Triangle Inequality Theorem: in any triangle, the lengths of any two sides add up to more than the length of the third side.';
  beat('theorem', {
    learn: 'This is the *Triangle Inequality Theorem*: in every triangle, any two sides together are longer than the third side.',
    teach: 'The Triangle Inequality Theorem.',
    ask: 'State the Triangle Inequality Theorem.',
    answer: 'In any triangle, the lengths of any two sides add up to more than the length of the third side.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.thm = stmtBox(ctx, THM, midY(ctx));
    await ctx.play(S.thm.show());
    await ctx.play(Indicate(S.thm.txt, { scale: 1.04, runTime: 0.8 }));
  });

  // ================================================================== the proof figure
  // the notes: a column beside the figure on a wide stage, a grid of two columns above it on a narrow one
  function notesFrame(ctx) {
    const ui = ctx.uiScale;
    if (ctx.narrow) {
      const lh = Math.round(28 * ui), top = ctx.insets.top + 4, colW = stageW(ctx) / 2, x0 = centerX(ctx) - stageW(ctx) / 2;
      // the goal spans the stage in the first row; the steps fill two columns under it
      const at = (k) => (k === 0 ? [centerX(ctx), top + 0.5 * lh] : [x0 + (((k - 1) % 2) + 0.5) * colW, top + (1 + Math.floor((k - 1) / 2) + 0.5) * lh]);
      return { ins: { top: 5 * lh + 8 }, at, width0: stageW(ctx) - 8, align: 'center', width: colW - 8, size: 15, lh, x0, colW, top };
    }
    const lh = Math.round(34 * ui);
    const colW = Math.round(Math.min(330 * ui, 0.36 * stageW(ctx)));
    const x = ctx.size.w - ctx.insets.right - colW;
    const top = ctx.insets.top + 10 * ui;
    return { ins: { right: colW }, at: (k) => [x, top + (k + 0.5) * lh], align: 'left', width: colW - 12 * ui, size: 18, lh, top };
  }
  function note(ctx, k, tex, o = {}) {
    const f = S.nf, ui = ctx.uiScale, maxW = o.width || (k === 0 && f.width0) || f.width;
    let size = o.size || f.size;
    const w = W.measure(tex, { tex: true, size: size * ui }).w;
    if (w > maxW) size = size * maxW / w;
    const at = o.at || f.at(k);
    const m = new Label(tex, { space: 'hud', at, align: o.align || f.align, size, color: o.color || K.text, z: 30 });
    S.notes[k] = m;
    return m;
  }
  const LOW = { x0: -4.7, x1: 4.7, y0: -0.2, y1: 3.2 };
  const FULL = { x0: -4.7, x1: 4.7, y0: -0.2, y1: 7.2 };
  const proofSpec = (ctx, box, ins) => Object.assign({}, box, { topPx: 26, botPx: 28, ins: merge(S.nf.ins, ins), maxS: 80 });
  const arcR = (ctx, k) => (ctx.narrow ? [22, 46] : [28, 60])[k];
  const lsz = (ctx) => (ctx.narrow ? 14 : 17);
  const SUM = `${gd(nm('AB'))} + ${pk(nm('BC'))} > ${tl(nm('AC'))}`;
  function proofTri(ctx) {
    const n = ctx.narrow;
    return CH5.tri(ctx.scene, [{ id: 'A', p: PF.A }, { id: 'B', p: PF.B }, { id: 'C', p: PF.C }], {
      size: n ? 16 : 19, nameGap: 12, sides: { AB: { color: K.gold }, BC: { color: K.pink }, CA: { color: K.teal } },
    });
  }

  // ================================================================== 11. proof-figure
  beat('proof-figure', {
    learn: 'One frog’s triangle can’t speak for every triangle, so here is a proof. In triangle ABC, we start with one pair of sides: AB + BC > AC.',
    teach: 'Prove AB + BC > AC.',
    ask: 'What do we prove first, and why prove it at all?',
    answer: 'AB + BC > AC in any triangle ABC. One example, like the frog’s, shows a pattern; only a proof shows it for every triangle.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.nf = notesFrame(ctx);
    S.notes = [];
    camNow(ctx, proofSpec(ctx, LOW));
    const t = (S.tri = proofTri(ctx));
    S.pf = {};
    await ctx.play(t.show());
    await ctx.play(AnimGroup([t.seg('A', 'B').flash(), t.seg('B', 'C').flash()]));
    await ctx.play(t.seg('C', 'A').flash());
    await ctx.play(Write(note(ctx, 0, `\\text{Prove: }${SUM}`), { runTime: 1 }));
  });

  // ================================================================== 12. swing
  beat('swing', {
    learn: 'The idea: lay BC along AB. Keep line AB going past B, then swing BC around B onto it, like a compass. It lands at D, so BD = BC.',
    teach: 'Swing BC onto AB extended: BD = BC.',
    ask: 'How is D chosen?',
    answer: 'On ray AB beyond B, with BD = BC (the Ruler Postulate places it).',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri, len = ctx.narrow ? 10 : 12;
    await ctx.play(cam(ctx, proofSpec(ctx, FULL), { runTime: 1 }));
    S.pf.ext = t.extend('B', 'A', PF.BC + 1.1);
    await ctx.play(S.pf.ext.show({ runTime: 0.9 }));
    S.pf.comp = CH5.compass(ctx.scene, PF.B, PF.BC, { from: PF.C, to: PF.D, keepArm: false });
    await ctx.play(S.pf.comp.swing({ runTime: 2.2 }));
    S.pf.D = t.point('D', PF.D, { nameDeg: 165 });
    await ctx.play(S.pf.D.show());
    S.pf.BD = t.seg('B', 'D', { color: K.pink, width: 2.5 });
    await ctx.play(S.pf.BD.show({ runTime: 0.8 }));
    S.pf.tk = [CH5.ticks(ctx.scene, PF.B, PF.C, 1, { len }), CH5.ticks(ctx.scene, PF.B, PF.D, 1, { len })];
    await ctx.play(LaggedStart(S.pf.tk.map((k) => k.show()), { lagRatio: 0.5 }));
    await ctx.play(Write(note(ctx, 1, `${pk(nm('BD'))} = ${pk(nm('BC'))}`), { runTime: 0.8 }));
  });

  // ================================================================== 13. straight-path
  beat('straight-path', {
    learn: 'B lies between A and D, so AD = AB + BD (Betweenness of Points Theorem). BD = BC, so AD = AB + BC. Now compare AD with AC.',
    teach: 'AD = AB + BC: compare AD with AC.',
    ask: 'Why does AD = AB + BC?',
    answer: 'B is between A and D, so AD = AB + BD (Betweenness of Points Theorem), and BD = BC.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    await ctx.play(AnimGroup([t.seg('A', 'B').flash(), S.pf.BD.flash()]));
    const m = note(ctx, 2, `\\mathrm{AD} = ${gd(nm('AB'))} + ${pk(nm('BD'))}`);
    await ctx.play(Write(m, { runTime: 0.8 }));
    await ctx.play(AnimGroup([Indicate(S.notes[1], { scale: 1.12 }), Indicate(m, { scale: 1.12 })]));
    await ctx.play(FadeOut(m, { runTime: 0.4 }));
    await ctx.play(Write(note(ctx, 2, `\\mathrm{AD} = ${gd(nm('AB'))} + ${pk(nm('BC'))}`), { runTime: 0.8 }));
    await ctx.play(pathFlash([PF.A, PF.D]));
    await ctx.play(t.seg('C', 'A').flash());
  });

  // ================================================================== 14. isosceles
  beat('isosceles', {
    learn: 'Join C to D. BD = BC, so triangle BCD is isosceles: angles opposite equal sides are equal, $\\measuredangle 1 = \\measuredangle 2$ (Isosceles Triangle Theorem).',
    teach: '$\\measuredangle 1 = \\measuredangle 2$: Isosceles Triangle Theorem.',
    ask: 'Why is ∡1 = ∡2?',
    answer: '△BCD is isosceles (BD = BC), so the angles opposite its equal sides are equal (Isosceles Triangle Theorem).',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    await ctx.play(S.pf.comp.hide());
    S.pf.CD = t.seg('C', 'D', { color: K.text, width: 2 });
    await ctx.play(S.pf.CD.show({ runTime: 0.9 }));
    await ctx.play(triFlash([PF.B, PF.C, PF.D]));
    S.pf.a1 = t.markAt('C', 'B', 'D', { color: K.lav, rpx: arcR(ctx, 0), fill: 0.16, width: 2.5, label: '1', size: lsz(ctx), labelGap: 6, right: false });
    S.pf.a2 = t.markAt('D', 'B', 'C', { color: K.lav, rpx: arcR(ctx, 0), fill: 0.16, width: 2.5, label: '2', size: lsz(ctx), labelGap: 6, right: false });
    await ctx.play(LaggedStart([S.pf.a1.show(), S.pf.a2.show()], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.pf.a1.flash(), S.pf.a2.flash()]));
    await ctx.play(Write(note(ctx, 3, `${lv(mA('1'))} = ${lv(mA('2'))}`), { runTime: 0.8 }));
  });

  // ================================================================== 15. part
  beat('part', {
    learn: 'At C, ray CB splits $\\angle ACD$ into $\\angle 3$ and $\\angle 1$. $\\measuredangle 3 > 0$, so the whole is greater than its part: $\\measuredangle ACD > \\measuredangle 1$.',
    teach: '$\\measuredangle ACD > \\measuredangle 1$: whole greater than its part.',
    ask: 'Why is ∡ACD > ∡1?',
    answer: '∡ACD = ∡3 + ∡1 (Betweenness of Rays Theorem) and ∡3 > 0, so the whole is greater than its part.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    S.pf.a3 = t.markAt('C', 'A', 'B', { color: K.text, rpx: arcR(ctx, 0), fill: 0.12, width: 2.5, label: '3', size: lsz(ctx), labelGap: 6, right: false });
    S.pf.acd = t.markAt('C', 'A', 'D', { color: K.peri, rpx: arcR(ctx, 1), fill: 0.1, width: 2.5, right: false });
    await ctx.play(S.pf.a3.show());
    await ctx.play(S.pf.acd.show());
    await ctx.play(AnimGroup([S.pf.acd.flash(), S.pf.a1.flash(), S.pf.a3.flash()]));
    const rows = [note(ctx, 4, `${pr(mA('ACD'))} = ${mA('3')} + ${lv(mA('1'))}`), note(ctx, 5, `${pr(mA('ACD'))} > ${lv(mA('1'))}`)];
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.7 }));
  });

  // ================================================================== 16. swap
  beat('swap', {
    learn: 'And $\\measuredangle 1 = \\measuredangle 2$, so by substitution $\\measuredangle ACD > \\measuredangle 2$. Look at the big triangle ACD: $\\angle 2$ is its angle at D.',
    teach: 'Substitution: $\\measuredangle ACD > \\measuredangle 2$.',
    ask: 'Which two angles of △ACD do we now compare?',
    answer: '∡ACD > ∡2: its angle at C is larger than its angle at D (∠2 = ∠ADC).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([Indicate(S.notes[3], { scale: 1.1 }), Indicate(S.notes[5], { scale: 1.1 })]));
    await ctx.play(FadeOut(S.notes[5], { runTime: 0.4 }));
    await ctx.play(Write(note(ctx, 5, `${pr(mA('ACD'))} > ${lv(mA('2'))}`), { runTime: 0.8 }));
    await ctx.play(triFlash([PF.A, PF.C, PF.D]));
    await ctx.play(AnimGroup([S.pf.acd.flash(), S.pf.a2.flash()]));
  });

  // ================================================================== 17. which-side
  const SIDE_ITEMS = [
    { id: 'ad', text: 'AD' },
    { id: 'ac', text: 'AC' },
    { id: 'cant', text: 'Can’t tell' },
  ];
  beat('which-side', {
    learn: 'In triangle ACD, $\\measuredangle ACD > \\measuredangle 2$. Which side must be longer, AD or AC? Tap one of the three boxes below.',
    teach: 'Tap AD, AC or Can’t tell below.',
    ask: 'Why is AD > AC?',
    answer: 'In △ACD, ∡ACD > ∡2, and the longer side is opposite the larger angle (Unequal Angles Theorem).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, SIDE_ITEMS));
    await ctx.play(cam(ctx, proofSpec(ctx, FULL, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ad' });
    const SAY = {
      ad: 'Yes. AD faces the larger angle, $\\angle ACD$, and the Unequal Angles Theorem puts the longer side opposite the larger angle.',
      ac: 'AC faces the smaller angle, $\\angle 2$. The Unequal Angles Theorem puts the longer side opposite the larger angle: AD > AC.',
      cant: 'We can tell: $\\measuredangle ACD > \\measuredangle 2$, and the Unequal Angles Theorem puts the longer side opposite the larger angle: AD > AC.',
    };
    ctx.say(SAY[g], 'Unequal Angles Theorem: AD > AC.');
    await ctx.play(w.reveal('ad'));
    await ctx.play(AnimGroup([pathFlash([PF.A, PF.D]), S.pf.acd.flash()]));
    await ctx.play(AnimGroup([S.tri.seg('C', 'A').flash(), S.pf.a2.flash()]));
    await ctx.play(Write(note(ctx, 6, bl(`\\mathrm{AD} > \\mathrm{AC}`)), { runTime: 0.8 }));
  });

  // ================================================================== 18. done
  beat('done', {
    learn: 'AD > AC, and AD = AB + BC. Put AB + BC in place of AD: AB + BC > AC. The two sides together beat the third.',
    teach: 'Substitution: AB + BC > AC.',
    ask: 'How does the proof end?',
    answer: 'AD > AC and AD = AB + BC, so AB + BC > AC (substitution).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, proofSpec(ctx, FULL), { runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(AnimGroup([Indicate(S.notes[2], { scale: 1.1 }), Indicate(S.notes[6], { scale: 1.1 })]));
    await ctx.play(Write(note(ctx, 7, bl(`\\mathrm{AB} + \\mathrm{BC} > \\mathrm{AC}`), { size: S.nf.size + 2 }), { runTime: 1 }));
    await ctx.play(AnimGroup([S.tri.seg('A', 'B').flash(), S.pf.BD.flash()]));
    await ctx.play(S.tri.seg('C', 'A').flash());
  });

  // ================================================================== 19. proof-table
  const PROOF_ROWS = () => [
    { id: 's1', s: `${pk(nm('BD'))} = ${pk(nm('BC'))}`, r: 'D placed on ray AB by the Ruler Postulate' },
    { id: 's2', s: `${lv(mA('1'))} = ${lv(mA('2'))}`, r: 'Isosceles Triangle Theorem (BD = BC)' },
    { id: 's3', s: `${pr(mA('ACD'))} > ${lv(mA('1'))}`, r: 'Betweenness of Rays; whole greater than its part' },
    { id: 's4', s: `${pr(mA('ACD'))} > ${lv(mA('2'))}`, r: 'Substitution (steps 2 and 3)' },
    { id: 's5', s: `\\mathrm{AD} > ${tl(nm('AC'))}`, r: 'Unequal Angles Theorem, in △ACD' },
    { id: 's6', s: `\\mathrm{AD} = ${gd(nm('AB'))} + ${pk(nm('BD'))}`, r: 'Betweenness of Points Theorem' },
    { id: 's7', s: SUM, r: 'Substitution (steps 1, 5 and 6)' },
  ];
  const GIVEN = 'Given: △ABC. Prove: AB + BC > AC.';
  beat('proof-table', {
    learn: 'The whole proof: lay BC along AB, use the isosceles triangle that makes, compare its angles, then turn back to the sides.',
    teach: 'The proof, step by step.',
    ask: 'Give the steps of the proof and a reason for each.',
    answer: '1 BD = BC (Ruler Postulate). 2 ∡1 = ∡2 (Isosceles Triangle Theorem). 3 ∡ACD > ∡1 (Betweenness of Rays; whole greater than its part). 4 ∡ACD > ∡2 (substitution). 5 AD > AC (Unequal Angles Theorem). 6 AD = AB + BD (Betweenness of Points Theorem). 7 AB + BC > AC (substitution).',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    // a phone has no room beside the table: the figure goes and the table takes the stage
    if (n) await wipe(ctx, 0.5); else await fadeAway(ctx, S.notes, 0.5);
    S.notes = [];
    const gsize = n ? 14 : 16, gw = n ? stageW(ctx) : Math.round(0.56 * ctx.size.w);
    const gh = W.measure(GIVEN, { size: gsize * ui, width: gw }).h;
    const gx = n ? centerX(ctx) : ctx.insets.left + 8 * ui + gw / 2;
    S.given = T(GIVEN, [gx, ctx.insets.top + 4 + gh / 2], { size: gsize, width: gw, color: K.muted });
    const keep = ctx.scene.baseInsets;
    ctx.scene.baseInsets = Object.assign({}, keep, { top: keep.top + Math.ceil(gh + 10 * ui) });
    const p = (S.proof = W.proof(ctx.scene, PROOF_ROWS(), n ? { place: 'top', size: 16 } : { place: 'left', width: Math.round(0.56 * ctx.size.w), size: 15 }));
    ctx.scene.baseInsets = keep;
    if (n) {
      await ctx.play(Write(S.given, { runTime: 1 }));
    } else {
      const ins = { left: p.inset().left };
      await ctx.play(AnimGroup([cam(ctx, Object.assign({}, FULL, { topPx: 26, botPx: 28, ins, maxS: 80 }), { runTime: 1 }), Write(S.given, { runTime: 1 })]));
    }
    await ctx.play(p.show({ from: 's1', upTo: 's7' }));
  });

  // ================================================================== the other two pairs
  const PAIRS = [
    { proved: true, tex: SUM, grey: SUM },
    { tex: `${tl(nm('AC'))} + ${pk(nm('CB'))} > ${gd(nm('AB'))}`, grey: gr(`\\mathrm{AC} + \\mathrm{CB} > \\mathrm{AB}`) },
    { tex: `${gd(nm('BA'))} + ${tl(nm('AC'))} > ${pk(nm('BC'))}`, grey: gr(`\\mathrm{BA} + \\mathrm{AC} > \\mathrm{BC}`) },
  ];
  // three lines: in the column beside the figure on a wide stage, stacked over it on a narrow one
  function pairsFrame(ctx) {
    const f = notesFrame(ctx);
    if (!ctx.narrow) return { ins: f.ins, at: (k) => f.at(k + 1), align: 'left', width: f.width, size: 19 };
    const lh = lineH(ctx), top = ctx.insets.top + 4;
    return { ins: { top: 3 * lh + 8 }, at: (k) => [centerX(ctx), top + (k + 0.5) * lh], align: 'center', width: stageW(ctx), size: 17 };
  }
  const pairSpec = (ctx, box, ins) => Object.assign({}, box, { topPx: 26, botPx: 28, ins: merge(S.pairs.f.ins, ins), maxS: 80 });
  const CORNER_BOX = { C: { x0: -4.7, x1: 10.7, y0: -0.4, y1: 3.2 }, A: { x0: -10.5, x1: 4.7, y0: -6.7, y1: 3.2 } };

  // ================================================================== 20. confess
  beat('confess', {
    learn: 'I have to confess: the theorem says any two sides, but we proved it for only one pair. Two more inequalities are still waiting.',
    teach: 'Two more pairs to go.',
    ask: 'Which inequalities did the proof not cover?',
    answer: 'AC + CB > AB and BA + AC > BC.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const f = pairsFrame(ctx);
    S.pairs = { f, rows: [] };
    camNow(ctx, pairSpec(ctx, LOW));
    S.tri = proofTri(ctx);
    await ctx.play(S.tri.show());
    S.pairs.rows = PAIRS.map((pp, k) => new Label(pp.proved ? pp.tex : pp.grey, { space: 'hud', at: f.at(k), align: f.align, size: f.size, color: K.text, z: 30 }));
    await ctx.play(Write(S.pairs.rows[0], { runTime: 0.8 }));
    await ctx.play(LaggedStart(S.pairs.rows.slice(1).map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.6 }));
    await ctx.play(LaggedStart(S.pairs.rows.slice(1).map((m) => Indicate(m, { scale: 1.1 })), { lagRatio: 0.4 }));
  });

  // the same steps at another corner: lay one side along the other beyond the corner, join, and the inequality follows
  async function corner(ctx, key, k) {
    const c = TR.CORNERS[key], at = PF[c.at], from = PF[c.from], other = PF[c.other];
    const len = TR.dist(at, other), color = key === 'C' ? K.pink : K.teal;
    await ctx.play(cam(ctx, pairSpec(ctx, CORNER_BOX[key]), { runTime: 1 }));
    const ext = CH5.seg(ctx.scene, at, TR.beyond(from, at, len + 1), { color: K.text, dash: '6 5', z: 8 });
    await ctx.play(ext.show({ runTime: 0.6 }));
    const comp = CH5.compass(ctx.scene, at, len, { from: other, to: c.D, keepArm: false });
    await ctx.play(comp.swing({ runTime: 1.4 }));
    const dot = new Dot(c.D, { r: 4, style: { fill: K.text, stroke: 'none' }, z: 12 });
    const lay = CH5.seg(ctx.scene, at, c.D, { color, width: 2.5, z: 11 });
    const join = CH5.seg(ctx.scene, other, c.D, { color: K.text, z: 10 });
    await ctx.play(AnimGroup([FadeIn(dot, { runTime: 0.3 }), lay.show({ runTime: 0.6 }), join.show({ runTime: 0.8 })]));
    const row = S.pairs.rows[k];
    row.setContent(PAIRS[k].tex);
    await ctx.play(Indicate(row, { scale: 1.15 }));
    await fadeAway(ctx, [ext.mobs, comp.mobs, dot, lay.mobs, join.mobs], 0.5);
  }

  // ================================================================== 21. other-two
  beat('other-two', {
    learn: 'But the proof never used which corner was which. Run the same steps at corner C, then at corner A: they prove the other two.',
    teach: 'The same steps at C, then at A.',
    ask: 'How are the other two inequalities proved?',
    answer: 'The same way, with the corners renamed: lay CB along AC beyond C for AC + CB > AB, and AC along BA beyond A for BA + AC > BC.',
  }, async (ctx) => {
    ctx.say();
    await corner(ctx, 'C', 1);
    await corner(ctx, 'A', 2);
    await ctx.play(cam(ctx, pairSpec(ctx, LOW), { runTime: 1 }));
  });

  // ================================================================== three lengths
  const BUILD_LINES = (ctx) => (ctx.narrow ? 3 : 2);
  const buildSpec = (ctx, B, rows, ins) => { const r = B.region(0.2), hw = ctx.narrow ? 5.6 : 4.8; return { x0: Math.min(r[0], -hw), x1: Math.max(r[2], hw), y0: Math.min(r[1], -0.4), y1: r[3], topPx: 10, botPx: 34, ins: merge(topIns(ctx, rows), ins), maxS: 70 }; };
  // ROY's base label moves right, clear of the meeting point's name
  const mkBuild = (ctx, d) => CH5.build(ctx.scene, d.P, d.Q, d.rP, d.rQ, Object.assign({ names: d.names, unit: 'cm', size: ctx.narrow ? 16 : 19 }, d === TR.ROY ? { baseAt: 0.8 } : {}));
  const cm = (v) => `${v}\\text{ cm}`;
  // the problem line: "△TED: TE = 7 cm, TD = 4 cm, ED = 4 cm", two rows on a phone (the name above the lengths)
  function problem(ctx, name, parts) {
    const lens = parts.map(([s, v]) => `${nm(s)} = ${cm(v)}`).join(',\\ ');
    const texs = ctx.narrow ? [`\\triangle ${nm(name)}`, lens] : [`\\triangle ${nm(name)}:\\ ${lens}`];
    return texs.map((x, k) => topLine(ctx, k, x));
  }
  async function showBase(ctx, B) {
    const tri = B.tri;
    if (tri) await ctx.play(AnimGroup([B.base().show(), Write(tri._vertex(B.names.P).nameMob, { runTime: 0.6 }), Write(tri._vertex(B.names.Q).nameMob, { runTime: 0.6 })]));
    else {
      // CH5.build keeps the end names of a flat or failed build to itself; they follow the base's own mobs in B.mobs
      const base = B.base(), k = base.mobs.length, names = B.mobs.slice(k, k + 2);
      await ctx.play(AnimGroup([base.show(), ...names.map((m) => Write(m, { runTime: 0.6 }))]));
    }
  }

  // ================================================================== 22. ted
  beat('ted', {
    learn: 'Now build triangles from three lengths, as with triangle ALE last lesson. TED has TE = 7 cm, TD = 4 cm and ED = 4 cm. First, the base TE.',
    teach: 'Triangle TED: 7 cm, 4 cm, 4 cm. First TE.',
    ask: 'How long are the sides of triangle TED?',
    answer: 'TE = 7 cm, TD = 4 cm, ED = 4 cm.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const B = (S.ted = mkBuild(ctx, TR.TED));
    B.names = TR.TED.names;
    S.lines = problem(ctx, 'TED', [['TE', 7], ['TD', 4], ['ED', 4]]);
    camNow(ctx, buildSpec(ctx, B, BUILD_LINES(ctx)));
    await ctx.play(LaggedStart(S.lines.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.5 }));
    await showBase(ctx, B);
  });

  // ================================================================== 23. ted-build
  beat('ted-build', {
    learn: 'Every point of a 4 cm arc around T is 4 cm from T. The arcs around T and E cross, so D exists. And 4 + 4 = 8, more than 7.',
    teach: 'The arcs cross: 4 + 4 > 7.',
    ask: 'Can △TED be built, and how does the theorem agree?',
    answer: 'Yes; the two 4 cm arcs cross at D, and 4 + 4 = 8 > 7.',
  }, async (ctx) => {
    ctx.say();
    const B = S.ted, [a1, a2] = B.arcs();
    await ctx.play(Create(a1, { runTime: 1 }));
    await ctx.play(Create(a2, { runTime: 1 }));
    await ctx.play(B.finish());
    S.res = topLine(ctx, BUILD_LINES(ctx) - 1, '4 + 4 > 7', { color: K.truth });
    await ctx.play(Write(S.res, { runTime: 0.8 }));
  });

  // ================================================================== 24. roy
  beat('roy', {
    learn: 'ROY has RO = 3 cm, OY = 4 cm and RY = 7 cm. Here is its base RY. Can this triangle be built? Tap Yes or No below.',
    teach: 'Tap Yes or No below.',
    ask: 'Can △ROY be built?',
    answer: 'No; the arcs meet only on RY, so O lies on the base, since 3 + 4 = 7.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const B = (S.roy = mkBuild(ctx, TR.ROY));
    B.names = TR.ROY.names;
    S.lines = problem(ctx, 'ROY', [['RO', 3], ['OY', 4], ['RY', 7]]);
    const w = (S.opts = options(ctx, YES_NO));
    camNow(ctx, buildSpec(ctx, B, BUILD_LINES(ctx), { bottom: w.inset().bottom }));
    await ctx.play(LaggedStart(S.lines.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.5 }));
    await showBase(ctx, B);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    const SAY = {
      no: 'Right. The arcs meet only on RY itself: 3 + 4 = 7 exactly, so O lies flat on the base. There’s no triangle.',
      yes: 'Watch the arcs: they meet only on RY itself. 3 + 4 = 7 exactly, so O lies flat on the base: no triangle.',
    };
    ctx.say(SAY[g], 'No: 3 + 4 is only equal to 7.');
    await ctx.play(w.reveal('no'));
    const [a1, a2] = B.arcs();
    await ctx.play(Create(a1, { runTime: 0.9 }));
    await ctx.play(Create(a2, { runTime: 0.9 }));
    await ctx.play(B.finish());
  });

  // ================================================================== 25. roy-why
  beat('roy-why', {
    learn: 'The theorem needs the two sides to be greater than the third. Equal isn’t enough: then the two short sides just lie flat along the long one.',
    teach: 'Equal is not greater: no triangle.',
    ask: 'Why does 3 + 4 = 7 fail the theorem?',
    answer: 'The sum must be greater than the third side; when it is equal, the three points lie on one line.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, buildSpec(ctx, S.roy, BUILD_LINES(ctx)), { runTime: 0.8 })]));
    S.opts = null;
    const row = BUILD_LINES(ctx) - 1;
    S.res = topLine(ctx, row, '3 + 4 > 7\\ ?', { color: K.muted });
    await ctx.play(Write(S.res, { runTime: 0.8 }));
    await ctx.wait(0.4);
    await ctx.play(FadeOut(S.res, { runTime: 0.4 }));
    S.res = topLine(ctx, row, `3 + 4 ${bl('=')} 7`);
    await ctx.play(Write(S.res, { runTime: 0.8 }));
    await ctx.play(AnimGroup([Indicate(S.res, { scale: 1.2 }), ...S.roy.bars.map((b) => b.flash())]));
  });

  // ================================================================== 26. your-turn
  const KEN_ITEMS = [{ id: 'yes', text: 'Yes: 8 + 2 > 5' }, { id: 'no', text: 'No triangle' }];
  beat('your-turn', {
    learn: 'Your turn: KEN has KE = 8 cm, KN = 2 cm and EN = 5 cm. Can this triangle be built? Tap one of the two boxes below.',
    teach: 'Tap a box below: can KEN be built?',
    ask: 'Can △KEN be built? Why or why not?',
    answer: 'No: KN + EN = 2 + 5 = 7 < 8 = KE, so the two short sides cannot reach across the long one.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const B = (S.ken = mkBuild(ctx, TR.KEN));
    B.names = TR.KEN.names;
    S.lines = problem(ctx, 'KEN', [['KE', 8], ['KN', 2], ['EN', 5]]);
    const w = (S.opts = options(ctx, KEN_ITEMS, { markWrong: true }));
    camNow(ctx, buildSpec(ctx, B, BUILD_LINES(ctx), { bottom: w.inset().bottom }));
    await ctx.play(LaggedStart(S.lines.map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.5 }));
    await showBase(ctx, B);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    const SAY = {
      no: 'Right. 2 + 5 = 7, less than 8: the two short sides can’t reach across the long one. One failing pair is enough.',
      yes: '8 + 2 > 5 is true, but every pair must pass. 2 + 5 = 7 is less than 8, so the short sides can’t reach: no triangle.',
    };
    ctx.say(SAY[g], 'No: 2 + 5 < 8.');
    await ctx.play(w.reveal('no'));
  });

  // ================================================================== 27. your-turn-why
  beat('your-turn-why', {
    learn: 'Here are the arcs: 2 cm around K and 5 cm around E. They never meet; they miss each other by 1 cm. N has nowhere to go.',
    teach: 'The arcs miss by 1 cm.',
    ask: 'What do the arcs show for △KEN?',
    answer: 'The 2 cm arc around K and the 5 cm arc around E never meet: there is a 1 cm gap, so N cannot be placed.',
  }, async (ctx) => {
    ctx.say();
    const B = S.ken;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, buildSpec(ctx, B, BUILD_LINES(ctx)), { runTime: 0.8 })]));
    S.opts = null;
    const [a1, a2] = B.arcs();
    await ctx.play(Create(a1, { runTime: 0.9 }));
    await ctx.play(Create(a2, { runTime: 0.9 }));
    await ctx.play(B.finish());
    S.res = topLine(ctx, BUILD_LINES(ctx) - 1, `2 + 5 ${bl('<')} 8`);
    await ctx.play(Write(S.res, { runTime: 0.8 }));
  });

  // ================================================================== 28. quick-test
  const PAIR_CHECKS = [['8 + 2 > 5', false], ['8 + 5 > 2', false], ['2 + 5 < 8', true]];
  beat('quick-test', {
    learn: 'A quick test: add the two shortest. A pair with the longest side always wins, since the longest alone is at least the third.',
    teach: 'Test: the two shortest against the longest.',
    ask: 'What is a quick test for three lengths, and why does it work?',
    answer: 'Add the two shortest; the sum must be greater than the longest. Any pair with the longest side wins anyway, since the longest alone is at least as long as the third.',
  }, async (ctx) => {
    ctx.say();
    const row = BUILD_LINES(ctx) - 1, ui = ctx.uiScale;
    await fadeAway(ctx, [S.res], 0.4);
    const size = ctx.narrow ? 15 : 19, gap = (ctx.narrow ? 18 : 40) * ui;
    const ws = PAIR_CHECKS.map(([x]) => W.measure(x, { tex: true, size: size * ui }).w);
    const total = ws.reduce((a, b) => a + b, 0) + 2 * gap;
    let x = centerX(ctx) - total / 2;
    const y = ctx.insets.top + 6 + (row + 0.5) * lineH(ctx);
    S.checks = PAIR_CHECKS.map(([tex, key], k) => {
      const m = new Label(key ? tex : gr(tex), { space: 'hud', at: [x + ws[k] / 2, y], size, color: K.text, z: 30 });
      x += ws[k] + gap;
      return m;
    });
    await ctx.play(LaggedStart(S.checks.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([Indicate(S.checks[2], { scale: 1.25 }), Indicate(S.ken.gapLabel, { scale: 1.3 })]));
  });

  // ================================================================== 29. angles
  const RUM = TR.RUM;
  // a phone frames the triangle wider, so the names R and U clear the arrows at the sides of the stage
  const rumSpec = (ctx, ins) => { const hw = ctx.narrow ? 3.9 : 3.5; return { x0: -hw, x1: hw, y0: -0.1, y1: 2.45, topPx: 30, botPx: 30, ins: merge(topIns(ctx, 2), ins), maxS: 90 }; };
  beat('angles', {
    learn: 'Does the same rule hold for angles? Are any two angles of a triangle, together, greater than the third? Tap Yes or No below.',
    teach: 'Tap Yes or No below.',
    ask: 'Are any two angles of a triangle together greater than the third?',
    answer: 'No; in △RUM, 50° + 30° = 80°, less than 100°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow, lz = n ? 14 : 16, r = n ? 24 : 32;
    S.q = topLine(ctx, 0, '\\text{two angles together} > \\text{the third?}', { color: K.muted });
    const w = (S.opts = options(ctx, YES_NO));
    camNow(ctx, rumSpec(ctx, { bottom: w.inset().bottom }));
    const t = (S.rt = CH5.tri(ctx.scene, [{ id: 'R', p: RUM.R }, { id: 'U', p: RUM.U }, { id: 'M', p: RUM.M }], { size: n ? 16 : 19, nameGap: 12 }));
    const vals = { R: '50', U: '30', M: '100' };
    S.ra = {};
    // on a phone the triangle is small: the 50° at R and the 100° at M sit close to their corners, so they don't run together
    const rpx = { R: n ? r - 6 : r, U: r, M: n ? r - 8 : r - 4 }, gap = { R: n ? 2 : 6, U: 6, M: n ? 3 : 6 };
    for (const v of ['R', 'U', 'M']) S.ra[v] = t.mark(v, { color: K.muted, rpx: rpx[v], fill: 0.12, width: 2.5, label: '', size: lz, labelGap: gap[v], right: false });
    await ctx.play(t.show());
    await ctx.play(LaggedStart(['R', 'U', 'M'].map((v) => S.ra[v].show()), { lagRatio: 0.3 }));
    await ctx.play(Write(S.q, { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    const SAY = {
      no: 'Right. Triangle RUM has angles of 50°, 30° and 100°, and 50° + 30° = 80°, less than 100°. The theorem is about sides, not angles.',
      yes: 'Not for angles. Triangle RUM has 50° + 30° = 80°, less than its 100° angle. The theorem is about sides only.',
    };
    ctx.say(SAY[g], 'No: the rule is about sides only.');
    await ctx.play(w.reveal('no'));
    for (const v of ['R', 'U', 'M']) S.ra[v].set({ color: K.text, label: `${vals[v]}^{\\circ}`, labelColor: K.text });
    await ctx.play(LaggedStart(['R', 'U', 'M'].map((v) => S.ra[v].flash()), { lagRatio: 0.3 }));
    S.res = topLine(ctx, 1, bl('50^{\\circ} + 30^{\\circ} = 80^{\\circ} < 100^{\\circ}'));
    await ctx.play(Write(S.res, { runTime: 0.9 }));
  });

  // ================================================================== 30. resolve
  beat('resolve', {
    learn: 'Back to the frog: S, J and F make a triangle, so d < 4 + 6 = 10. Landing 12 ft away is impossible, while 8 ft fits easily.',
    teach: 'Back to the frog: 8 ft yes, 12 ft never.',
    ask: 'Why can’t the frog land 12 ft away?',
    answer: 'By the theorem, d < 4 + 6 = 10 whenever it turns (and d = 10 if it doesn’t), so 12 ft is out of reach; 8 ft is inside the range.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const tp = await topAgain(ctx, TR.EIGHT);
    await ctx.play(triFlash([TR.S, TR.J, tp.Ff()]));
    await topStmt(ctx, `${tl('d')} < ${gd('4')} + ${pk('6')} = 10`);
    await ctx.play(Create(tp.band, { runTime: 1 }));
    await ctx.play(AnimGroup([Indicate(tp.nums[1], { scale: 1.6 }), Indicate(tp.readout, { scale: 1.15 })]));
    await ctx.play(AnimGroup([pulse(tp.twelve, 1.6), Indicate(tp.nums[3], { scale: 1.6 })]));
  });

  // ================================================================== 31. resolve-low
  beat('resolve-low', {
    learn: 'With a triangle, every pair works, so 4 + d > 6 and d > 2. Only a jump straight back, with no triangle, lands exactly 2 ft away.',
    teach: '4 + d > 6, so d > 2.',
    ask: 'How close to the start can the frog land?',
    answer: 'SJ + SF > JF gives 4 + d > 6, so d > 2 whenever it turns; d = 2 exactly only if it jumps straight back.',
  }, async (ctx) => {
    ctx.say();
    const tp = S.top;
    await ctx.play(AnimGroup([tp.SJ.flash(), tp.SF.flash()]));
    await ctx.play(tp.JF.flash());
    await topStmt(ctx, `${gd('4')} + ${tl('d')} > ${pk('6')},\\ \\text{so}\\ ${tl('d')} > 2`);
    await ctx.play(Indicate(tp.nums[0], { scale: 1.8 }));
  });

  // ================================================================== 32. takeaway
  const KEEP = [
    'Triangle Inequality Theorem: in any triangle, any two sides together are longer than the third side.',
    'A straight path between two points is shorter than any path that bends on the way.',
    'Three lengths make a triangle only if the two shortest add up to more than the longest.',
    'If the two shortest add up to exactly the longest, the three points lie flat on one line.',
    'The rule is about sides; it fails for angles.',
  ];
  beat('takeaway', {
    learn: 'Keep this: any two sides of a triangle beat the third. To test three lengths, check that the two shortest beat the longest.',
    teach: 'What to keep from this lesson.',
    ask: 'When can three lengths be the sides of a triangle?',
    answer: 'When the two shortest add up to more than the longest.',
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

  // ================================================================== 33. teaser
  beat('teaser', {
    learn: 'Next: railroad rails never meet, yet far down the track they look as if they touch. How could anyone prove two lines never meet?',
    teach: 'Next: Proving Lines Parallel.',
    ask: 'Why is it hard to prove that two lines never meet?',
    answer: 'Open; lines go on forever, so no one can check every point. The next lesson looks at the angles a third line makes with them instead.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const b = FIG.TEASER.box;
    camNow(ctx, { x0: b[0], x1: b[2], y0: b[1], y1: b[3], topPx: 10, botPx: 10, maxS: 70 });
    const r = FIG.rails(ctx);
    await ctx.play(Create(r.horizon, { runTime: 0.8 }));
    await ctx.play(AnimGroup([...r.rails.map((m) => Create(m, { runTime: 1.6 })), LaggedStart(r.ties.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.3 })]));
    const q = new Label('?', { at: FIG.TEASER.vp, dy: -26 * ctx.uiScale, size: ctx.narrow ? 22 : 26, color: K.muted, z: 20 });
    await ctx.play(Write(q, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'The Triangle Inequality Theorem', beats };
})(window);
