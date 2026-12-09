// "Triangle Side and Angle Inequalities": the opening quote, then the beats, written for someone meeting the topic for the
// first time: every side and angle is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (portrait) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the longer side (EA, BC), periwinkle the shorter side (EB, AC), teal the angle opposite the
// longer side, pink the angle opposite the shorter side, lavender equal angles; the learner's guess yellow, the truth blue;
// green and red only mean right and wrong. The captions use the same colors (ctx.tint), set where each figure gets them.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, SD = root.SIDES, OV = SD.OVER, PF = SD.PROOF;
  const { tc, lerp } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- colors in the words (ctx.tint)
  // Each symbol a caption names takes the color it has on screen, from the beat where the figure colors it. The portrait's
  // triangle EAB and the proof's triangle ABC are different triangles that share the names A and B, so each section sets its
  // own entries and drops the other's: by role the colors agree (gold and teal the longer side and the angle facing it).
  const both = (name, color) => [[`\\angle ${name}`, color], [`\\measuredangle ${name}`, color]];
  const OVER_SIDES = [['EA', K.gold], ['EB', K.peri]];
  const OVER_ANGLES = [...both('A', K.pink), ...both('B', K.teal)];
  const PROOF_TINT = [['BC', K.gold], ['CB', K.gold], ['AC', K.peri], ['CA', K.peri], ...both('CAB', K.teal), ...both('B', K.pink), ...both('1', K.lav), ...both('2', K.lav)];
  const drop = (list) => list.map(([p]) => [p, null]);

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

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const gd = (s) => tc(K.gold, s), pk = (s) => tc(K.pink, s), pr = (s) => tc(K.peri, s), tl = (s) => tc(K.teal, s), lv = (s) => tc(K.lav, s), bl = (s) => tc(K.truth, s);
  const nm = (s) => `\\mathrm{${s}}`;

  // ---- arcs, flashes, motion
  const fadeTo = (m, k, runTime = 0.8) => { let from = 1; return new Anim({ runTime }, { begin: () => { from = m.style.opacity; }, update: (t) => { m.style.opacity = lerp(from, k, t); } }); };
  const triFlash = (pts, color = K.text) => ShowPassingFlash(new PathMob([...pts, pts[0]], { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime: 1.1, width: 0.4 });
  // move a point held in st.p (or a number held in st.x) to `to`
  const glideP = (st, to, runTime = 1.6) => { let from = st.p.slice(); return new Anim({ runTime }, { begin: () => { from = st.p.slice(); }, update: (a) => { st.p = [lerp(from[0], to[0], a), lerp(from[1], to[1], a)]; }, finish: () => { st.p = to.slice(); } }); };
  const glideX = (st, to, runTime = 1.6) => { let from = st.x; return new Anim({ runTime }, { begin: () => { from = st.x; }, update: (a) => { st.x = lerp(from, to, a); }, finish: () => { st.x = to; } }); };
  const recolor = (arcs, color) => new Anim({ runTime: 0.01 }, { finish: () => { for (const a of arcs) a.set({ color }); } });
  const instant = (fn) => new Anim({ runTime: 0.01 }, { finish: fn });

  // ---- a statement in a gray frame, centered at st.cy (hud px); moveTo slides it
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
    B.moveTo = (y, runTime = 0.8) => { let from = st.cy; return new Anim({ runTime }, { begin: () => { from = st.cy; }, update: (a) => { st.cy = lerp(from, y, a); }, finish: () => { st.cy = y; } }); };
    return B;
  }

  // ================================================================== the portrait, from the front and from near its right edge
  const PORT_FRONT = { x0: -6.3, x1: 6.3, y0: -1.45, y1: 1.45, topPx: 8, botPx: 8, maxS: 110 };
  const PORT_EDGE = { x0: -1.5, x1: 1.5, y0: -1.45, y1: 1.45, topPx: 8, botPx: 8, maxS: 110 };

  // ================================================================== 2. portrait: the hook
  beat('portrait', {
    learn: 'A stand-in for a famous portrait of young King Edward VI of England, painted in 1546. From the front, it looks badly stretched.',
    teach: 'Our stand-in for a stretched portrait.',
    ask: 'What is odd about the portrait?',
    answer: 'From the front, the face is stretched sideways almost past recognition.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const st = (S.port = { t: 0 });
    S.portParts = FIG.portrait(ctx, st);
    camNow(ctx, PORT_FRONT);
    await ctx.play(Create(S.portParts[0], { runTime: 1 }));
    await ctx.play(LaggedStart(S.portParts.slice(1).map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.2 }));
  });

  // ================================================================== 3. edge
  beat('edge', {
    learn: 'Now look at it from close to its right edge, almost side-on. The stretch disappears, and the face looks normal.',
    teach: 'From near the edge, it looks right.',
    ask: 'From where does the portrait look normal?',
    answer: 'From close to one edge, looking almost along the picture.',
  }, async (ctx) => {
    ctx.say();
    const st = S.port;
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([
      new Anim({ runTime: 3 }, { update: (a) => { st.t = a; }, finish: () => { st.t = 1; } }),
      cam(ctx, PORT_EDGE, { runTime: 3 }),
    ]));
  });

  // ================================================================== the scene from above: the wall, the picture's top edge AB, the eye E
  const ovBox = (ctx) => (ctx.narrow ? { x0: -4.6, x1: 4.6 } : { x0: -6.2, x1: 6.2 });
  const ovBounds = (ctx) => (ctx.narrow ? [-4.2, OV.bounds[1], 4.2, OV.bounds[3]] : OV.bounds);
  // the readouts sit in one row at the top of the stage (two rows on a phone): EA, EB, ∡A, ∡B
  const READ_KEYS = ['EA', 'EB', 'A', 'B'];
  function readLayout(ctx) {
    const ui = ctx.uiScale, size = ctx.narrow ? 16 : 19, gap = (ctx.narrow ? 22 : 34) * ui, lh = lineH(ctx);
    const tmpl = { EA: `${nm('EA')} = 88.8`, EB: `${nm('EB')} = 88.8`, A: `${mA('A')} = 188^{\\circ}`, B: `${mA('B')} = 188^{\\circ}` };
    const ws = {};
    for (const k of READ_KEYS) ws[k] = W.measure(tmpl[k], { tex: true, size: size * ui }).w;
    const all = READ_KEYS.reduce((s, k) => s + ws[k], 0) + gap * 3;
    const rows = all <= stageW(ctx) - 24 * ui ? [READ_KEYS] : [['EA', 'EB'], ['A', 'B']];
    const pos = {};
    rows.forEach((row, r) => {
      const tw = row.reduce((s, k) => s + ws[k], 0) + gap * (row.length - 1);
      let x = centerX(ctx) - tw / 2;
      for (const k of row) { pos[k] = [x + ws[k] / 2, ctx.insets.top + 6 + (r + 0.5) * lh]; x += ws[k] + gap; }
    });
    return { pos, ws, size, lh, height: rows.length * lh + 10 };
  }
  function buildOverhead(ctx, p) {
    const n = ctx.narrow, b = ovBox(ctx);
    const st = { p: p.slice() };
    const Ef = () => st.p;
    const ov = { st, Ef };
    ov.wall = FIG.wall(ctx, b.x0 - 0.5, b.x1 + 0.5, [OV.A[0], OV.B[0]]);
    ov.tri = CH5.tri(ctx.scene, [{ id: 'E', p: Ef }, { id: 'A', p: OV.A }, { id: 'B', p: OV.B }], { size: n ? 16 : 19, nameGap: n ? 18 : 20, sides: { AB: { width: 4.5 } } });
    ov.AB = ov.tri.seg('A', 'B'); ov.EA = ov.tri.seg('E', 'A'); ov.EB = ov.tri.seg('E', 'B');
    ov.eye = FIG.eye(ctx, Ef);
    const r = n ? 28 : 36;
    ov.arcA = ov.tri.mark('A', { color: K.text, rpx: r, fill: 0.16, width: 2.5, right: false });
    ov.arcB = ov.tri.mark('B', { color: K.text, rpx: r, fill: 0.16, width: 2.5, right: false });
    // the readouts: live values, colors that follow their segments and arcs
    const L = (ov.lay = readLayout(ctx));
    ov.colors = { EA: K.text, EB: K.text, A: K.text, B: K.text };
    const val = () => SD.over(st.p);
    const content = {
      EA: () => `${nm('EA')} = ${SD.fmtLen(val().EA)}`, EB: () => `${nm('EB')} = ${SD.fmtLen(val().EB)}`,
      A: () => `${mA('A')} = ${SD.fmtDeg(val().A)}^{\\circ}`, B: () => `${mA('B')} = ${SD.fmtDeg(val().B)}^{\\circ}`,
    };
    ov.read = {};
    for (const k of READ_KEYS) {
      const lab = new Label(content[k](), { space: 'hud', at: L.pos[k], size: L.size, color: ov.colors[k], z: 30 });
      lab.addUpdater(() => { lab.setContent(content[k]()); lab.color = ov.colors[k]; });
      ov.read[k] = lab;
    }
    // blue frames around the longer side's and the larger angle's readouts
    const bigger = { EA: () => val().EA - val().EB > 0.05, EB: () => val().EB - val().EA > 0.05, A: () => val().A - val().B > 0.5, B: () => val().B - val().A > 0.5 };
    ov.frames = READ_KEYS.map((k) => {
      const [x, y] = L.pos[k], w = L.ws[k] + 14 * ctx.uiScale, h = L.lh - 6 * ctx.uiScale;
      const m = W.rectMob([x - w / 2, y - h / 2, w, h], { stroke: K.truth, width: 2, z: 29 });
      m.addUpdater(() => { m.style.opacity = bigger[k]() ? 1 : 0; });
      return m;
    });
    ov.ticks = null;
    return ov;
  }
  const ovSpec = (ctx, ins) => Object.assign({}, ovBox(ctx), { y0: -6.2, y1: 0.45, topPx: 26, botPx: 30, ins: merge({ top: S.ov.lay.height }, ins), maxS: 70 });
  const sideColors = (ov, ea, eb) => { ov.EA.set({ color: ea }); ov.EB.set({ color: eb }); ov.colors.EA = ea; ov.colors.EB = eb; };
  const angleColors = (ov, a, b) => { ov.arcA.set({ color: a }); ov.arcB.set({ color: b }); ov.colors.A = a; ov.colors.B = b; };
  // the whole overhead view at once, for the beats that come back to it
  async function overheadAgain(ctx, p) {
    const ov = (S.ov = buildOverhead(ctx, p));
    camNow(ctx, ovSpec(ctx));
    sideColors(ov, K.gold, K.peri);
    angleColors(ov, K.pink, K.teal);
    await ctx.play(AnimGroup([FIG.drawWall(ov.wall), ov.tri.show(), ov.eye.show()]));
    await ctx.play(LaggedStart([ov.arcA.show(), ov.arcB.show(), ...READ_KEYS.map((k) => Write(ov.read[k], { runTime: 0.6 }))], { lagRatio: 0.25 }));
    return ov;
  }

  // ================================================================== 4. overhead
  beat('overhead', {
    learn: 'Seen from above, the picture is just a segment AB: A is its left edge, B its right. Your eye stands in front of it, at E.',
    teach: 'Seen from above: picture AB, eye E.',
    ask: 'What does the picture look like from above, and where are its edges?',
    answer: 'A segment AB: A is the picture’s left edge and B its right edge; the eye E stands in front of it.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.portParts, 0.8);
    const ov = (S.ov = buildOverhead(ctx, OV.center));
    camNow(ctx, ovSpec(ctx));
    const vA = ov.tri._vertex('A'), vB = ov.tri._vertex('B'), vE = ov.tri._vertex('E');
    await ctx.play(FIG.drawWall(ov.wall));
    await ctx.play(AnimGroup([ov.AB.show({ runTime: 0.9 }), Write(vA.nameMob, { runTime: 0.6 }), Write(vB.nameMob, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([ov.eye.show(), Write(vE.nameMob, { runTime: 0.6 })]));
  });

  // ================================================================== sight-lines: the two lines of sight close the triangle
  beat('sight-lines', {
    learn: 'EA and EB are your lines of sight: the straight paths from your eye to the two edges. With AB, they make triangle EAB.',
    teach: 'Lines of sight EA and EB: triangle EAB.',
    ask: 'What do the eye and the picture make, seen from above?',
    answer: 'Triangle EAB: the picture AB and the two lines of sight EA and EB.',
  }, async (ctx) => {
    ctx.say();
    const ov = S.ov;
    await ctx.play(LaggedStart([ov.EA.show({ runTime: 0.9 }), ov.EB.show({ runTime: 0.9 })], { lagRatio: 0.5 }));
    await ctx.play(triFlash([OV.A, OV.B, ov.st.p]));
  });

  // ================================================================== 5. opposite
  // "opposite ∠A: EB" and "opposite ∠B: EA", in the band the readouts take later: one row, or two on a narrow stage
  const NAME_ROWS = [['A', 'EB'], ['B', 'EA']];
  function namesLayout(ctx) {
    const ui = ctx.uiScale, size = ctx.narrow ? 16 : 19, lh = lineH(ctx), gap = 40 * ui;
    const tex = NAME_ROWS.map(([v, sd]) => `\\text{opposite }\\angle ${v}\\text{: }${nm(sd)}`);
    const ws = tex.map((x) => W.measure(x, { tex: true, size: size * ui }).w);
    const one = ws[0] + ws[1] + gap <= stageW(ctx) - 24 * ui, top = ctx.insets.top + 6;
    let x = centerX(ctx) - (ws[0] + ws[1] + gap) / 2;
    const at = ws.map((w, k) => { if (!one) return [centerX(ctx), top + (k + 0.5) * lh]; const p = [x + w / 2, top + 0.5 * lh]; x += w + gap; return p; });
    return { tex, at, size };
  }
  beat('opposite', {
    learn: 'The side *opposite* an angle doesn’t touch its corner; its name is the other two letters: EB is opposite $\\angle A$, EA opposite $\\angle B$.',
    teach: 'Opposite $\\angle A$ is EB: no A in its name.',
    ask: 'Which side is opposite ∠A? Opposite ∠B? How do the letters tell you?',
    answer: 'EB is opposite ∠A; EA is opposite ∠B. Each is the side that does not touch the angle’s corner, and its name is the two letters that are not the corner’s.',
  }, async (ctx) => {
    ctx.say();
    const ov = S.ov, L = namesLayout(ctx);
    S.names = L.tex.map((x, k) => new Label(x, { space: 'hud', at: L.at[k], size: L.size, color: K.text, z: 30 }));
    const arcs = { A: ov.arcA, B: ov.arcB }, sides = { EB: ov.EB, EA: ov.EA };
    for (let k = 0; k < NAME_ROWS.length; k++) {
      const [v, sd] = NAME_ROWS[k];
      await ctx.play(arcs[v].show());
      await ctx.play(AnimGroup([sides[sd].flash(), arcs[v].flash(), Write(S.names[k], { runTime: 0.8 })]));
    }
  });

  // ================================================================== 6. centered
  beat('centered', {
    learn: 'Here you stand in the middle. Your eye is as far from A as from B: ${\\mathrm{EA} = \\mathrm{EB}}$. A triangle with two equal sides is called *isosceles*.',
    teach: 'Centered: ${\\mathrm{EA} = \\mathrm{EB}}$, an isosceles triangle.',
    ask: 'When the eye is centered, how do EA and EB compare?',
    answer: 'They are equal (5 and 5): triangle EAB is isosceles.',
  }, async (ctx) => {
    ctx.say();
    const ov = S.ov, len = ctx.narrow ? 10 : 12;
    // the two name lines make room for the readouts
    if (S.names) { await fadeAway(ctx, S.names, 0.5); S.names = null; }
    ov.ticks = [CH5.ticks(ctx.scene, ov.Ef, OV.A, 1, { len }), CH5.ticks(ctx.scene, ov.Ef, OV.B, 1, { len })];
    await ctx.play(cam(ctx, ovSpec(ctx), { runTime: 0.5 }));
    await ctx.play(LaggedStart([Write(ov.read.EA, { runTime: 0.7 }), Write(ov.read.EB, { runTime: 0.7 })], { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(ov.ticks.map((k) => k.show()), { lagRatio: 0.5 }));
  });

  // ================================================================== 7. centered-angles
  const CEN_ITEMS = [{ id: 'gt', text: '\\angle A\\text{ bigger}', tex: true }, { id: 'eq', text: 'Equal' }, { id: 'lt', text: '\\angle B\\text{ bigger}', tex: true }];
  beat('centered-angles', {
    learn: 'Then how do the angles at the two edges compare? Tap $\\angle A$ bigger, Equal or $\\angle B$ bigger below.',
    teach: 'Tap $\\angle A$ bigger, Equal or $\\angle B$ bigger below.',
    ask: 'If EA = EB, how do ∠A and ∠B compare, and why?',
    answer: 'They are equal, 53° each: the angles opposite equal sides are equal (the Isosceles Triangle Theorem).',
  }, async (ctx) => {
    ctx.say();
    const ov = S.ov;
    angleColors(ov, K.muted, K.muted);
    const w = (S.opts = options(ctx, CEN_ITEMS));
    await ctx.play(cam(ctx, ovSpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    const wrong = 'Not when centered: ${\\mathrm{EA} = \\mathrm{EB}}$, and the angles opposite equal sides are equal (the Isosceles Triangle Theorem). Both are 53°.';
    const SAY = {
      eq: 'Equal, 53° each: flip the figure left to right and it looks the same. Angles opposite equal sides are equal: the *Isosceles Triangle Theorem*.',
      gt: wrong, lt: wrong,
    };
    ctx.tint([...both('A', K.lav), ...both('B', K.lav)]); // the two arcs turn lavender now
    ctx.say(SAY[g], 'Equal sides, equal angles: $\\measuredangle A = \\measuredangle B$.');
    await ctx.play(w.reveal('eq'));
    angleColors(ov, K.lav, K.lav);
    await ctx.play(AnimGroup([ov.arcA.flash(), ov.arcB.flash()]));
    await ctx.play(LaggedStart([Write(ov.read.A, { runTime: 0.7 }), Write(ov.read.B, { runTime: 0.7 })], { lagRatio: 0.5 }));
  });

  // ================================================================== 8. near-edge
  beat('near-edge', {
    learn: 'Now walk close to edge B, where the face looked normal. Your eye is much farther from A than from B: ${\\mathrm{EA} > \\mathrm{EB}}$.',
    teach: 'Near edge B: ${\\mathrm{EA} > \\mathrm{EB}}$.',
    ask: 'Near edge B, which line of sight is longer?',
    answer: 'EA: about 5.8 against 2.3.',
  }, async (ctx) => {
    ctx.tint([...OVER_SIDES, ...drop(OVER_ANGLES)]);
    ctx.say();
    const ov = S.ov;
    await ctx.play(AnimGroup([S.opts.hide(), ...ov.ticks.map((k) => k.hide()), FadeOut(live(ov.read.A, ov.read.B), { runTime: 0.5 }), cam(ctx, ovSpec(ctx), { runTime: 0.8 })]));
    S.opts = null; ov.ticks = null;
    angleColors(ov, K.muted, K.muted);
    await ctx.play(glideP(ov.st, OV.near, 2));
    sideColors(ov, K.gold, K.peri);
    await ctx.play(AnimGroup([ov.EA.flash(), Indicate(ov.read.EA, { scale: 1.15 })]));
    await ctx.play(AnimGroup([ov.EB.flash(), Indicate(ov.read.EB, { scale: 1.15 })]));
  });

  // ================================================================== 9. near-angles
  const NEAR_ITEMS = [{ id: 'a', text: '\\angle A\\text{ bigger}', tex: true }, { id: 'b', text: '\\angle B\\text{ bigger}', tex: true }, { id: 'eq', text: 'Still equal' }];
  beat('near-angles', {
    learn: 'Which angle is bigger now? Tap $\\angle A$ bigger, $\\angle B$ bigger or Still equal below.',
    teach: 'Tap the bigger angle’s box.',
    ask: 'Near edge B, which angle is larger, and which side is it opposite?',
    answer: '∠B (75° against 22°); it is opposite the longer side, EA.',
  }, async (ctx) => {
    ctx.say();
    const ov = S.ov;
    const w = (S.opts = options(ctx, NEAR_ITEMS));
    await ctx.play(cam(ctx, ovSpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'b' });
    const SAY = {
      b: 'Yes: $\\measuredangle B = 75^\\circ$ and $\\measuredangle A = 22^\\circ$. And look where they sit: the bigger angle, $\\angle B$, is opposite the longer side, EA.',
      a: '$\\angle A$, at the far edge, is the small one: $22^\\circ$ against $75^\\circ$. The bigger angle, $\\angle B$, is opposite the longer side, EA.',
      eq: 'They split apart: $\\measuredangle B = 75^\\circ$, $\\measuredangle A = 22^\\circ$. The bigger angle, $\\angle B$, sits opposite the longer side, EA.',
    };
    ctx.tint(OVER_ANGLES); // the arcs take their colors now
    ctx.say(SAY[g], '$\\measuredangle B > \\measuredangle A$: $\\angle B$ is opposite EA.');
    await ctx.play(w.reveal('b'));
    angleColors(ov, K.pink, K.teal);
    await ctx.play(LaggedStart([FadeIn(ov.read.A, { runTime: 0.6 }), FadeIn(ov.read.B, { runTime: 0.6 })], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([ov.EA.flash(), ov.arcB.flash()]));
    await ctx.play(AnimGroup([ov.EB.flash(), ov.arcA.flash()]));
  });

  // ================================================================== 10. drag-eye: explore
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 16 * ctx.uiScale];
  beat('drag-eye', {
    learn: 'Drag the white dot on the eye near A, then near B. Blue boxes in the numbers at the top mark the longer side and the larger angle.',
    teach: 'Drag the white dot: near A, then near B.',
    ask: 'What pattern did the numbers at the top show?',
    answer: 'The larger angle was always opposite the longer side; when the sides were equal, so were the angles.',
  }, async (ctx) => {
    ctx.say();
    const ov = S.ov, st = ov.st;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const count = (k) => `places tried: ${k} of 2`;
    S.counter = T(count(0), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    ctx.scene.add(...ov.frames);
    await ctx.play(AnimGroup([cam(ctx, ovSpec(ctx, counterIns(ctx)), { runTime: 0.6 }), FadeIn(S.counter, { runTime: 0.6 })]));
    const w = (S.drag = W.dragPoint(ctx.scene, st.p, { bounds: ovBounds(ctx), label: 'The eye: drag it in front of the picture' }));
    const seen = new Set();
    let told = false;
    w.on((v) => {
      st.p = v.slice();
      // near A first, then near B (the eye starts near B, so B counts only once A has been reached)
      const c = SD.closer(v);
      if (c === 'A' || (c === 'B' && seen.has('A'))) seen.add(c);
      S.counter.setContent(count(seen.size));
      if (!told && seen.size >= 2) {
        told = true;
        say(ctx, 'Every time, the framed side and the framed angle sit opposite each other: the longer side faces the larger angle.', 'The longer side faces the larger angle.');
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.explore({ done: () => seen.size >= 2, progress: () => seen.size });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 11. pattern
  beat('pattern', {
    learn: 'Nothing here needs a painting: EAB is just a triangle. Does every triangle put its larger angle opposite its longer side?',
    teach: 'Is it so in every triangle?',
    ask: 'Does the pattern need the painting?',
    answer: 'No; it is about any triangle. Whether it holds in every triangle needs a proof.',
  }, async (ctx) => {
    ctx.say();
    const ov = S.ov;
    await fadeAway(ctx, [S.drag && S.drag.mobs, S.counter], 0.5);
    S.drag = S.counter = null;
    await ctx.play(AnimGroup([glideP(ov.st, OV.near, 1.2), cam(ctx, ovSpec(ctx, counterIns(ctx)), { runTime: 0.6 })]));
    await ctx.play(AnimGroup([ov.EA.flash(), ov.arcB.flash()]));
    await ctx.play(AnimGroup([ov.EB.flash(), ov.arcA.flash()]));
    S.every = T('every triangle?', counterAt(ctx), { size: ctx.narrow ? 16 : 19, color: K.muted });
    await ctx.play(Write(S.every, { runTime: 0.8 }));
  });

  // ================================================================== 12. theorem
  const THM1 = 'Unequal Sides Theorem: if two sides of a triangle are unequal, the angles opposite them are unequal, and the larger angle is opposite the longer side.';
  const THM2 = 'Unequal Angles Theorem: if two angles of a triangle are unequal, the sides opposite them are unequal, and the longer side is opposite the larger angle.';
  beat('theorem', {
    learn: 'Every triangle does, as we’ll prove: the *Unequal Sides Theorem*. The larger angle faces (in the quote, “is subtended by”) the longer side.',
    teach: 'The Unequal Sides Theorem.',
    ask: 'State the Unequal Sides Theorem.',
    answer: 'If two sides of a triangle are unequal, the angles opposite them are unequal, and the larger angle is opposite the longer side.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.box1 = stmtBox(ctx, THM1, midY(ctx));
    await ctx.play(S.box1.show());
    await ctx.play(Indicate(S.box1.txt, { scale: 1.04, runTime: 0.8 }));
  });

  // ================================================================== the proof figure
  // the notes: a column beside the figure on a wide stage; above it on a narrow one, where "Given" and "Prove" each take a
  // full row (so both keep the notes' size) and the proof's lines share a grid of two columns under them: CD = CA | ∡1 = ∡2,
  // the line that is rewritten step by step | ∡2 > ∡B. The converse places its own rows (casePos).
  function notesFrame(ctx) {
    const ui = ctx.uiScale;
    if (ctx.narrow) {
      const lh = Math.round(28 * ui), top = ctx.insets.top + 4, colW = stageW(ctx) / 2, x0 = centerX(ctx) - stageW(ctx) / 2;
      const at = (k) => (k < 2 ? [centerX(ctx), top + (k + 0.5) * lh] : [x0 + ((k % 2) + 0.5) * colW, top + (Math.floor(k / 2) + 1.5) * lh]);
      return { ins: { top: 4 * lh + 8 }, at, align: 'center', width: colW - 8, widthAt: (k) => (k < 2 ? stageW(ctx) - 16 : colW - 8), size: 15, lh, x0, colW, top };
    }
    const lh = Math.round(34 * ui);
    const colW = Math.round(Math.min(330 * ui, 0.36 * stageW(ctx)));
    const x = ctx.size.w - ctx.insets.right - colW;
    const top = ctx.insets.top + 10 * ui;
    return { ins: { right: colW }, at: (k) => [x, top + (k + 0.5) * lh], align: 'left', width: colW - 12 * ui, size: 18, lh, top };
  }
  // o.left: the row's left edge in px (a centered row of a phone then starts there instead)
  function note(ctx, k, tex, o = {}) {
    const f = S.nf, ui = ctx.uiScale, maxW = o.width || (f.widthAt ? f.widthAt(k) : f.width);
    let size = o.size || f.size;
    const w = W.measure(tex, { tex: true, size: size * ui }).w;
    if (w > maxW) size = size * maxW / w;
    let at = o.at || f.at(k), align = o.align || f.align;
    if (o.left != null) { at = [o.left, at[1]]; align = 'left'; }
    const m = new Label(tex, { space: 'hud', at, align, size, color: o.color || K.text, z: 30 });
    m.box = { at, w: Math.min(w, maxW), align };
    S.notes[k] = m;
    return m;
  }
  // the proof's "Given" and "Prove" rows share one size: the smaller of the two that fit their column, so on a phone the
  // goal is not drawn smaller than the given beside it
  const GIVEN_TEX = `\\text{Given: }${gd(nm('BC'))} > ${pr(nm('AC'))}`;
  const PROVE_TEX = `\\text{Prove: }${tl(mA('CAB'))} > ${pk(mA('B'))}`;
  function headSize(ctx) {
    const f = S.nf, ui = ctx.uiScale;
    return Math.min(...[GIVEN_TEX, PROVE_TEX].map((tex, k) => {
      const room = f.widthAt ? f.widthAt(k) : f.width, w = W.measure(tex, { tex: true, size: f.size * ui }).w;
      return w > room ? f.size * room / w : f.size;
    }));
  }
  const noteLeft = (m) => (m.box.align === 'left' ? m.box.at[0] : m.box.at[0] - m.box.w / 2);
  // rewrite note row k in place: the symbols that stay keep their places, the rest fade out or fly in (from `extra` rows).
  // The row keeps its old left edge, so the part that stays does not slide when the row gets shorter; a row that was shrunk
  // to fit its column (a phone) grows back to the notes' size once it is short enough.
  async function rewrite(ctx, k, tex, o = {}) {
    const from = S.notes[k], to = note(ctx, k, tex, { left: noteLeft(from) });
    await ctx.play(TransformMatchingTex(from, to, { runTime: o.runTime || 1.3, extra: o.extra, key: o.key }));
    return to;
  }
  // a white line through a note: "ruled out"
  function strike(ctx, m) {
    const b = m.box, x0 = b.align === 'left' ? b.at[0] : b.at[0] - b.w / 2;
    return new PathMob([[x0 - 4, b.at[1]], [x0 + b.w + 4, b.at[1]]], { space: 'hud', stroke: K.text, width: 2.5, z: 31 });
  }
  const PROOF_BOX = { x0: -4.0, x1: 4.6, y0: -0.2, y1: 3.6 };
  // on a phone the nav arrows sit over the edges (the right one with its "check" label), so A's and B's labels get more room
  const proofSpec = (ctx, ins) => Object.assign({}, PROOF_BOX, { x0: ctx.narrow ? -4.8 : PROOF_BOX.x0, x1: ctx.narrow ? 5.4 : PROOF_BOX.x1, topPx: 26, botPx: 28, ins: merge(S.nf.ins, ins), maxS: 80 });
  const arcR = (ctx, k) => (ctx.narrow ? [18, 28, 34] : [26, 40, 48])[k];
  const lsz = (ctx) => (ctx.narrow ? 14 : 17);

  // ================================================================== 13. proof-figure
  beat('proof-figure', {
    learn: 'Trying triangles can’t cover them all, so here is a proof. Take any triangle ABC whose side BC is longer than its side AC.',
    teach: 'Triangle ABC with ${\\mathrm{BC} > \\mathrm{AC}}$.',
    ask: 'Why does the pattern need a proof?',
    answer: 'Trying positions shows a pattern in the triangles we tried; only a proof shows it for every triangle.',
  }, async (ctx) => {
    await wipe(ctx);
    // a new triangle: the portrait's colors in the words give way to this one's
    ctx.tint([...drop(OVER_SIDES), ...drop(OVER_ANGLES), ...PROOF_TINT]);
    ctx.say();
    S.nf = notesFrame(ctx);
    S.notes = [];
    camNow(ctx, proofSpec(ctx));
    const n = ctx.narrow;
    const t = (S.tri = CH5.tri(ctx.scene, [{ id: 'A', p: PF.A }, { id: 'B', p: PF.B }, { id: 'C', p: PF.C }], { size: n ? 16 : 19, nameGap: 12 }));
    S.pf = {};
    await ctx.play(t.show());
    t.seg('B', 'C', { color: K.gold }); t.seg('C', 'A', { color: K.peri });
    await ctx.play(t.seg('B', 'C').flash());
    await ctx.play(t.seg('C', 'A').flash());
    const m = note(ctx, 0, GIVEN_TEX, { size: headSize(ctx) });
    await ctx.play(Write(m, { runTime: 0.9 }));
  });

  // ================================================================== 14. goal
  beat('goal', {
    learn: 'Facing the longer side is the angle at A; A will soon have three angles, so we call it $\\angle CAB$. Facing the shorter is $\\angle B$. Goal: $\\measuredangle CAB > \\measuredangle B$.',
    teach: 'Prove: $\\measuredangle CAB > \\measuredangle B$.',
    ask: 'Which angles are opposite BC and AC?',
    answer: '∠CAB is opposite BC; ∠B is opposite AC.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    S.pf.cab = t.markAt('A', 'C', 'B', { color: K.teal, rpx: arcR(ctx, 0), fill: 0.2, width: 2.5, right: false });
    S.pf.b = t.mark('B', { color: K.pink, rpx: arcR(ctx, 1), fill: 0.16, width: 2.5, right: false });
    await ctx.play(S.pf.cab.show());
    await ctx.play(AnimGroup([S.pf.cab.flash(), t.seg('B', 'C').flash()]));
    await ctx.play(S.pf.b.show());
    await ctx.play(AnimGroup([S.pf.b.flash(), t.seg('C', 'A').flash()]));
    const m = note(ctx, 1, PROVE_TEX, { size: headSize(ctx) });
    await ctx.play(Write(m, { runTime: 0.9 }));
  });

  // ================================================================== need: sides are given, angles are wanted
  // a gray line under the figure, for the tool the proof is missing
  const HINT = 'Isosceles Triangle Theorem: equal sides face equal angles';
  function hintLayout(ctx) {
    const ui = ctx.uiScale, size = ctx.narrow ? 14 : 17, right = S.nf.ins.right || 0, width = stageW(ctx) - right;
    const h = W.measure(HINT, { size: size * ui, width }).h;
    return { size, width, h, at: [centerX(ctx) - right / 2, ctx.size.h - ctx.insets.bottom - 6 * ui - h / 2], ins: { bottom: Math.round(h + 14 * ui) } };
  }
  beat('need', {
    learn: 'The given is about sides, the goal about angles. Our tool for that, the Isosceles Triangle Theorem, works only with two equal sides.',
    teach: 'Sides to angles: only equal sides so far.',
    ask: 'What does the proof have to get from, and to? Which theorem we already know does that, and why can’t it be used as it is?',
    answer: 'From sides (BC > AC) to angles (∡CAB > ∡B). The Isosceles Triangle Theorem turns sides into angles, but only equal sides into equal angles, and BC and AC are unequal.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    await ctx.play(AnimGroup([Indicate(S.notes[0], { scale: 1.1 }), t.seg('B', 'C').flash(), t.seg('C', 'A').flash()]));
    await ctx.play(AnimGroup([Indicate(S.notes[1], { scale: 1.1 }), S.pf.cab.flash(), S.pf.b.flash()]));
    const H = hintLayout(ctx);
    S.hint = T(HINT, H.at, { size: H.size, width: H.width, color: K.muted });
    await ctx.play(AnimGroup([cam(ctx, proofSpec(ctx, H.ins), { runTime: 0.6 }), Write(S.hint, { runTime: 1 })]));
    // and our two sides are not equal
    await ctx.play(AnimGroup([t.seg('B', 'C').flash(), t.seg('C', 'A').flash()]));
  });

  // ================================================================== idea: where could two equal sides come from?
  beat('idea', {
    learn: 'So build a triangle with two equal sides inside this one. Where could a second side as long as CA come from? Pause and think.',
    teach: 'Where could equal sides come from?',
    ask: 'Where inside △ABC could we get a second side as long as CA?',
    answer: 'On the longer side, CB: measure off CD = CA from C. Joining A to D then makes triangle ACD, with two equal sides.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    await ctx.play(t.seg('C', 'A').flash());
    // the "?" sits inside the triangle, not on a side, so it does not point at the answer
    S.q = new Label('?', { at: [(PF.A[0] + PF.B[0] + PF.C[0]) / 3, (PF.A[1] + PF.B[1] + PF.C[1]) / 3], size: ctx.narrow ? 20 : 24, color: K.muted, z: 20 });
    await ctx.play(Write(S.q, { runTime: 0.6 }));
    await ctx.wait(2.2);
    await ctx.play(AnimGroup([t.seg('C', 'A').flash(), Indicate(S.q, { scale: 1.3 })]));
  });

  // ================================================================== 15. swing
  beat('swing', {
    learn: 'Copy CA onto the longer side: open a compass to CA and swing it from C onto CB. Since ${\\mathrm{CA} < \\mathrm{CB}}$, it lands at D between C and B.',
    teach: 'D on CB with ${\\mathrm{CD} = \\mathrm{CA}}$.',
    ask: 'How is D chosen, and why does it fall between C and B?',
    answer: 'D is the point of ray CB with CD = CA (the Ruler Postulate gives exactly one such point); CA < CB, so D lies between C and B.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri, len = ctx.narrow ? 10 : 12;
    await ctx.play(AnimGroup([FadeOut(live(S.hint, S.q), { runTime: 0.5 }), cam(ctx, proofSpec(ctx), { runTime: 0.6 })]));
    S.hint = S.q = null;
    S.pf.comp = CH5.compass(ctx.scene, PF.C, SD.dist(PF.C, PF.A), { from: PF.A, to: PF.B, keepArm: false });
    await ctx.play(S.pf.comp.swing({ runTime: 2 }));
    S.pf.D = t.point('D', PF.D, { nameDeg: 60 });
    await ctx.play(S.pf.D.show());
    S.pf.tk = [CH5.ticks(ctx.scene, PF.C, PF.A, 1, { len }), CH5.ticks(ctx.scene, PF.C, PF.D, 1, { len })];
    await ctx.play(LaggedStart(S.pf.tk.map((k) => k.show()), { lagRatio: 0.5 }));
    const m = note(ctx, 2, `\\mathrm{CD} = ${pr(nm('CA'))}`);
    await ctx.play(Write(m, { runTime: 0.8 }));
  });

  // ================================================================== 16. isosceles
  beat('isosceles', {
    learn: 'Join A to D. Triangle ACD has ${\\mathrm{CA} = \\mathrm{CD}}$, so it is isosceles, and the angles opposite those equal sides are equal: $\\measuredangle 1 = \\measuredangle 2$.',
    teach: '$\\measuredangle 1 = \\measuredangle 2$: Isosceles Triangle Theorem.',
    ask: 'Why is ∡1 = ∡2?',
    answer: '△ACD is isosceles (CA = CD); the angles opposite its equal sides are equal (Isosceles Triangle Theorem).',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    await ctx.play(S.pf.comp.hide());
    S.pf.AD = t.seg('A', 'D', { color: K.text, width: 2 });
    await ctx.play(S.pf.AD.show({ runTime: 0.9 }));
    await ctx.play(triFlash([PF.A, PF.C, PF.D]));
    S.pf.a1 = t.markAt('A', 'C', 'D', { color: K.lav, rpx: arcR(ctx, 2), fill: 0.16, width: 2.5, label: '1', size: lsz(ctx), labelGap: 6, right: false });
    S.pf.a2 = t.markAt('D', 'C', 'A', { color: K.lav, rpx: arcR(ctx, 1), fill: 0.16, width: 2.5, label: '2', size: lsz(ctx), labelGap: 6, right: false });
    await ctx.play(LaggedStart([S.pf.a1.show(), S.pf.a2.show()], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.pf.a1.flash(), S.pf.a2.flash()]));
    const m = note(ctx, 3, `${lv(mA('1'))} = ${lv(mA('2'))}`);
    await ctx.play(Write(m, { runTime: 0.8 }));
  });

  // ================================================================== 17. part
  beat('part', {
    learn: 'Ray AD splits $\\angle CAB$ into $\\angle 1$ and $\\angle 3$. Since $\\measuredangle 3 > 0$, the whole is greater than its part: $\\measuredangle CAB > \\measuredangle 1$.',
    teach: '$\\measuredangle CAB > \\measuredangle 1$: whole greater than its part.',
    ask: 'Why is ∡CAB > ∡1?',
    answer: '∡CAB = ∡1 + ∡3 (Betweenness of Rays Theorem) and ∡3 > 0, so the whole is greater than its part.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    S.pf.a3 = t.markAt('A', 'D', 'B', { color: K.text, rpx: arcR(ctx, 2), fill: 0.12, width: 2.5, label: '3', size: lsz(ctx), labelGap: 6, right: false });
    await ctx.play(S.pf.a3.show());
    await ctx.play(S.pf.AD.flash());
    const m = note(ctx, 4, `${tl(mA('CAB'))} = ${lv(mA('1'))} + ${mA('3')}`);
    await ctx.play(AnimGroup([Write(m, { runTime: 0.9 }), S.pf.cab.flash(), S.pf.a1.flash(), S.pf.a3.flash()]));
    await ctx.play(S.pf.a3.flash());
    // the part ∠3 drops out: "= ∡1 + ∡3" becomes "> ∡1", while ∡CAB and ∡1 stay where they are
    await rewrite(ctx, 4, `${tl(mA('CAB'))} > ${lv(mA('1'))}`, { key: [[mA('1'), mA('1')]] });
    await ctx.play(Indicate(S.notes[4], { scale: 1.1 }));
  });

  // ================================================================== 18. swap
  beat('swap', {
    learn: 'And $\\measuredangle 1 = \\measuredangle 2$, so by substitution $\\measuredangle 2$ may take the place of $\\measuredangle 1$: $\\measuredangle CAB > \\measuredangle 2$.',
    teach: 'Substitution: $\\measuredangle CAB > \\measuredangle 2$.',
    ask: 'How do we get ∡CAB > ∡2?',
    answer: 'Substitute ∡2 for ∡1 in ∡CAB > ∡1, since ∡1 = ∡2.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([Indicate(S.notes[3], { scale: 1.1 }), Indicate(S.notes[4], { scale: 1.1 })]));
    await ctx.play(AnimGroup([S.pf.a1.flash(), S.pf.a2.flash()]));
    // substitution: ∡1 fades out of "∡CAB > ∡1", and the 2 of "∡1 = ∡2" flies down into its place
    await rewrite(ctx, 4, `${tl(mA('CAB'))} > ${lv(mA('2'))}`, { extra: [S.notes[3]], key: [['1', null], [null, '2']] });
    await ctx.play(AnimGroup([Indicate(S.notes[4], { scale: 1.1 }), S.pf.a2.flash()]));
  });

  // ================================================================== 19. exterior-guess
  const EXT_ITEMS = [{ id: 'ext', text: 'An exterior angle of △ADB' }, { id: 'rem', text: 'A remote interior angle of △ADB' }, { id: 'neither', text: 'Neither' }];
  beat('exterior-guess', {
    learn: 'To finish, we need $\\measuredangle 2 > \\measuredangle B$. In triangle ADB, is $\\angle 2$ an exterior angle, a remote interior angle or neither? Tap one of the three boxes.',
    teach: 'Tap exterior, remote interior or neither.',
    ask: 'Why is ∡2 > ∡B?',
    answer: '∠2 is an exterior angle of △ADB (it forms a linear pair with ∠ADB) and ∠B a remote interior angle, so ∡2 > ∡B (Exterior Angle Theorem).',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    const w = (S.opts = options(ctx, EXT_ITEMS));
    await ctx.play(cam(ctx, proofSpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.pf.a2.flash(), S.pf.b.flash()]));
    await ctx.play(triFlash([PF.A, PF.D, PF.B]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ext' });
    const SAY = {
      ext: 'Yes: $\\angle 2$ forms a linear pair with $\\angle ADB$, the triangle’s angle at D. So the Exterior Angle Theorem gives $\\measuredangle 2 > \\measuredangle B$.',
      rem: '$\\angle 2$ isn’t inside $\\triangle ADB$: it forms a linear pair with $\\angle ADB$. It’s an exterior angle, and $\\angle B$ a remote one: $\\measuredangle 2 > \\measuredangle B$.',
      neither: '$\\angle 2$ forms a linear pair with $\\angle ADB$, the angle of $\\triangle ADB$ at D: an exterior angle, with $\\angle B$ remote. So $\\measuredangle 2 > \\measuredangle B$.',
    };
    ctx.say(SAY[g], 'Exterior Angle Theorem: $\\measuredangle 2 > \\measuredangle B$.');
    await ctx.play(w.reveal('ext'));
    S.pf.adb = t.markAt('D', 'A', 'B', { color: K.muted, rpx: arcR(ctx, 0), fill: 0.12, width: 2, right: false });
    await ctx.play(S.pf.adb.show());
    await ctx.play(AnimGroup([S.pf.a2.flash(), S.pf.adb.flash()]));
    await ctx.play(AnimGroup([S.pf.a3.flash(), S.pf.b.flash()]));
    const m = note(ctx, 5, `${lv(mA('2'))} > ${pk(mA('B'))}`);
    await ctx.play(Write(m, { runTime: 0.8 }));
  });

  // ================================================================== 20. chain
  beat('chain', {
    learn: '$\\measuredangle CAB > \\measuredangle 2$ and $\\measuredangle 2 > \\measuredangle B$. The transitive property links them: $\\measuredangle CAB > \\measuredangle B$. The angle opposite the longer side is larger.',
    teach: 'Transitive: $\\measuredangle CAB > \\measuredangle B$.',
    ask: 'How does the proof finish?',
    answer: '∡CAB > ∡2 and ∡2 > ∡B, so ∡CAB > ∡B (transitive property).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, proofSpec(ctx), { runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(AnimGroup([Indicate(S.notes[4], { scale: 1.1 }), Indicate(S.notes[5], { scale: 1.1 })]));
    // transitive: the middle link ∡2 drops out of "∡CAB > ∡2", and the ∡B of "∡2 > ∡B" flies up into its place
    const m = await rewrite(ctx, 4, `${tl(mA('CAB'))} > ${pk(mA('B'))}`, { extra: [S.notes[5]], key: [['2', null], [null, 'B']] });
    // the last line now reads exactly like the goal: a blue frame marks it proved
    const ui = ctx.uiScale, b = m.box, h = S.nf.lh - 4, x0 = noteLeft(m) - 8 * ui;
    S.pf.done = W.rectMob([x0, b.at[1] - h / 2, b.w + 16 * ui, h], { stroke: K.truth, width: 2, z: 29 });
    await ctx.play(AnimGroup([Create(S.pf.done, { runTime: 0.8 }), Indicate(S.notes[1], { scale: 1.08 })]));
    await ctx.play(AnimGroup([S.pf.cab.flash(), S.pf.b.flash()]));
  });

  // ================================================================== 21. proof-table
  const PROOF_ROWS = () => [
    { id: 's1', s: `\\mathrm{CD} = ${pr(nm('CA'))}`, r: 'D placed on CB by the Ruler Postulate' },
    { id: 's2', s: `${lv(mA('1'))} = ${lv(mA('2'))}`, r: 'Isosceles Triangle Theorem (CA = CD)' },
    { id: 's3', s: `${tl(mA('CAB'))} = ${lv(mA('1'))} + ${mA('3')}`, r: 'Betweenness of Rays Theorem' },
    { id: 's4', s: `${tl(mA('CAB'))} > ${lv(mA('1'))}`, r: 'Whole greater than its part' },
    { id: 's5', s: `${tl(mA('CAB'))} > ${lv(mA('2'))}`, r: 'Substitution (steps 2 and 4)' },
    { id: 's6', s: `${lv(mA('2'))} > ${pk(mA('B'))}`, r: 'Exterior Angle Theorem, in △ADB' },
    { id: 's7', s: `${tl(mA('CAB'))} > ${pk(mA('B'))}`, r: 'Transitive property (steps 5 and 6)' },
  ];
  const GIVEN = 'Given: △ABC with BC > AC. Prove: ∡CAB > ∡B.';
  beat('proof-table', {
    learn: 'Here is the whole proof: an isosceles triangle inside, the whole and its part, then the Exterior Angle Theorem to finish.',
    teach: 'The proof, step by step.',
    ask: 'Give the steps of the proof and a reason for each.',
    answer: '1 CD = CA (Ruler Postulate). 2 ∡1 = ∡2 (Isosceles Triangle Theorem). 3 ∡CAB = ∡1 + ∡3 (Betweenness of Rays). 4 ∡CAB > ∡1 (whole greater than its part). 5 ∡CAB > ∡2 (substitution). 6 ∡2 > ∡B (Exterior Angle Theorem). 7 ∡CAB > ∡B (transitive).',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    // a phone has no room beside the table: the figure goes and the table takes the stage
    if (n) await wipe(ctx, 0.5); else await fadeAway(ctx, [S.notes, S.pf.done], 0.5);
    S.notes = [];
    const gsize = n ? 14 : 16, gw = n ? stageW(ctx) : Math.round(0.56 * ctx.size.w);
    const gh = W.measure(GIVEN, { size: gsize * ui, width: gw }).h;
    const gx = n ? centerX(ctx) : ctx.insets.left + 8 * ui + gw / 2;
    S.given = T(GIVEN, [gx, ctx.insets.top + 4 + gh / 2], { size: gsize, width: gw, color: K.muted });
    // the table sits under the given line: beside the figure on a wide stage; on a narrow one the figure fades and the table takes the stage
    const keep = ctx.scene.baseInsets;
    ctx.scene.baseInsets = Object.assign({}, keep, { top: keep.top + Math.ceil(gh + 10 * ui) });
    const p = (S.proof = W.proof(ctx.scene, PROOF_ROWS(), n ? { place: 'top', size: 16 } : { place: 'left', width: Math.round(0.56 * ctx.size.w), size: 15 }));
    ctx.scene.baseInsets = keep;
    if (n) {
      await ctx.play(Write(S.given, { runTime: 1 }));
    } else {
      const ins = { left: p.inset().left };
      await ctx.play(AnimGroup([cam(ctx, Object.assign({}, PROOF_BOX, { topPx: 26, botPx: 28, ins, maxS: 80 }), { runTime: 1 }), Write(S.given, { runTime: 1 })]));
    }
    await ctx.play(p.show({ from: 's1', upTo: 's7' }));
  });

  // ================================================================== 22. converse
  // the two statements, one above the other in the middle of the stage
  function boxSlots(ctx) {
    const gap = 18 * ctx.uiScale;
    const h1 = S.box1.h, h2 = S.box2 ? S.box2.h : stmtBox(ctx, THM2, 0).h;
    const total = h1 + gap + h2, top = midY(ctx) - total / 2;
    return [top + h1 / 2, top + h1 + gap + h2 / 2];
  }
  beat('converse', {
    learn: 'Swap the if and then parts to get its *converse*. It’s true too: the *Unequal Angles Theorem*. The longer side faces the larger angle.',
    teach: 'Its converse: Unequal Angles Theorem.',
    ask: 'State the Unequal Angles Theorem. How is it related to the Unequal Sides Theorem?',
    answer: 'If two angles of a triangle are unequal, the sides opposite them are unequal, and the longer side is opposite the larger angle. It is the converse: the if and then parts are swapped.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    S.box1 = stmtBox(ctx, THM1, midY(ctx), { color: K.muted });
    await ctx.play(FadeIn(S.box1.mobs, { runTime: 0.6 }));
    S.box2 = stmtBox(ctx, THM2, 0);
    const [y1, y2] = boxSlots(ctx);
    S.box2.st.cy = y2;
    await ctx.play(S.box1.moveTo(y1));
    await ctx.play(S.box2.show());
  });

  // ================================================================== 23. confess
  beat('confess', {
    learn: 'I have to confess: I called the converse true without proving it. A converse can be false, so this one needs its own proof.',
    teach: 'The converse needs its own proof.',
    ask: 'Does a theorem’s converse have to be true?',
    answer: 'No; a converse can be false, so it needs its own proof.',
  }, async (ctx) => {
    ctx.say();
    const b = S.box2, ui = ctx.uiScale;
    b.frame.style.dash = '6 5';
    await ctx.play(Indicate(b.txt, { scale: 1.03 }));
    S.proofQ = T('proof?', [centerX(ctx) + b.w / 2 - 30 * ui, b.st.cy + b.h / 2 + 14 * ui], { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(Write(S.proofQ, { runTime: 0.7 }));
  });

  // ================================================================== converse-idea: why not prove it straight, and what to try instead
  beat('converse-idea', {
    learn: 'The Unequal Sides Theorem only goes from sides to angles. So try each way the two sides could compare: which fits the unequal angles?',
    teach: 'Try each way the two sides could compare.',
    ask: 'Why can’t the Unequal Sides Theorem prove its converse straight away, and what can we try instead?',
    answer: 'It starts from sides, and the converse starts from angles. Instead, try each way the two sides could compare (longer, equal, shorter) and see which fits the given angles.',
  }, async (ctx) => {
    ctx.say();
    // the tool we have, in its gray frame, pulses; then a pause: no buttons, just a question
    const fp = S.box1.frame.pts, ring = new PathMob([...fp, fp[0]], { space: 'hud', stroke: K.text, width: 1.5, z: 29 });
    await ctx.play(AnimGroup([Indicate(S.box1.txt, { scale: 1.04, runTime: 0.9 }), ShowPassingFlash(ring, { color: K.text, strokeWidth: 3, runTime: 1.1, width: 0.4 })]));
    await ctx.wait(2.2);
    await ctx.play(Indicate(S.box2.txt, { scale: 1.03, runTime: 0.8 }));
  });

  // ================================================================== the converse figure: C slides along y = 3.4
  const CS = SD.CASES;
  // the notes: "Given" and "Prove" in the first two rows, the three cases under them (k = 2, 3, 4); on a phone each of
  // the first two rows spans the stage and the three cases share one row, each fitted to its third
  function casePos(ctx, k) {
    const f = S.nf;
    if (!ctx.narrow) return { at: f.at(k), align: 'left' };
    if (k < 2) return { at: [centerX(ctx), f.top + (k + 0.5) * f.lh], align: 'center', width: stageW(ctx) - 16 };
    const cw = stageW(ctx) / 3;
    return { at: [centerX(ctx) + (k - 3) * cw, f.top + 2.5 * f.lh], align: 'center', width: cw - 12 };
  }
  const caseIns = (ctx) => (ctx.narrow ? { top: 3 * S.nf.lh + 8 } : S.nf.ins);
  // on a phone the nav arrow and its "check" label sit over the right edge, so B's label gets a little more room
  const caseSpec = (ctx, ins) => Object.assign({}, PROOF_BOX, { x0: ctx.narrow ? -4.8 : PROOF_BOX.x0, x1: ctx.narrow ? 5.4 : PROOF_BOX.x1, topPx: 26, botPx: 28, ins: merge(caseIns(ctx), ins), maxS: 80 });

  // ================================================================== 24. three-cases
  const CASES = [['gt', '>'], ['eq', '='], ['lt', '<']];
  beat('three-cases', {
    learn: 'Given: the angle at A is larger than the angle at B. Prove ${\\mathrm{BC} > \\mathrm{AC}}$. By the three possibilities property, exactly one of these is true.',
    teach: 'Given: larger angle at A. Prove: ${\\mathrm{BC} > \\mathrm{AC}}$.',
    ask: 'What is given, what must be proved, and in which three ways can BC and AC compare?',
    answer: 'Given ∡CAB > ∡B; prove BC > AC. BC > AC, BC = AC or BC < AC: exactly one is true (three possibilities property).',
  }, async (ctx) => {
    await wipe(ctx, 0.5);
    ctx.say();
    S.nf = notesFrame(ctx);
    S.notes = [];
    const st = (S.cst = { x: CS.gt });
    const Cf = () => SD.caseC(st.x);
    camNow(ctx, caseSpec(ctx));
    const n = ctx.narrow;
    const t = (S.ct = CH5.tri(ctx.scene, [{ id: 'A', p: PF.A }, { id: 'B', p: PF.B }, { id: 'C', p: Cf }], { size: n ? 16 : 19, nameGap: 12, sides: { BC: { color: K.gold }, CA: { color: K.peri } } }));
    S.cv = {};
    S.cv.cab = t.markAt('A', 'C', 'B', { color: K.teal, rpx: arcR(ctx, 1), fill: 0.2, width: 2.5, right: false });
    S.cv.b = t.mark('B', { color: K.pink, rpx: arcR(ctx, 1), fill: 0.2, width: 2.5, right: false });
    await ctx.play(t.show());
    await ctx.play(LaggedStart([S.cv.cab.show(), S.cv.b.show()], { lagRatio: 0.5 }));
    const given = note(ctx, 0, `\\text{Given: }${tl(mA('CAB'))} > ${pk(mA('B'))}`, casePos(ctx, 0));
    await ctx.play(AnimGroup([Write(given, { runTime: 0.8 }), S.cv.cab.flash(), S.cv.b.flash()]));
    const goal = note(ctx, 1, `\\text{Prove: }${gd(nm('BC'))} > ${pr(nm('AC'))}`, casePos(ctx, 1));
    await ctx.play(AnimGroup([Write(goal, { runTime: 0.8 }), t.seg('B', 'C').flash(), t.seg('C', 'A').flash()]));
    const rows = CASES.map(([id, rel], i) => note(ctx, i + 2, `${gd(nm('BC'))} ${rel} ${pr(nm('AC'))}`, casePos(ctx, i + 2)));
    S.caseRows = rows;
    await ctx.play(LaggedStart(rows.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.5 }));
  });

  // ================================================================== 25. suppose: the indirect proof's assumption
  beat('suppose', {
    learn: 'Suppose ${\\mathrm{BC} > \\mathrm{AC}}$ is false. Then ${\\mathrm{BC} = \\mathrm{AC}}$ or ${\\mathrm{BC} < \\mathrm{AC}}$. We’ll show that each one leads to a contradiction.',
    teach: 'Suppose ${\\mathrm{BC} > \\mathrm{AC}}$ is false.',
    ask: 'With what assumption does this proof begin?',
    answer: 'That BC > AC is false; then BC = AC or BC < AC (three possibilities property).',
  }, async (ctx) => {
    ctx.say();
    const [gt, eq, lt] = S.caseRows;
    await ctx.play(Indicate(gt, { scale: 1.15 }));
    gt.setContent(tc(K.muted, `${nm('BC')} > ${nm('AC')}`));
    await ctx.wait(0.3);
    await ctx.play(LaggedStart([Indicate(eq, { scale: 1.15 }), Indicate(lt, { scale: 1.15 })], { lagRatio: 0.6 }));
  });

  // ================================================================== 26. equal-case
  beat('equal-case', {
    learn: 'If ${\\mathrm{BC} = \\mathrm{AC}}$, the triangle is isosceles, so the angles opposite those sides are equal. But the angle at A is given larger: a contradiction.',
    teach: '${\\mathrm{BC} = \\mathrm{AC}}$ is ruled out.',
    ask: 'Why can’t BC = AC?',
    answer: 'Then ∡CAB = ∡B (Isosceles Triangle Theorem), contradicting ∡CAB > ∡B.',
  }, async (ctx) => {
    ctx.say();
    const len = ctx.narrow ? 10 : 12, Cf = () => SD.caseC(S.cst.x);
    await ctx.play(Indicate(S.caseRows[1], { scale: 1.15 }));
    await ctx.play(glideX(S.cst, CS.eq, 1.8));
    S.cv.tk = [CH5.ticks(ctx.scene, Cf, PF.A, 1, { len }), CH5.ticks(ctx.scene, Cf, PF.B, 1, { len })];
    await ctx.play(LaggedStart(S.cv.tk.map((k) => k.show()), { lagRatio: 0.5 }));
    await ctx.play(recolor([S.cv.cab, S.cv.b], K.lav));
    await ctx.play(AnimGroup([S.cv.cab.flash(), S.cv.b.flash()]));
    await ctx.play(AnimGroup([Indicate(S.notes[0], { scale: 1.1 })]));
    S.cv.s1 = strike(ctx, S.caseRows[1]);
    await ctx.play(Create(S.cv.s1, { runTime: 0.6 }));
  });

  // ================================================================== 27. less-case
  const LESS_ITEMS = [
    { id: 'lt', text: '\\measuredangle CAB < \\measuredangle B', tex: true },
    { id: 'eq', text: '\\measuredangle CAB = \\measuredangle B', tex: true },
    { id: 'gt', text: '\\measuredangle CAB > \\measuredangle B', tex: true },
  ];
  beat('less-case', {
    learn: 'If ${\\mathrm{BC} < \\mathrm{AC}}$, what does the Unequal Sides Theorem say about the angles? Tap one of the three comparisons below.',
    teach: 'Tap the comparison ${\\mathrm{BC} < \\mathrm{AC}}$ gives.',
    ask: 'If BC < AC, what follows, and what does it contradict?',
    answer: '∡CAB < ∡B (Unequal Sides Theorem: the angle opposite the longer side AC is ∠B), contradicting ∡CAB > ∡B.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([...S.cv.tk.map((k) => k.hide()), recolor([S.cv.cab], K.teal), recolor([S.cv.b], K.pink)]));
    S.cv.tk = null;
    const w = (S.opts = options(ctx, LESS_ITEMS));
    await ctx.play(cam(ctx, caseSpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.8 }));
    // C stays where BC = AC while the question is asked: the picture must not show the answer before the tap
    await ctx.play(Indicate(S.caseRows[2], { scale: 1.15 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'lt' });
    const SAY = {
      lt: 'Yes. AC would be the longer side, so the angle opposite it, $\\angle B$, would be larger: $\\measuredangle CAB < \\measuredangle B$. Another contradiction.',
      gt: 'That’s what we were given, not what follows. If AC is longer, the angle opposite it, $\\angle B$, is larger: $\\measuredangle CAB < \\measuredangle B$.',
      eq: 'Equal angles come with equal sides. If AC is longer, the angle opposite it, $\\angle B$, is larger: $\\measuredangle CAB < \\measuredangle B$.',
    };
    ctx.say(SAY[g], '${\\mathrm{BC} < \\mathrm{AC}}$ is ruled out too.');
    // then C slides on until AC is the longer side, and the picture confirms it: ∠B grows past ∠CAB
    await ctx.play(AnimGroup([w.reveal('lt'), glideX(S.cst, CS.lt, 1.8)]));
    await ctx.play(AnimGroup([S.ct.seg('C', 'A').flash(), S.cv.b.flash()]));
    S.cv.s2 = strike(ctx, S.caseRows[2]);
    await ctx.play(Create(S.cv.s2, { runTime: 0.6 }));
  });

  // ================================================================== 28. only-one
  beat('only-one', {
    learn: 'Both ways for BC not to be longer contradict the given, so ${\\mathrm{BC} > \\mathrm{AC}}$. Suppose the opposite, reach a contradiction: an *indirect proof*.',
    teach: 'So ${\\mathrm{BC} > \\mathrm{AC}}$: an indirect proof.',
    ask: 'What do the two contradictions tell us, and what kind of proof is this?',
    answer: 'The supposition that BC > AC is false cannot hold, so BC > AC. Supposing the opposite and reaching a contradiction is an indirect proof.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, caseSpec(ctx), { runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(glideX(S.cst, CS.gt, 1.8));
    await fadeAway(ctx, [S.caseRows[1], S.caseRows[2], S.cv.s1, S.cv.s2], 0.6);
    S.caseRows[0].setContent(bl(`${nm('BC')} > ${nm('AC')}`));
    await ctx.play(Indicate(S.caseRows[0], { scale: 1.2 }));
    await ctx.play(AnimGroup([S.ct.seg('B', 'C').flash(), S.cv.cab.flash()]));
  });

  // ================================================================== 35. your-turn
  const RUM = SD.RUM;
  const RUM_ANGLES = `${mA('R')} = 50^{\\circ},\\ ${mA('U')} = 30^{\\circ},\\ ${mA('M')} = 100^{\\circ}`;
  const RUM_LINE = `\\triangle RUM:\\ ${RUM_ANGLES}`;
  // the problem's data at the top: one line on a wide stage; on a phone "△RUM" above the three angles, so they stay readable
  const rumRows = (ctx) => (ctx.narrow ? 2 : 1);
  const YT_ITEMS = [{ id: 'ru', text: 'RU' }, { id: 'um', text: 'UM' }, { id: 'rm', text: 'RM' }];
  beat('your-turn', {
    learn: 'Your turn: in triangle RUM, $\\measuredangle R = 50^\\circ$, $\\measuredangle U = 30^\\circ$ and $\\measuredangle M = 100^\\circ$. Which side must be the longest? Tap RU, UM or RM below.',
    teach: 'Tap the longest side: RU, UM or RM.',
    ask: 'Which side of △RUM is the longest? Which is the shortest?',
    answer: 'RU, opposite the largest angle ∠M; RM is the shortest, opposite the smallest angle ∠U.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, lh = lineH(ctx), top = ctx.insets.top + 6;
    const texs = ctx.narrow ? ['\\triangle RUM', RUM_ANGLES] : [RUM_LINE];
    S.rumLine = texs.map((x, k) => {
      let s = ctx.narrow ? 17 : 22;
      const wd = W.measure(x, { tex: true, size: s * ui }).w;
      if (wd > stageW(ctx)) s = s * stageW(ctx) / wd;
      return new Label(x, { space: 'hud', at: [centerX(ctx), top + (k + 0.5) * lh], size: s, color: K.text, z: 30 });
    });
    await ctx.play(LaggedStart(S.rumLine.map((m) => Write(m, { runTime: 1.1 })), { lagRatio: 0.5 }));
    const w = (S.opts = options(ctx, YT_ITEMS, { markWrong: true }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ru' });
    const SAY = {
      ru: 'Right. $\\angle M$ is the largest angle, and the side opposite it, the one without the letter M, is RU. So RU is the longest side.',
      rm: '$\\angle M$ is the largest, but RM touches M: it isn’t opposite it. The side opposite $\\angle M$ is the one without M: RU, the longest.',
      um: 'UM touches M, so it isn’t opposite $\\angle M$. The side opposite the largest angle is the one without the letter M: RU.',
    };
    ctx.say(SAY[g], 'RU: opposite the $100^\\circ$ angle.');
    await ctx.play(w.reveal('ru'));
    // the 100° angle the answer rests on pulses once
    await ctx.play(Indicate(S.rumLine[S.rumLine.length - 1], { scale: 1.08, runTime: 0.9 }));
  });

  // ================================================================== 36. your-turn-why
  const rumSpec = (ctx, ins) => ({ x0: -3.5, x1: 3.5, y0: -0.1, y1: 2.45, topPx: 30, botPx: 30, ins, maxS: 90 });
  beat('your-turn-why', {
    learn: 'By the Unequal Angles Theorem, RU (facing $100^\\circ$) is longest, RM (facing $30^\\circ$) shortest. With a $100^\\circ$ angle, RUM is an obtuse triangle.',
    teach: 'Longest RU, shortest RM; obtuse.',
    ask: 'Which side of △RUM is the shortest, and what kind of triangle is RUM?',
    answer: 'RM, opposite the smallest angle, ∠U (30°), by the Unequal Angles Theorem. ∡M = 100° is obtuse, so RUM is an obtuse triangle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const ins = { top: rumRows(ctx) * lineH(ctx) + 10 };
    camNow(ctx, rumSpec(ctx, ins));
    const n = ctx.narrow, lz = n ? 14 : 16;
    const t = (S.rt = CH5.tri(ctx.scene, [{ id: 'R', p: RUM.R }, { id: 'U', p: RUM.U }, { id: 'M', p: RUM.M }], { size: n ? 16 : 19, nameGap: 12 }));
    const r = n ? 24 : 32;
    S.ra = {
      R: t.mark('R', { color: K.text, rpx: r, fill: 0.12, label: '50^{\\circ}', size: lz, labelGap: 6, right: false }),
      U: t.mark('U', { color: K.text, rpx: r, fill: 0.12, label: '30^{\\circ}', size: lz, labelGap: 6, right: false }),
      M: t.mark('M', { color: K.text, rpx: r - 4, fill: 0.12, label: '100^{\\circ}', size: lz, labelGap: 6, right: false }),
    };
    await ctx.play(t.show());
    await ctx.play(LaggedStart(['R', 'U', 'M'].map((v) => S.ra[v].show()), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([t.seg('R', 'U').flash(), S.ra.M.flash()]));
    await ctx.play(AnimGroup([t.seg('R', 'M').flash(), S.ra.U.flash()]));
    await ctx.play(S.ra.M.flash()); // the obtuse angle
  });

  // ================================================================== 37. resolve
  beat('resolve', {
    learn: 'Back to the portrait from above. Near edge B, EA is the longer line of sight, so the Unequal Sides Theorem says $\\angle B$ must be larger.',
    teach: 'Near edge B: EA is longer, so $\\measuredangle B > \\measuredangle A$.',
    ask: 'Seen from near edge B, which angle is larger, and why must it be?',
    answer: '∠B, because it is opposite the longer side, EA (Unequal Sides Theorem).',
  }, async (ctx) => {
    await wipe(ctx);
    // back to the portrait's triangle EAB: its colors return to the words
    ctx.tint([...drop(PROOF_TINT), ...OVER_SIDES, ...OVER_ANGLES]);
    ctx.say();
    const ov = await overheadAgain(ctx, OV.near);
    await ctx.play(AnimGroup([ov.EA.flash(), Indicate(ov.read.EA, { scale: 1.15 })]));
    await ctx.play(AnimGroup([ov.arcB.flash(), Indicate(ov.read.B, { scale: 1.15 })]));
  });

  // ================================================================== 38. resolve-view: the portrait again, from that spot
  beat('resolve-view', {
    learn: 'Stand there, near edge B, and look at the picture: the stretch disappears and the king’s face looks normal, as the painter planned.',
    teach: 'From near edge B, the face looks normal.',
    ask: 'From where was the king’s portrait meant to be seen?',
    answer: 'From close to its edge, where the lines of sight are very unequal (EA much longer than EB) and the stretched face looks normal.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const st = (S.port = { t: 0 });
    S.portParts = FIG.portrait(ctx, st);
    camNow(ctx, PORT_FRONT);
    await ctx.play(LaggedStart(S.portParts.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.12 }));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([
      new Anim({ runTime: 2.6 }, { update: (a) => { st.t = a; }, finish: () => { st.t = 1; } }),
      cam(ctx, PORT_EDGE, { runTime: 2.6 }),
    ]));
  });

  // ================================================================== 39. takeaway
  const KEEP = [
    'The side opposite an angle is the side that doesn’t touch its corner; it is named by the other two letters.',
    'Unequal Sides Theorem: if two sides of a triangle are unequal, the larger angle is opposite the longer side.',
    'Unequal Angles Theorem: if two angles of a triangle are unequal, the longer side is opposite the larger angle.',
    'So the longest side faces the largest angle, and the shortest side faces the smallest.',
    'Equal sides have equal opposite angles (Isosceles Triangle Theorem).',
  ];
  beat('takeaway', {
    learn: 'Keep this: in any triangle, sides and angles line up in the same order. To find the longest side, look across from the largest angle.',
    teach: 'What to keep from this lesson.',
    ask: 'What links a triangle’s sides and angles?',
    answer: 'The larger of two angles is opposite the longer of two sides, and the reverse; equal sides face equal angles.',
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

  // ================================================================== 40. teaser
  beat('teaser', {
    learn: 'Next: a frog jumps 4 feet, turns, then jumps 6 feet. Could it land 8 feet from where it started? 12 feet?',
    teach: 'Next: The Triangle Inequality Theorem.',
    ask: 'After jumps of 4 feet and 6 feet, could the frog land 8 feet from where it started? 12 feet?',
    answer: 'Open; the next lesson shows that 8 feet is possible and 12 feet is not: without a turn the frog lands 10 feet away, and with one it lands less than 10 feet away.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const P0 = [-5, 0], P1 = [-1, 0], a = 40 * Math.PI / 180, P2 = [P1[0] + 6 * Math.cos(a), P1[1] + 6 * Math.sin(a)];
    camNow(ctx, { x0: -6.4, x1: 5.0, y0: -0.85, y1: 4.9, topPx: 10, botPx: 34, maxS: 70 });
    const frog = FIG.frog(ctx, P0, 0.7, 0);
    await ctx.play(LaggedStart(frog.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.12 }));
    // a negative height bends each arch to the right of its jump, away from the start-to-landing line
    const h1 = FIG.hop(P0, P1, -0.8), h2 = FIG.hop(P1, P2, -1.0);
    const lz = ctx.narrow ? 15 : 17, out = [Math.sin(a), -Math.cos(a)];
    // each length a fixed number of pixels beyond its arch, whatever the zoom
    const px = ctx.uiScale / ctx.scene.cam.s, o1 = 0.8 + 14 * px, o2 = 1.0 + 24 * px;
    const l1 = new Label('4\\text{ ft}', { at: [(P0[0] + P1[0]) / 2, -o1], size: lz, color: K.text, z: 20 });
    const l2 = new Label('6\\text{ ft}', { at: [(P1[0] + P2[0]) / 2 + o2 * out[0], (P1[1] + P2[1]) / 2 + o2 * out[1]], size: lz, color: K.text, z: 20 });
    await ctx.play(AnimGroup([Create(h1, { runTime: 1 }), Write(l1, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Create(h2, { runTime: 1.2 }), Write(l2, { runTime: 0.6 })]));
    const land = FIG.frog(ctx, P2, 0.7, 40);
    await ctx.play(FadeIn(land, { runTime: 0.6 }));
    const d = Line(P0, P2, { stroke: K.muted, width: 1.8, dash: '6 5', z: 6 });
    const q = new Label('?', { at: [(P0[0] + P2[0]) / 2 - 0.35, (P0[1] + P2[1]) / 2 + 0.45], size: ctx.narrow ? 20 : 24, color: K.muted, z: 20 });
    await ctx.play(AnimGroup([Create(d, { runTime: 1 }), Write(q, { runTime: 0.6 })]));
  });

  root.LESSON = { title: 'Triangle Side and Angle Inequalities', beats };
})(window);
