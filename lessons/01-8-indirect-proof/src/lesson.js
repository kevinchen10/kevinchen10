// "Indirect Proof": the opening quote, then 41 beats, written for someone meeting proofs by contradiction for the first time:
// every object is drawn before it is named or asked about, one idea per caption, and the reason follows every reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// Colors: the supposition (the assumed opposite of what we want) is periwinkle in every proof; a hypothesis is teal and a
// conclusion gold; the contradiction is a white zigzag; the learner's guess is yellow and the truth blue; green and red
// only mean right and wrong. Statement truth is a lamp: white and filled for true, gray and hollow for false.
// The captions use the same colors (ctx.tint, set beat by beat with tints()): a phrase or letter drawn periwinkle, teal or
// gold on screen is that color in the words while its picture is up, never more than three tinted pieces in one caption.
// Before the doors proof supposes anything, two beats show why a direct chain has nowhere to start and ask how door A
// was ruled out, so the supposition arrives as the answer to a need. In the football proof the Bears' 18 becomes
// 7 + ? = 18 and then ? = 18 - 7 = 11 (TransformMatchingTex), and hops of 6 and 7 along a strip run through every mix.
// Each beat clears the stage itself (or keeps what it says it keeps), so replaying the beats up to any step rebuilds the same picture.
(function (root) {
  const { Text, Label, PathMob, Glyph, Create, Write, FadeIn, FadeOut, Transform, TransformMatchingTex, LaggedStart, AnimGroup, Succession, Indicate, Shift } = E;
  const FG = root.FIG, PZ = root.PUZ;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const fs = (ctx) => (ctx.narrow ? 15 : 18);
  // the free part of the stage in px, between the side zones and the caption and top bands
  function area(ctx) {
    const i = ctx.insets, w = ctx.size.w, h = ctx.size.h;
    return { x0: i.left + 8, x1: w - i.right - 8, y0: i.top + 6, y1: h - i.bottom - 6, cx: (i.left + w - i.right) / 2, w: w - i.left - i.right - 16 };
  }
  const live = (list) => list.flat(Infinity).filter(Boolean);
  const hide = (list) => { for (const m of live(list)) m.style.opacity = 0; };
  // fade out everything on the stage (a new scene begins)
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const measure = (ctx, s, size, width) => W.measure(s, { size: size * ctx.uiScale, width });
  const hud = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, color: K.text, size: 17, z: 30 }, o));
  const hline = (a, b, o = {}) => new PathMob([a, b], { space: 'hud', stroke: o.stroke || K.muted, width: o.width || 1.6, dash: o.dash || null, z: o.z ?? 29 });
  const hbox = (x0, y0, x1, y1, o = {}) => new PathMob(FG.rectPts(x0, y0, x1, y1), { space: 'hud', closed: true, stroke: o.stroke || K.muted, width: o.width || 1.6, dash: o.dash || null, z: o.z ?? 29 });
  const zig = (x0, x1, y, ctx, o = {}) => new PathMob(FG.zigPts(x0, x1, y, 6 * ctx.uiScale, o.teeth || 4), { space: 'hud', stroke: K.text, width: 2, z: 31 });
  const tick = (at, ctx, o = {}) => new Glyph(GLYPH.check, { at, space: 'hud', size: (o.size || 22), style: { stroke: K.text, width: 3 }, z: 31 });
  const settle = (ctx, anim) => { anim.begin(ctx.scene); anim.finish(); ctx.scene.render(); };
  const to = (m, props, runTime = 0.45) => Transform(m, props, { runTime });
  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the
  // rest off, so a caption is tinted only while its picture is up. The letters a and b are tinted only inside $...$.
  const TT = {
    supp: [['she is not in room B', K.suppose, 'text']],
    concl: [['she is in room B', K.b, 'text']],
    thm: [['the king’s rule', K.a, 'text'], ['the lady is in room B', K.b, 'text']],
    room: [['the lady is in room B', K.b, 'text']],
    ab: [['a', K.a, 'tex'], ['b', K.b, 'tex'], ['not b', K.suppose, 'text']],
    tailor: [['make the coat last', K.a, 'text'], ['sews the pants first', K.b, 'text'], ['sew the pants first', K.b, 'text']],
    bears: [['the Bears scored 18', K.suppose, 'text'], ['?', K.suppose, 'tex'], ['11', K.suppose]],
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...ALLT.filter(([p]) => !keep.has(p)).map(([p]) => [p, null]), ...on]);
  }

  // A colored sentence of wrapped words, placed with its top edge at at[1] (centered on at[0]).
  // parts: [[text, color], ...]; a part that starts without a space is glued to the word before it.
  function rich(ctx, parts, at, o = {}) {
    const ui = ctx.uiScale, size = o.size ?? fs(ctx), px = size * ui, width = o.width ?? area(ctx).w;
    const space = px * 0.3, lh = px * 1.45;
    const units = [];
    let cur = null;
    for (const [txt, color] of parts) {
      for (const piece of txt.match(/\s+|\S+/g) || []) {
        if (/^\s+$/.test(piece)) { cur = null; continue; }
        const tok = { text: piece, color, w: W.measure(piece, { size: px }).w };
        if (cur) cur.push(tok); else { cur = [tok]; units.push(cur); }
      }
    }
    const lines = [];
    let line = null;
    for (const u of units) {
      const uw = u.reduce((a, t) => a + t.w, 0);
      if (!line || line.w + space + uw > width) { line = { units: [], w: 0 }; lines.push(line); }
      line.w += (line.units.length ? space : 0) + uw;
      line.units.push(u);
    }
    const mobs = [], tokens = [];
    lines.forEach((ln, i) => {
      let x = at[0] - ln.w / 2;
      const yc = at[1] + i * lh + lh / 2;
      ln.units.forEach((u, k) => {
        if (k) x += space;
        for (const t of u) {
          const m = Text(t.text, { space: 'hud', at: [x + t.w / 2, yc], size, color: t.color, z: 30 });
          mobs.push(m); tokens.push({ mob: m, color: t.color });
          x += t.w;
        }
      });
    });
    const it = { mobs, tokens, h: lines.length * lh };
    it.show = () => LaggedStart(mobs.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: Math.min(0.3, 1.4 / Math.max(1, mobs.length)) });
    return it;
  }
  const heightRich = (ctx, parts, o) => rich(ctx, parts, [0, 0], o).h;

  // ---------------------------------------------------------------- the doors
  // the scene's geometry: wide stages get a low wall, phones a narrower and taller one (the drawing is width-limited there)
  const GEO_WIDE = { DOOR: { A: { cx: 3, w: 2.6, h: 3.8 }, B: { cx: 9, w: 2.6, h: 3.8 } }, wallW: 12, wallH: 5.2, region: [-0.4, -0.35, 12.4, 5.3], man: { at: [6, 1.3], h: 2.6 }, letterY: 4.5, courses: [1.1, 2.2, 3.3], top: 4.95 };
  const GEO_NARROW = { DOOR: { A: { cx: 2.3, w: 2.4, h: 4.6 }, B: { cx: 6.7, w: 2.4, h: 4.6 } }, wallW: 9, wallH: 6.6, region: [-0.3, -0.3, 9.3, 6.7], man: { at: [4.5, 1.6], h: 3.2 }, letterY: 5.65, courses: [1.3, 2.6, 3.9], top: 6.2 };
  const geoFor = (ctx) => (ctx.narrow ? GEO_NARROW : GEO_WIDE);
  const SIGN = { A: 'Sign A: a lady is in this room, and a tiger is in the other room.', B: 'Sign B: one of these rooms holds a lady, and one holds a tiger.' };
  const RULE = 'One sign is true. The other is false.';
  const VERDICT = { A: 'Both true: breaks the rule.', B: 'One true, one false: fits.' };
  const ROOMS = ['A', 'B'];

  function buildDoors(G) {
    const d = { frames: {}, leaves: {}, hits: {}, letters: {} };
    const x1 = G.wallW, gapsOf = () => { const ds = ROOMS.map((X) => G.DOOR[X]); return [[0, ds[0].cx - ds[0].w / 2], [ds[0].cx + ds[0].w / 2, ds[1].cx - ds[1].w / 2], [ds[1].cx + ds[1].w / 2, x1]]; };
    d.ground = [FG.line([G.region[0], 0], [G.region[2], 0], { stroke: K.muted, width: 1.6 })];
    d.wall = [FG.poly([[0, 0], [0, G.wallH], [x1, G.wallH], [x1, 0]], { stroke: K.text, width: 2.4 })];
    for (const y of G.courses) for (const [a, b] of gapsOf()) d.wall.push(FG.line([a, y], [b, y], { stroke: K.faint, width: 1.2, z: 1 }));
    d.wall.push(FG.line([0, G.top], [x1, G.top], { stroke: K.faint, width: 1.2, z: 1 }));
    for (const X of ROOMS) {
      const { cx, w, h } = G.DOOR[X];
      d.frames[X] = FG.poly(FG.archPts(cx, w, h), { stroke: K.text, width: 2.2, z: 6 });
      d.leaves[X] = [FG.poly(FG.leafPts(cx, w, h, 0.14, 0), { closed: true, stroke: K.text, width: 2, z: 7 }), FG.poly(FG.leafPts(cx, w, h, 0.42, 0), { closed: true, stroke: K.muted, width: 1.5, z: 7 })];
      d.letters[X] = Text(X, { at: [cx, G.letterY], size: 26, color: K.text, z: 8 });
      d.hits[X] = new PathMob(FG.rectPts(cx - w / 2 - 0.15, 0, cx + w / 2 + 0.15, h + 0.2), { closed: true, stroke: 'none', hit: 'all', z: 45, attrs: { 'data-door': X } });
    }
    d.man = art(FG.ART.man, { at: G.man.at, h: G.man.h });
    d.all = () => live([d.ground, d.wall, ROOMS.map((X) => [d.frames[X], d.leaves[X], d.letters[X]]), d.man]);
    return d;
  }
  // swing a door leaf open (1) or shut (0)
  const swing = (X, open, runTime = 0.7) => {
    const { cx, w, h } = S.geo.DOOR[X], d = S.d;
    return AnimGroup([Transform(d.leaves[X][0], { pts: FG.leafPts(cx, w, h, 0.14, open) }, { runTime }), Transform(d.leaves[X][1], { pts: FG.leafPts(cx, w, h, 0.42, open) }, { runTime })]);
  };

  // The layout of the door scene: a band of signs above the wall, the wall below it, sized so signs never overlap.
  // Returns px positions and the insets that make the camera keep the wall under the band.
  function doorLayout(ctx) {
    const base = ctx.insets, ui = ctx.uiScale, n = ctx.narrow, size = ctx.size;
    const PAD = 8;
    const availW = size.w - base.left - base.right - 2 * PAD, V = size.h - base.top - base.bottom - 2 * PAD;
    const REGION = S.geo.region;
    const rw = REGION[2] - REGION[0], rh = REGION[3] - REGION[1];
    const signFs = n ? 14 : 14.5, ruleSize = n ? 14 : 16, pad = 8 * ui, gap = 6 * ui;
    const cx = base.left + PAD + availW / 2;
    const ruleH = measure(ctx, RULE, ruleSize, availW).h, verdictH = 24 * ui, lampH = 22 * ui;
    let signW = Math.min(340 * ui, availW / 2 - 6), L = null;
    for (let it = 0; it < 8; it++) {
      const signH = Math.max(measure(ctx, SIGN.A, signFs, signW - 2 * pad).h, measure(ctx, SIGN.B, signFs, signW - 2 * pad).h) + 2 * pad;
      const band = ruleH + verdictH + signH + lampH + 3 * gap;
      const insTop = Math.ceil(band + 4 + 6);
      const s = Math.max(8, Math.min(availW / rw, (V - insTop) / rh));
      L = { s, band, signH, signW, ruleH, verdictH, lampH, gap, pad, signFs, ruleSize, insTop };
      const next = Math.min(340 * ui, (S.geo.DOOR.B.cx - S.geo.DOOR.A.cx) * s - 14 * ui);
      if (Math.abs(next - signW) < 0.5) break;
      signW = Math.max(90, next);
    }
    L.insBottom = Math.max(0, Math.floor(V - L.insTop - rh * L.s));
    // on phones the drawing is width-limited: center the band and the wall in the spare height
    const lift = n ? Math.floor(L.insBottom / 2) : 0;
    L.insTop += lift; L.insBottom -= lift;
    L.cx = cx; L.availW = availW;
    const f = ctx.scene.cam.fit(REGION, size, ctx.scene.fitOpts({ pad: PAD, insets: { top: L.insTop, bottom: L.insBottom } }));
    L.fit = f;
    L.xs = { A: f.ox + (S.geo.DOOR.A.cx - f.cx) * f.s, B: f.ox + (S.geo.DOOR.B.cx - f.cx) * f.s };
    L.top = base.top + 6 + lift;
    L.ruleY = L.top + L.ruleH / 2;
    L.verdictY = L.top + L.ruleH + gap + L.verdictH / 2;
    L.signTop = L.top + L.ruleH + L.verdictH + 2 * gap;
    L.lampY = L.signTop + L.signH + gap + L.lampH / 2;
    L.opts = { pad: PAD, insets: { top: L.insTop, bottom: L.insBottom } };
    return L;
  }
  const frameDoors = (ctx, L) => ctx.frameNow(S.geo.region, L.opts);

  // the king's rule, a verdict row, two signs and their truth lamps (all hud, positions from the layout)
  function buildSigns(ctx, L, truth = [null, null]) {
    const ui = ctx.uiScale, g = { frames: {}, texts: {}, lamps: {} };
    g.rule = hud(RULE, [L.cx, L.ruleY], { width: L.availW, size: L.ruleSize });
    for (const [k, X] of ROOMS.entries()) {
      const x = L.xs[X];
      g.frames[X] = hbox(x - L.signW / 2, L.signTop, x + L.signW / 2, L.signTop + L.signH, { stroke: K.text, width: 1.8 });
      g.texts[X] = hud(SIGN[X], [x, L.signTop + L.signH / 2], { width: L.signW - 2 * L.pad, size: L.signFs });
      g.lamps[X] = LG.truth(ctx.scene, [x - 30 * ui, L.lampY], truth[k], { space: 'hud', size: 14 });
    }
    // the verdict row: a zigzag and "both true", or a white tick and "one true, one false"; both start hidden
    const vs = L.ruleSize - 1;
    const wBoth = W.measure(VERDICT.A, { size: vs * ui }).w, wOne = W.measure(VERDICT.B, { size: vs * ui }).w;
    const zw = 34 * ui;
    g.zig = zig(L.cx - (wBoth + zw + 8 * ui) / 2, L.cx - (wBoth + zw + 8 * ui) / 2 + zw, L.verdictY, ctx);
    g.both = hud(VERDICT.A, [L.cx + (zw + 8 * ui) / 2, L.verdictY], { size: vs, color: K.text });
    const x0 = L.cx - (wOne + 24 * ui + 8 * ui) / 2;
    g.tick = tick([x0 + 12 * ui, L.verdictY], ctx, { size: 18 });
    g.one = hud(VERDICT.B, [x0 + 24 * ui + 8 * ui + wOne / 2, L.verdictY], { size: vs, color: K.text });
    g.verdict = { both: [g.zig, g.both], one: [g.tick, g.one] };
    hide([g.verdict.both, g.verdict.one]);
    ctx.scene.add(...live([g.verdict.both, g.verdict.one]));
    g.mobs = () => live([g.rule, ROOMS.map((X) => [g.frames[X], g.texts[X], g.lamps[X]]), g.verdict.both, g.verdict.one]);
    return g;
  }

  // an imagined lady and tiger, dashed, standing inside the open doorways
  const occupant = (kind, X) => {
    const { cx, w, h } = S.geo.DOOR[X], lh = h * 0.78, tg = w * 0.95;
    return kind === 'lady' ? art(FG.ART.lady, { at: [cx, lh / 2 + 0.05], h: lh, w: lh * 0.66, stroke: K.text, dash: '5 5', width: 1.8, z: 6 })
      : art(FG.ART.tiger, { at: [cx, tg * 0.48], h: tg, w: tg, stroke: K.text, dash: '5 5', width: 1.8, z: 6 });
  };
  // imagine the lady behind door X: both doors swing open, a dashed lady stands behind X and a dashed tiger behind the
  // other, the lamps show which signs would be true, and the verdict row says whether that fits the king's rule
  async function imagine(ctx, X) {
    const other = X === 'A' ? 'B' : 'A', g = S.sg;
    const truth = PZ.signs(X), both = PZ.trueCount(X) === 2;
    const gone = S.imagined || [];
    S.imagined = [...occupant('lady', X), ...occupant('tiger', other)];
    const anims = [swing('A', 1), swing('B', 1)];
    if (gone.length) anims.push(FadeOut(gone, { runTime: 0.35 }));
    await ctx.play(AnimGroup(anims));
    const ins = [FadeIn(S.imagined, { runTime: 0.5 }), g.lamps.A.set(truth.A), g.lamps.B.set(truth.B)];
    const show = both ? g.verdict.both : g.verdict.one, hideV = both ? g.verdict.one : g.verdict.both;
    ins.push(Transform(hideV, { opacity: 0 }, { runTime: 0.35 }), Transform(show, { opacity: 1 }, { runTime: 0.5 }));
    await ctx.play(AnimGroup(ins));
  }

  // 2 ------------------------------------------------------------------
  beat('doors', {
    learn: 'A king sends a young man to open door A or B. Each leads to its own room, A or B: one holds a lady he would marry, one a tiger.',
    teach: 'A king, two doors, a lady and a tiger.',
    ask: 'What happens if he picks the wrong door?',
    answer: 'He faces the tiger.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    await wipe(ctx, 0.5);
    S.geo = geoFor(ctx);
    const G = S.geo, d = (S.d = buildDoors(G));
    ctx.frameNow(G.region, { pad: 10 });
    // the man starts off to the left, then walks on
    const dx = -(G.DOOR.B.cx - G.DOOR.A.cx) * 0.75;
    await ctx.play(LaggedStart([Create(d.ground, { runTime: 0.6 }), Create(d.wall, { runTime: 1.1 }), Create(ROOMS.map((X) => d.frames[X]), { runTime: 0.9 }),
      Create(ROOMS.map((X) => d.leaves[X]), { runTime: 0.9 }), Write(ROOMS.map((X) => d.letters[X]), { runTime: 0.5 })], { lagRatio: 0.3 }));
    for (const m of d.man) { m.pts = m.pts.map(([x, y]) => [x + dx, y]); }
    await ctx.play(FadeIn(d.man, { runTime: 0.3 }));
    await ctx.play(Shift(d.man, [-dx, 0], { runTime: 1.5 }));
    // after Shift the points are where they should be; keep them there
  });

  // 3 ------------------------------------------------------------------
  // the band above the wall is laid out for the rule, the verdict row, both signs and their lamps at once; the signs come first
  beat('signs', {
    learn: 'To help him, the king hangs a sign over each door. Read the two signs: each says something about who is in the rooms.',
    teach: 'A sign over each door.',
    ask: 'What does each sign say?',
    answer: 'Sign A: the lady is behind A and the tiger behind B. Sign B: one of the two rooms has the lady, the other has the tiger.',
  }, async (ctx) => {
    ctx.say();
    const L = doorLayout(ctx);
    const g = (S.sg = buildSigns(ctx, L, [null, null]));
    S.L = L;
    await ctx.play(ctx.frame(S.geo.region, Object.assign({ runTime: 0.9 }, L.opts)));
    await ctx.play(LaggedStart([Create(g.frames.A, { runTime: 0.6 }), Write(g.texts.A, { runTime: 1.2 }), Create(g.frames.B, { runTime: 0.6 }), Write(g.texts.B, { runTime: 1.2 })], { lagRatio: 0.35 }));
  });

  beat('rule', {
    learn: 'Then the king adds a rule: one of the two signs is true, and the other is false. He doesn’t say which is which.',
    teach: 'The king’s rule: one true, one false.',
    ask: 'What do we know for certain?',
    answer: 'Exactly one sign is true.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.sg.rule, { runTime: 1.1 }));
    await ctx.play(Indicate(S.sg.rule, { scale: 1.08, runTime: 0.8 }));
  });

  beat('lamps', {
    learn: 'Under each sign, a small circle will show whether that sign is true or false. For now each shows a question mark: we don’t know yet.',
    teach: 'A circle under each sign: true, false or ?.',
    ask: 'Can both circles end up saying true?',
    answer: 'Not if the king’s rule holds: one sign must be false.',
  }, async (ctx) => {
    ctx.say();
    const g = S.sg;
    await ctx.play(FadeIn(ROOMS.map((X) => g.lamps[X]), { runTime: 0.6 }));
    await ctx.play(Indicate(ROOMS.map((X) => g.lamps[X]), { scale: 1.4, runTime: 0.9 }));
    await ctx.wait(0.8); // a moment to read before the next tap
  });

  // 4 ------------------------------------------------------------------
  beat('door-guess', {
    learn: 'Where is the lady? Tap the door you would open, then press the arrow on the right (it says “check”) to lock in your guess.',
    teach: 'Tap door A or B, then press the arrow.',
    ask: 'Which door did you pick, and why?',
    answer: 'Any reason is fine for now; the next step tests both doors.',
  }, async (ctx) => {
    ctx.say();
    const L = (S.L = doorLayout(ctx));
    frameDoors(ctx, L);
    const d = S.d;
    const w = (S.pickW = W.choice(ctx.scene, ROOMS.map((X) => ({ id: X, mob: d.frames[X], hit: d.hits[X], label: `door ${X}` }))));
    const pick = await ctx.ask(w, { default: 'B' });
    S.pick = pick;
    ctx.say('Your pick is framed in yellow. Hold that guess: before anyone opens a door, we test each door against the signs.', 'Guess marked. Now test both doors.');
    // a real tail after the guess: the picked door pulses (a beat that ended here would end inside the next tap's double-tap guard)
    await ctx.play(Indicate([d.frames[pick], d.letters[pick]], { scale: 1.08, runTime: 0.9 }));
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  // 5 ------------------------------------------------------------------
  beat('try-rooms', {
    learn: 'Tap door A to imagine the lady behind it (dashed outlines mean imagined). Watch the circles under the signs. Then tap door B.',
    teach: 'Tap door A, then door B; watch the signs.',
    ask: 'What goes wrong if the lady is in room A?',
    answer: 'Both signs are true, but the king said one is false.',
  }, async (ctx) => {
    ctx.say();
    const L = (S.L = doorLayout(ctx)), d = S.d, st = ctx.store;
    frameDoors(ctx, L);
    st.tried = st.tried || [];
    S.imagined = [];
    for (const X of ROOMS) { d.hits[X].set({ hit: 'all' }); d.hits[X].el.setAttribute('tabindex', 0); d.hits[X].el.style.cursor = 'pointer'; d.hits[X].el.setAttribute('aria-label', `imagine the lady in door ${X}`); }
    const tell = () => {
      try {
        if (st.tried.length >= 2) ctx.say('Lady in A makes both signs true, which breaks the rule. Lady in B makes exactly one true. Only B fits. Press the arrow.', 'Only door B fits. Press the arrow.');
        else if (st.tried.length === 1) ctx.say('The line under the king’s rule checks it: a zigzag means the rule is broken, a tick means it fits. Now tap the other door.', 'Now tap the other door.');
      } catch (e) { /* the beat changed */ }
    };
    let queue = Promise.resolve();
    const go = (X) => {
      queue = queue.then(async () => {
        if (!st.tried.includes(X)) st.tried.push(X);
        st.cur = X;
        tell();
        ctx.poke();
        await imagine(ctx, X);
        ctx.poke();
      }).catch(() => { /* the beat changed under the animation */ });
    };
    if (!ctx.rebuilding) for (const X of ROOMS) d.hits[X].el.addEventListener('click', () => go(X));
    if (st.cur && !ctx.rebuilding) { await imagine(ctx, st.cur); tell(); }
    await ctx.explore({ done: () => st.tried.length >= 2, progress: () => st.tried.length });
    // one press does it all: leaving the explore moves straight on to the next beat (a replay must not do this)
    if (ctx.rebuilding) return;
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // the reasons behind the lamps, one sign at a time (a replay of try-rooms leaves the doors shut and both lamps at "?")
  beat('sign-b', {
    learn: 'Why? Sign B just repeats the setup: one lady, one tiger. So it is true whichever room she is in.',
    teach: 'Sign B is true whatever the door.',
    ask: 'Why is sign B true whichever door hides the lady?',
    answer: 'It only repeats how the rooms are set up: a lady in one, a tiger in the other. That is so wherever she is.',
  }, async (ctx) => {
    ctx.say();
    const L = (S.L = doorLayout(ctx)), g = S.sg;
    frameDoors(ctx, L);
    await ctx.play(Indicate([g.frames.B, g.texts.B], { scale: 1.06, runTime: 0.9 }));
    await ctx.play(g.lamps.B.set(true));
    await ctx.wait(0.8); // a moment to read before the next tap
  });

  beat('sign-a', {
    learn: 'Sign A is true only if the lady is in room A. But then both signs would be true, and the rule allows just one. So door A is out.',
    teach: 'Lady in A: two true signs. Door A is out.',
    ask: 'When is sign A true?',
    answer: 'Only when the lady is behind door A. Then both signs are true, which the rule forbids.',
  }, async (ctx) => {
    ctx.say();
    const L = (S.L = doorLayout(ctx)), g = S.sg;
    frameDoors(ctx, L);
    await ctx.play(Indicate([g.frames.A, g.texts.A], { scale: 1.06, runTime: 0.9 }));
    await imagine(ctx, 'A');
    await ctx.play(Indicate(g.verdict.both, { scale: 1.15, runTime: 0.9 }));
  });

  // the need before the trick: a proof can't open doors, and the rule alone gives a direct chain nowhere to start
  beat('need', {
    learn: 'But a proof can’t look behind doors. A direct proof would chain on from the king’s rule, yet the rule never says which sign is false.',
    teach: 'No peeking: where can a proof start?',
    ask: 'Why can’t a direct proof just chain from the king’s rule to room B?',
    answer: 'The rule doesn’t say which sign is false, so it gives the chain nothing to start from.',
  }, async (ctx) => {
    ctx.say();
    const L = (S.L = doorLayout(ctx)), g = S.sg;
    frameDoors(ctx, L);
    // the imagined pair leaves, the doors shut, the lamps go back to "?" and the verdict row empties
    const gone = S.imagined || [];
    S.imagined = [];
    const out = [swing('A', 0), swing('B', 0), Transform(live([g.verdict.both, g.verdict.one]), { opacity: 0 }, { runTime: 0.4 }), g.lamps.A.set(null), g.lamps.B.set(null)];
    if (gone.length) out.push(FadeOut(gone, { runTime: 0.4 }));
    await ctx.play(AnimGroup(out));
    await ctx.play(Indicate(g.rule, { scale: 1.08, runTime: 0.9 }));
    await ctx.play(Indicate(ROOMS.map((X) => g.lamps[X]), { scale: 1.4, runTime: 0.9 }));
  });

  // the idea, as a question: how was door A ruled out without opening it? (a pause; the next beat answers)
  beat('idea', {
    learn: 'Yet we ruled out door A without looking behind it. How did we do that? Think back before you go on.',
    teach: 'Ask: how did we rule out door A?',
    ask: 'How did we rule out door A without looking behind it?',
    answer: 'We imagined the lady behind it and found that both signs would then be true, which breaks the king’s rule.',
  }, async (ctx) => {
    ctx.say();
    const L = (S.L = doorLayout(ctx)), d = S.d;
    frameDoors(ctx, L);
    await ctx.play(Indicate([d.frames.A, d.letters.A], { scale: 1.08, runTime: 1 }));
    await ctx.wait(2); // a pause to think
    await ctx.play(Indicate([d.frames.A, d.letters.A], { scale: 1.08, runTime: 0.9 }));
  });

  // ---------------------------------------------------------------- the chains
  const CH = {
    s1: { id: 's1', text: 'Suppose the lady is not in room B.', color: K.suppose },
    s2: { id: 's2', text: 'Then she is in room A.' },
    s3: { id: 's3', text: 'Then both signs are true.' },
    bad: { id: 'bad', text: 'This contradicts the rule: one sign is false.', plain: true, zig: true },
    s5: { id: 's5', text: 'So the lady is in room B.', color: K.b },
  };
  const chainSize = (ctx) => (ctx.narrow ? 15 : 17);
  // Strike out the supposition box. The chain's own strike is one line at mid-height; where the text wraps (phones) that line
  // runs between the text lines, so it is swapped for one white strike through each wrapped line.
  async function strikeSupposition(ctx, ch) {
    const before = new Set(ctx.scene.mobs);
    await ctx.play(ch.strike('s1'));
    if (!ctx.narrow) return;
    const ui = ctx.uiScale, size = chainSize(ctx), r = ch.box('s1'), width = r.w - 24 * ui;
    const lh = 1.25 * size * ui, px = size * ui;
    const lines = [];
    let cur = '';
    for (const wd of CH.s1.text.split(' ')) {
      const next = cur ? cur + ' ' + wd : wd;
      if (cur && W.measure(next, { size: px }).w > width) { lines.push(cur); cur = wd; } else cur = next;
    }
    lines.push(cur);
    if (lines.length < 2) return;
    const mid = ctx.scene.mobs.filter((m) => !before.has(m) && m instanceof PathMob);
    // the chain re-centers as boxes are added below, so each strike follows the box
    const strikes = lines.map((ln, i) => {
      const hw = W.measure(ln, { size: px }).w / 2 + 4;
      const m = new PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: '#FFFFFF', width: 2.5, z: 34 });
      m.addUpdater((mm) => { const b = ch.box('s1'), y = b.y + b.h / 2 - lines.length * lh / 2 + (i + 0.5) * lh, x = b.x + b.w / 2; mm.pts = [[x - hw, y], [x + hw, y]]; });
      return m;
    });
    await ctx.play(AnimGroup([FadeOut(mid, { runTime: 0.3 }), Create(strikes, { runTime: 0.4 })]));
  }

  // 6 ------------------------------------------------------------------
  // the proof of the doors, one link per beat: the supposition, where it leads, the contradiction, the conclusion, the name
  beat('suppose', {
    learn: 'We imagined her behind A, and the rule broke. A proof does that too: it takes “she is not in room B” as true for now, a *supposition*.',
    teach: 'The proof starts: suppose not B.',
    ask: 'Where does the proof start, and why there?',
    answer: 'With the opposite of what it wants to prove, “she is not in room B”, taken as true for now to see whether it breaks the rule.',
  }, async (ctx) => {
    tints(ctx, TT.supp); // the supposition box is periwinkle
    ctx.say();
    await wipe(ctx, 0.7);
    const ch = (S.chain = LG.chain(ctx.scene, [CH.s1, CH.s2, CH.s3], { layout: 'column', place: 'center', size: chainSize(ctx) }));
    await ctx.play(ch.show({ upTo: 's1' }));
    await ctx.wait(0.8); // a moment to read before the next tap
  });

  beat('then', {
    learn: 'Follow where it leads. If she isn’t in room B, she must be in room A, the only other room. Then both signs are true, as we saw.',
    teach: 'Then she is in A, and both signs are true.',
    ask: 'Why must she be in room A?',
    answer: 'There are only two rooms, and we supposed she is not in B.',
  }, async (ctx) => {
    tints(ctx, TT.supp);
    ctx.say();
    await ctx.play(S.chain.show({ upTo: 's2' }));
    await ctx.wait(0.3);
    await ctx.play(S.chain.show());
  });

  beat('contradict', {
    learn: 'That clashes with the king’s rule. Two claims that cannot both be true form a *contradiction*. The zigzag marks it, as before.',
    teach: 'A contradiction with the king’s rule.',
    ask: 'Which two claims clash?',
    answer: '“Both signs are true” and the king’s rule, which says one sign is false.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.chain.contradiction('s3', CH.bad.text));
    await ctx.wait(0.8); // a moment to read before the next tap
  });

  beat('conclude', {
    learn: 'Our supposition, “she is not in room B”, led to a contradiction, so it must be false. Strike it out: she is in room B.',
    teach: 'The supposition is false: she is in B.',
    ask: 'Why does the contradiction prove she is in room B?',
    answer: 'Supposing she was not in B led to the impossible, so that supposition is false, and she is in B.',
  }, async (ctx) => {
    tints(ctx, TT.supp, TT.concl); // the struck supposition is periwinkle, the new last box gold
    ctx.say();
    await strikeSupposition(ctx, S.chain);
    await ctx.play(S.chain.append(CH.s5));
    await ctx.wait(0.8); // a moment to read before the next tap
  });

  beat('indirect', {
    learn: 'This is an *indirect proof*: suppose the opposite, reach a contradiction, conclude. It reaches room B by ruling out the opposite.',
    teach: 'This is an indirect proof.',
    ask: 'What are the three steps of this proof?',
    answer: 'Suppose the opposite of what we want, follow it to a contradiction, then conclude that what we want is true.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain, pad = 5 * ctx.uiScale;
    // a frame glows around each of the three parts in turn, in that part's color
    for (const [id, color] of [['s1', K.suppose], ['_contradiction', K.text], ['s5', K.b]]) {
      const r = ch.box(id);
      const glow = hbox(r.x - pad, r.y - pad, r.x + r.w + pad, r.y + r.h + pad, { stroke: color, width: 3, z: 33 });
      await ctx.play(Create(glow, { runTime: 0.5 }));
      await ctx.play(FadeOut(glow, { runTime: 0.5 }));
    }
  });

  // 7 ------------------------------------------------------------------
  // a row of boxes joined by arrows (one arrow may be a zigzag); items: [{ parts: [[text, color], ...], zig?: true }]
  function flow(ctx, items, y, o = {}) {
    const ui = ctx.uiScale, A = area(ctx);
    let size = o.size ?? (ctx.narrow ? 17 : 24), pad, gap, boxes, total;
    for (let tries = 0; tries < 12; tries++) {
      const px = size * ui;
      pad = Math.max(5, px * 0.45); gap = Math.max(18 * ui, px * 1.1);
      const sg = px * 0.3; // a space between the words of one box
      boxes = items.map((it) => { const ws = it.parts.map(([s]) => W.measure(s, { size: px }).w); return { ws, sg, w: ws.reduce((a, b) => a + b, 0) + sg * (ws.length - 1) + 2 * pad, h: px * 1.25 + 2 * pad }; });
      total = boxes.reduce((a, b) => a + b.w, 0) + gap * (items.length - 1);
      if (total <= A.w || size <= 9) break;
      size -= 0.5;
    }
    const mobs = { boxes: [], texts: [], arrows: [], words: [] }, px = size * ui;
    let x = A.cx - total / 2;
    const H = Math.max(...boxes.map((b) => b.h));
    boxes.forEach((b, i) => {
      const x0 = x, x1 = x + b.w, cy = y + H / 2;
      mobs.boxes.push(hbox(x0, y, x1, y + H, { stroke: K.muted, width: 1.5 }));
      let tx = x0 + pad;
      items[i].parts.forEach(([s, c], k) => { if (k) tx += b.sg; const t = Text(s, { space: 'hud', at: [tx + b.ws[k] / 2, cy], size, color: c, z: 30 }); mobs.texts.push(t); mobs.words.push(t); tx += b.ws[k]; });
      if (i < items.length - 1) {
        const ax0 = x1 + 3 * ui, ax1 = x1 + gap - 3 * ui;
        if (items[i + 1].zig) mobs.arrows.push(zig(ax0, ax1, cy, ctx, { teeth: 3 }));
        else {
          const h = 6 * ui;
          mobs.arrows.push(new PathMob([[ax0, cy], [ax1, cy], [ax1 - h, cy - h * 0.7], [ax1, cy], [ax1 - h, cy + h * 0.7]], { space: 'hud', stroke: K.muted, width: 1.8, z: 31 }));
        }
      }
      x = x1 + gap;
    });
    mobs.H = H; mobs.size = size;
    mobs.all = live([mobs.boxes, mobs.texts, mobs.arrows]);
    mobs.show = () => LaggedStart(boxes.map((b, i) => AnimGroup([Create(mobs.boxes[i], { runTime: 0.5 }), Write(items[i].parts.map((_, k) => mobs.texts[boxesTextIndex(boxes, i) + k]), { runTime: 0.5 }), ...(mobs.arrows[i] ? [Create(mobs.arrows[i], { runTime: 0.5 })] : [])])), { lagRatio: 0.4 });
    function boxesTextIndex(bs, i) { let n = 0; for (let k = 0; k < i; k++) n += items[k].parts.length; return n; }
    return mobs;
  }
  const tg = (s) => [s, K.a], gd = (s) => [s, K.b], wt = (s) => [s, K.text], sp = (s) => [s, K.suppose];

  // the same boxes stacked in a column (a phone): returns the mobs and the width
  function flowCol(ctx, items, cx, y, size) {
    const ui = ctx.uiScale, px = size * ui, pad = Math.max(5, px * 0.45), gap = Math.max(22 * ui, px * 1.2), sg = px * 0.3;
    const boxes = items.map((it) => { const ws = it.parts.map(([s]) => W.measure(s, { size: px }).w); return { ws, w: ws.reduce((a, b) => a + b, 0) + sg * (ws.length - 1) + 2 * pad, h: px * 1.25 + 2 * pad }; });
    const W_ = Math.max(...boxes.map((b) => b.w));
    const out = { boxes: [], texts: [], arrows: [], words: [], w: W_ };
    let yy = y;
    boxes.forEach((b, i) => {
      out.boxes.push(hbox(cx - b.w / 2, yy, cx + b.w / 2, yy + b.h, { stroke: K.muted, width: 1.5 }));
      let tx = cx - (b.w - 2 * pad) / 2;
      items[i].parts.forEach(([s, c], k) => { if (k) tx += sg; const t = Text(s, { space: 'hud', at: [tx + b.ws[k] / 2, yy + b.h / 2], size, color: c, z: 30 }); out.texts.push(t); out.words.push(t); tx += b.ws[k]; });
      if (i < items.length - 1) {
        const ay0 = yy + b.h + 3 * ui, ay1 = yy + b.h + gap - 3 * ui, h = 6 * ui;
        if (items[i + 1].zig) out.arrows.push(new PathMob(FG.zigPts(ay0, ay1, cx, 5 * ui, 3).map(([a, bb]) => [bb, a]), { space: 'hud', stroke: K.text, width: 2, z: 31 }));
        else out.arrows.push(new PathMob([[cx, ay0], [cx, ay1], [cx - h * 0.7, ay1 - h], [cx, ay1], [cx + h * 0.7, ay1 - h]], { space: 'hud', stroke: K.muted, width: 1.8, z: 31 }));
      }
      yy += b.h + gap;
    });
    out.H = yy - gap - y;
    let n0 = 0;
    out.show = () => LaggedStart(boxes.map((b, i) => { const k0 = n0; n0 += items[i].parts.length; return AnimGroup([Create(out.boxes[i], { runTime: 0.5 }), Write(out.texts.slice(k0, k0 + items[i].parts.length), { runTime: 0.5 }), ...(out.arrows[i] ? [Create(out.arrows[i], { runTime: 0.5 })] : [])]); }), { lagRatio: 0.4 });
    return out;
  }

  // both rows are laid out at once (so neither moves when the other appears); 'direct' shows the first, 'pattern' the second
  function patternRows(ctx) {
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    const direct = [{ parts: [tg('a')] }, { parts: [wt('…')] }, { parts: [gd('b')] }];
    const indirect = [{ parts: [sp('not b')] }, { parts: [wt('…')] }, { parts: [wt('contradiction with'), tg('a')], zig: true }, { parts: [wt('so'), gd('b')] }];
    if (n) {
      // two columns side by side: direct on the left, indirect on the right
      const size = 17, probe = flowCol(ctx, indirect, 0, 0, size), probeD = flowCol(ctx, direct, 0, 0, size);
      const gapC = 26 * ui, total = probeD.w + gapC + probe.w;
      const xd = A.cx - total / 2 + probeD.w / 2, xi = A.cx - total / 2 + probeD.w + gapC + probe.w / 2;
      const y0 = A.y0 + 30 * ui + Math.max(0, (A.y1 - A.y0 - probe.H - 50 * ui) / 2);
      const cap = (s, x) => hud(s, [x, y0 - 16 * ui], { size: 15, color: K.muted });
      return [{ title: cap('direct proof', xd), row: flowCol(ctx, direct, xd, y0 + 4 * ui, size) }, { title: cap('indirect proof', xi), row: flowCol(ctx, indirect, xi, y0 + 4 * ui, size) }];
    }
    const lab = (s, y) => hud(s, [A.cx, y], { size: 18, color: K.muted });
    const mk = (title, items, y) => ({ title: lab(title, y), row: flow(ctx, items, y + 22 * ui) });
    const rowH = 96 * ui;
    const y1 = A.y0 + 14 * ui + (A.y1 - A.y0 - 2 * rowH) / 2;
    return [mk('direct proof', direct, y1), mk('indirect proof', indirect, y1 + rowH + 18 * ui)];
  }

  // 1b -----------------------------------------------------------------
  // once the method has a name, link it to the Latin in the opening quote
  beat('reductio', {
    learn: 'The quote’s Latin, *reductio ad absurdum* (“reducing to the absurd”), names this method: we pushed “not B” until it became absurd.',
    teach: 'Latin: reductio ad absurdum.',
    ask: 'What does reductio ad absurdum mean?',
    answer: 'Reducing to the absurd: we supposed the opposite of what we wanted and followed it until it was impossible.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx), cy = (A.y0 + A.y1) / 2;
    const t1 = hud('indirect proof', [A.cx, cy - 22 * ui], { size: n ? 30 : 42, width: A.w });
    const t2 = hud('Latin: reductio ad absurdum', [A.cx, cy + 22 * ui], { size: n ? 16 : 22, color: K.muted, width: A.w });
    await ctx.play(Write(t1, { runTime: 1 }));
    await ctx.play(FadeIn(t2, { runTime: 0.8 }));
  });

  // what the doors proof showed, as one "if..., then..." sentence, and then the letters a and b for its two parts
  const THM = [['If ', K.text], ['the king’s rule holds', K.a], [', then ', K.text], ['the lady is in room B', K.b], ['.', K.text]];
  const THM_KEYS = [[['a', K.a], [' = the if-part, the hypothesis', K.text]], [['b', K.b], [' = the then-part, the conclusion', K.text]]];
  function thmLayout(ctx) {
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    const size = n ? 19 : 26, ks = n ? 16 : 20, width = Math.min(A.w, 840 * ui), gap = 26 * ui;
    const h0 = heightRich(ctx, THM, { width, size }), hk = THM_KEYS.map((k) => heightRich(ctx, k, { width, size: ks }));
    const total = h0 + gap + hk[0] + hk[1] + 10 * ui;
    const y0 = A.y0 + Math.max(0, (A.y1 - A.y0 - total) / 2);
    return { A, size, ks, width, y0, yk: [y0 + h0 + gap, y0 + h0 + gap + hk[0] + 10 * ui] };
  }
  beat('doors-if', {
    learn: 'What we proved fits one sentence, a *theorem*: “If the king’s rule holds, then the lady is in room B.”',
    teach: 'The doors result as an if-then sentence.',
    ask: 'What did the doors proof show, as an if-then sentence?',
    answer: 'If the king’s rule holds (one sign true, one false), then the lady is in room B.',
  }, async (ctx) => {
    tints(ctx, TT.thm); // the if-part is teal, the then-part gold, in the sentence and in the words
    ctx.say();
    await wipe(ctx, 0.7);
    const T = thmLayout(ctx);
    S.thm = rich(ctx, THM, [T.A.cx, T.y0], { width: T.width, size: T.size });
    await ctx.play(S.thm.show());
    await ctx.wait(0.8); // a moment to read before the next tap
  });

  beat('letters', {
    learn: 'As before, its if-part is the *hypothesis* and its then-part the *conclusion*. Now write $a$ for the one and $b$ for the other.',
    teach: '$a$ is the if-part, $b$ the then-part.',
    ask: 'What do a and b stand for?',
    answer: 'a stands for the if-part (the hypothesis), b for the then-part (the conclusion). Here a is the king’s rule, b is “the lady is in room B”.',
  }, async (ctx) => {
    tints(ctx, TT.thm, TT.ab);
    ctx.say();
    const T = thmLayout(ctx);
    const keys = THM_KEYS.map((k, i) => rich(ctx, k, [T.A.cx, T.yk[i]], { width: T.width, size: T.ks }));
    const tok = (c) => S.thm.tokens.filter((t) => t.color === c).map((t) => t.mob);
    await ctx.play(AnimGroup([Indicate(tok(K.a), { scale: 1.15, runTime: 0.9 })]));
    await ctx.play(keys[0].show());
    await ctx.play(AnimGroup([Indicate(tok(K.b), { scale: 1.15, runTime: 0.9 })]));
    await ctx.play(keys[1].show());
  });

  beat('direct', {
    learn: 'Last lesson’s proofs were *direct*: to prove “if a, then b”, start from $a$ and chain straight to $b$, one step at a time.',
    teach: 'A direct proof: from $a$ straight to $b$.',
    ask: 'Where does a direct proof start, and where does it end?',
    answer: 'It starts from a, the hypothesis, and ends at b, the conclusion.',
  }, async (ctx) => {
    tints(ctx, TT.ab); // the rows show a, b and not b in their colors
    ctx.say();
    await wipe(ctx, 0.7);
    S.pat = patternRows(ctx);
    const p = S.pat[0];
    await ctx.play(AnimGroup([Write(p.title, { runTime: 0.5 }), p.row.show()]));
    await ctx.wait(0.8); // a moment to read before the next tap
  });

  beat('pattern', {
    learn: 'An indirect proof starts from *not b*, which denies the conclusion, and chains on until it clashes with something, like $a$.',
    teach: 'Indirect: from not b to a contradiction.',
    ask: 'What does an indirect proof assume first?',
    answer: 'The opposite of the conclusion it wants to prove.',
  }, async (ctx) => {
    ctx.say();
    const p = S.pat[1];
    await ctx.play(AnimGroup([Write(p.title, { runTime: 0.5 }), p.row.show()]));
    await ctx.wait(0.2);
    await ctx.play(Indicate(p.row.words[0], { scale: 1.3, runTime: 0.9 }));
  });

  // the indirect row's words: 0 "not b", 1 "…", 2 "contradiction with", 3 "a", 4 "so", 5 "b"
  beat('doors-ab', {
    learn: 'Back to the doors: not b was “she is not in room B”. It led to a clash with $a$, the king’s rule. So $b$ holds: room B.',
    teach: 'Doors: not b clashes with $a$, the rule.',
    ask: 'In the doors proof, what were a and b?',
    answer: 'a: the king’s rule (one sign true, one false). b: the lady is in room B.',
  }, async (ctx) => {
    ctx.say();
    const w = S.pat[1].row.words;
    await ctx.play(Indicate(w[0], { scale: 1.3, runTime: 0.9 }));
    await ctx.play(Indicate(w[3], { scale: 1.5, runTime: 0.9 }));
  });

  beat('so-b', {
    learn: 'So if $a$ is true, “not b” can’t be: they clash. Then $b$ is true. That proves “if a, then b”, just as a direct proof does.',
    teach: 'Both kinds prove “if a, then b”.',
    ask: 'Why does a contradiction with a prove b?',
    answer: 'If a is true, then not b is impossible, so b must be true.',
  }, async (ctx) => {
    ctx.say();
    const d = S.pat[0].row.words, w = S.pat[1].row.words;
    await ctx.play(Indicate([w[4], w[5]], { scale: 1.3, runTime: 0.9 }));
    await ctx.play(Indicate([d[0], d[2], w[3], w[5]], { scale: 1.3, runTime: 0.9 }));
  });

  // 9 ------------------------------------------------------------------
  beat('confess', {
    learn: 'Is it fair to suppose something that might be false? Yes: if it leads to the impossible, that proves it false.',
    teach: 'Why supposing the opposite is fair.',
    ask: 'Why is it fair to assume something we believe is false?',
    answer: 'We only assume it to show it leads to a contradiction; that proves it false, which proves the conclusion.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await wipe(ctx, 0.7);
    const ch = (S.chain = LG.chain(ctx.scene, [CH.s1, CH.s2, CH.s3, CH.bad, CH.s5], { layout: 'column', place: 'center', size: chainSize(ctx) }));
    await ctx.play(ch.show());
    await ctx.wait(0.3);
    // the periwinkle supposition glows, then is struck out
    const r = ch.box('s1'), pad = 5 * ctx.uiScale;
    const glow = hbox(r.x - pad, r.y - pad, r.x + r.w + pad, r.y + r.h + pad, { stroke: K.suppose, width: 3.5, z: 33 });
    await ctx.play(Create(glow, { runTime: 0.7 }));
    await ctx.play(Indicate(glow, { scale: 1.06, runTime: 0.9 }));
    await strikeSupposition(ctx, ch);
    await ctx.play(FadeOut(glow, { runTime: 0.6 }));
  });

  // 10 -----------------------------------------------------------------
  const TAILOR = [['If ', K.text], ['a tailor wants to make the coat last', K.a], [', ', K.text], ['he sews the pants first', K.b], ['.', K.text]];
  const TL = { region: [-5.6, -0.3, 5.6, 3.5] }, TL_NARROW = { region: [-4.2, -0.3, 4.2, 3.5] };
  const SUP = [['Suppose the tailor does not sew the pants first.', K.suppose]], KEEP = [['The tailor still wants to make the coat last.', K.a]];
  // the theorem at the top, the two lines of the proof's start under it (after the guess), the drawings below
  function tailorLayout(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const size = n ? 15 : 18, width = Math.min(A.w, 760 * ui), gap = 6 * ui;
    const thH = heightRich(ctx, TAILOR, { width, size });
    const h2 = heightRich(ctx, SUP, { width, size }), h3 = heightRich(ctx, KEEP, { width, size });
    return { A, size, width, gap, thH, h2, h3, region: (n ? TL_NARROW : TL).region,
      top1: Math.ceil(thH + 14 * ui), top2: Math.ceil(thH + h2 + h3 + 2 * gap + 18 * ui) };
  }

  beat('tailor', {
    learn: 'A *tailor* sews clothes. Here is a joke theorem about one: “If a tailor wants to make the coat last, he sews the pants first.”',
    teach: 'A theorem about a tailor.',
    ask: 'What does the theorem say?',
    answer: 'If a tailor wants to make the coat last, he sews the pants first.',
  }, async (ctx) => {
    tints(ctx, TT.tailor); // the theorem's if-part is teal and its then-part gold, on screen and in the words
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow, T = tailorLayout(ctx);
    const th = rich(ctx, TAILOR, [T.A.cx, T.A.y0 + 2], { width: T.width, size: T.size });
    ctx.frameNow(T.region, { insets: { top: T.top1 }, pad: 8 });
    const dxT = n ? 2.7 : 3.4;
    const tailor = art(FG.ART.tailor, { at: [-dxT, 1.6], h: 3.4 }), coat = art(FG.ART.coat, { at: [0, 1.55], h: 2.8 }), pants = art(FG.ART.pants, { at: [dxT, 1.5], h: 2.7, w: 2.2 });
    S.tl = { th, coat, pants };
    await ctx.play(th.show());
    await ctx.play(LaggedStart([Create(tailor, { runTime: 1 }), Create(coat, { runTime: 0.9 }), Create(pants, { runTime: 0.9 })], { lagRatio: 0.3 }));
  });

  beat('tailor-joke', {
    learn: 'The joke: “make the coat last” can mean sew it last, or make it wear well. Sew the pants first, and the coat comes last.',
    teach: 'The joke: the coat comes last.',
    ask: 'What is the joke?',
    answer: '“Make the coat last” can mean make it wear well, or make it at the end: sew the pants first and the coat comes last.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.tl.pants, { scale: 1.12, runTime: 0.9 }));
    await ctx.play(Indicate(S.tl.coat, { scale: 1.12, runTime: 0.9 }));
  });

  beat('parts', {
    learn: 'Like the doors theorem, it has a hypothesis, “make the coat last” (the if-part), and a conclusion, “sews the pants first”.',
    teach: 'The hypothesis and the conclusion.',
    ask: 'What is the hypothesis, and what is the conclusion?',
    answer: 'Hypothesis: a tailor wants to make the coat last. Conclusion: he sews the pants first.',
  }, async (ctx) => {
    ctx.say();
    const tok = (c) => S.tl.th.tokens.filter((t) => t.color === c).map((t) => t.mob);
    await ctx.play(Indicate(tok(K.a), { scale: 1.2, runTime: 1 }));
    await ctx.play(Indicate(tok(K.b), { scale: 1.2, runTime: 1 }));
  });

  beat('assume', {
    learn: 'To prove it indirectly, what does the proof suppose first? Tap one of the two lines below, then press the arrow.',
    teach: 'Tap the opening line, then the arrow.',
    ask: 'What is the supposition?',
    answer: 'Suppose the tailor does not sew the pants first: the opposite of the conclusion.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, T = tailorLayout(ctx), A = T.A, th = S.tl.th;
    const w = (S.opts = W.options(ctx.scene, [
      { id: 'not-want', text: 'Suppose the tailor doesn’t want to make the coat last.' },
      { id: 'not-pants', text: 'Suppose the tailor doesn’t sew the pants first.' },
    ], { size: n ? 15 : 17, markWrong: true }));
    await ctx.play(ctx.frame(T.region, { insets: Object.assign({ top: T.top1 }, w.inset()), pad: 8, runTime: 0.7 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'not-pants' });
    ctx.say(pick === 'not-pants' ? 'Yes: suppose the opposite of the conclusion. The hypothesis stays: he still wants to make the coat last.'
      : 'Not quite. That changes the if-part. Keep the if-part true and suppose the then-part is false.', 'Suppose the conclusion is false.');
    await ctx.play(w.reveal('not-pants'));
    const sup = rich(ctx, SUP, [A.cx, A.y0 + 2 + T.thH + T.gap + 4 * ui], { width: T.width, size: T.size });
    const keep = rich(ctx, KEEP, [A.cx, A.y0 + 2 + T.thH + T.gap + 4 * ui + T.h2 + T.gap], { width: T.width, size: T.size });
    await ctx.play(ctx.frame(T.region, { insets: Object.assign({ top: T.top2 }, w.inset()), pad: 8, runTime: 0.8 }));
    S.tl.sup = sup;
    await ctx.play(sup.show());
    await ctx.play(AnimGroup([Indicate(th.tokens.filter((t) => t.color === K.b).map((t) => t.mob), { scale: 1.25, runTime: 1 })]));
    await ctx.play(keep.show());
  });

  beat('tailor-stop', {
    learn: 'That is only step 1 of an indirect proof. Here we stop: this example is about what to suppose, not about finishing the proof.',
    teach: 'The tailor example is step 1 only.',
    ask: 'What did the tailor example show?',
    answer: 'Choosing the first line of an indirect proof: suppose the opposite of the conclusion and keep the hypothesis.',
  }, async (ctx) => {
    ctx.say();
    // the supposition, step 1, pulses once (a beat that ended at once would end inside the next tap's double-tap guard)
    await ctx.play(Indicate(S.tl.sup.mobs, { scale: 1.08, runTime: 0.9 }));
    await ctx.wait(1.2);
  });

  // ---------------------------------------------------------------- the football game
  const G = PZ.GAME;
  const STRIP_TO = 14;
  function footLayout(ctx) {
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const fsz = n ? Math.min(16, A.w / (14.8 * ui)) : 19;
    const unit = fsz * ui;
    const cw = [5.6 * unit, 4.2 * unit, 4.8 * unit];
    const bw = cw[0] + cw[1] + cw[2], rh = 1.9 * unit;
    const wide = !n;
    // wide: the scoreboard starts in the middle and slides left when the working appears on its right
    const gapC = 40 * ui, rw = wide ? Math.max(200 * ui, Math.min(470 * ui, A.w - bw - gapC)) : Math.min(A.w, 460 * ui);
    const xFinal = wide ? A.cx - (bw + gapC + rw) / 2 : A.cx - bw / 2;
    const x0 = wide ? A.cx - bw / 2 : xFinal;
    const y0 = A.y0 + 6 * ui;
    const L = { fsz, unit, cw, bw, rh, wide, x0, y0, dx: xFinal - x0 };
    L.rows = { head: y0 + rh / 2, half: y0 + rh * 1.5, fin: y0 + rh * 2.5 };
    L.boardBottom = y0 + rh * 3;
    L.colX = [x0 + cw[0] / 2, x0 + cw[0] + cw[1] / 2, x0 + cw[0] + cw[1] + cw[2] / 2];
    L.noteTop = L.boardBottom + 10 * ui;
    L.noteW = wide ? bw + 10 * ui : Math.min(A.w, 420 * ui);
    L.noteX = x0 + bw / 2;
    L.noteH = measure(ctx, NOTE, fsz - 1, L.noteW).h;
    L.rx0 = wide ? xFinal + bw + gapC : A.x0; L.rw = rw; L.rcx = L.rx0 + (wide ? rw / 2 : A.w / 2);
    L.rtop = wide ? y0 : L.noteTop + L.noteH + 16 * ui;
    return L;
  }
  const NOTE = 'In this game, second-half points come only 6 or 7 at a time.';
  const FOOT = ['Suppose the Bears scored 18.', 'But 6s and 7s can’t make 11.', 'So the Packers scored 18.'];
  // the Bears' 18 as an equation, then the 7 taken across: ? is their second-half points (periwinkle, like the ring at 11)
  const QM = `{\\textcolor{${K.suppose}}{?}}`; // braced: a bare ? is a closing symbol in TeX, which would squeeze the + before it
  const EQ_A = `7 + ${QM} = 18`, EQ_B = `${QM} = 18 - 7 = \\textcolor{${K.suppose}}{11}`;
  // the hops of the strip: one score from 0, then a second score from 6 or 7 (7 + 6 is the same total as 6 + 7)
  const HOPS = [[0, 6, '6'], [0, 7, '7'], [6, 12, '6 + 6 = 12'], [6, 13, '6 + 7 = 13'], [7, 14, '7 + 7 = 14']];

  // the scoreboard: a frame, the team names, the half-time row and the final row (still one cell), and the note under it
  function buildBoard(ctx) {
    const L = footLayout(ctx);
    const T = (s, at, o = {}) => hud(s, at, Object.assign({ size: L.fsz }, o));
    const frame = hbox(L.x0, L.y0, L.x0 + L.bw, L.y0 + L.rh * 3, { stroke: K.text, width: 1.8 });
    const hl = [hline([L.x0, L.y0 + L.rh], [L.x0 + L.bw, L.y0 + L.rh]), hline([L.x0, L.y0 + L.rh * 2], [L.x0 + L.bw, L.y0 + L.rh * 2]),
      hline([L.x0 + L.cw[0], L.y0], [L.x0 + L.cw[0], L.y0 + L.rh * 3]), hline([L.x0 + L.cw[0] + L.cw[1], L.y0], [L.x0 + L.cw[0] + L.cw[1], L.y0 + L.rh * 2])];
    const head = [T('Bears', [L.colX[1], L.rows.head]), T('Packers', [L.colX[2], L.rows.head])];
    const half = [T('Half-time', [L.x0 + L.cw[0] / 2, L.rows.half], { color: K.muted }), T(String(G.half.bears), [L.colX[1], L.rows.half]), T(String(G.half.packers), [L.colX[2], L.rows.half])];
    const finLab = T('Final', [L.x0 + L.cw[0] / 2, L.rows.fin], { color: K.muted });
    // KaTeX, so the 18 can later fly from here into the equation glyph by glyph
    const finBoth = new Label(`${G.final[0]}\\text{ to }${G.final[1]}`, { space: 'hud', at: [(L.colX[1] + L.colX[2]) / 2, L.rows.fin], size: L.fsz, color: K.text, z: 30 });
    const note = hud(NOTE, [L.noteX, L.noteTop + L.noteH / 2], { width: L.noteW, size: L.fsz - 1, color: K.muted });
    return { L, T, frame, hl, head, half, finLab, finBoth, note };
  }

  // where the working goes (right of the board on wide stages, under it on phones): the supposition, the equation,
  // the strip of second-half totals with room for the hops above it, then the contradiction and the conclusion
  function footWork(ctx, L) {
    const ui = ctx.uiScale, rw = L.rw, cx = L.rcx, W_ = {};
    let y = L.rtop;
    const h1 = measure(ctx, FOOT[0], L.fsz, rw).h;
    W_.l1Y = y + h1 / 2; y += h1 + 8 * ui;
    W_.eqSize = L.fsz + 2;
    const eqH = W.measure(EQ_B, { tex: true, size: W_.eqSize * ui }).h;
    W_.eqX = cx - W.measure(EQ_B, { tex: true, size: W_.eqSize * ui }).w / 2; // both rows share this left edge, so nothing re-centers
    W_.eqY = y + eqH / 2; y += eqH + 10 * ui;
    W_.labText = 'second-half points 6s and 7s can make';
    const labH = measure(ctx, W_.labText, L.fsz - 2, rw).h;
    W_.labY = y + labH / 2; y += labH + 4 * ui;
    W_.step = Math.min(30 * ui, rw / (STRIP_TO + 1)); W_.sx0 = cx - W_.step * STRIP_TO / 2;
    W_.dotR = Math.min(5 * ui, W_.step * 0.28); W_.numSize = Math.max(9, Math.min(14, 0.7 * W_.step / ui));
    W_.arcH = 22 * ui;
    W_.sy = y + W_.arcH + 6 * ui + W_.dotR;
    y = W_.sy + W_.dotR + 12 * ui + W_.numSize * ui * 0.7 + 12 * ui;
    W_.h2 = measure(ctx, FOOT[1], L.fsz, rw - 44 * ui).h;
    W_.l2Y = y + W_.h2 / 2; y += W_.h2 + 10 * ui;
    const h3 = measure(ctx, FOOT[2], L.fsz, rw).h;
    W_.l3Y = y + h3 / 2;
    W_.x = (v) => W_.sx0 + v * W_.step;
    return W_;
  }
  // a hop along the strip from total a to total b: an arc above the dots with an arrowhead at its end
  function hop(ctx, F, a, b) {
    const ui = ctx.uiScale, xa = F.x(a), xb = F.x(b), base = F.sy - F.dotR - 3 * ui, H = F.arcH * (a ? 1 : 0.7);
    const pts = [];
    for (let k = 0; k <= 24; k++) { const t = k / 24; pts.push([xa + (xb - xa) * t, base - H * 4 * t * (1 - t)]); }
    const e = pts[24], p = pts[22], ang = Math.atan2(e[1] - p[1], e[0] - p[0]), hh = 6 * ui;
    pts.push([e[0] - hh * Math.cos(ang - 0.5), e[1] - hh * Math.sin(ang - 0.5)], e, [e[0] - hh * Math.cos(ang + 0.5), e[1] - hh * Math.sin(ang + 0.5)]);
    return new PathMob(pts, { space: 'hud', stroke: K.text, width: 1.6, z: 31 });
  }

  beat('game', {
    learn: 'A football game: the Bears against the Packers. At half-time, the middle of the game, the Bears lead 7 to 6.',
    teach: 'Half-time: Bears 7, Packers 6.',
    ask: 'Who is ahead at half-time?',
    answer: 'The Bears, 7 to 6.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await wipe(ctx, 0.7);
    const B = (S.board = buildBoard(ctx));
    await ctx.play(AnimGroup([Create(B.frame, { runTime: 0.8 }), Create(B.hl, { runTime: 0.8 })]));
    await ctx.play(LaggedStart([Write(B.head, { runTime: 0.5 }), Write(B.half, { runTime: 0.7 })], { lagRatio: 0.35 }));
  });

  beat('scoring', {
    learn: 'In this game, second-half points come only 6 at a time (a touchdown) or 7 (a touchdown plus an extra point).',
    teach: 'Second half: points come 6 or 7 at a time.',
    ask: 'Could a team score exactly 8 points in the second half?',
    answer: 'No. Sixes and sevens make 6, 7, 12, 13, 14 and so on, but never 8.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.board.note, { runTime: 1.1 }));
    await ctx.wait(0.8); // a moment to read before the next tap
  });

  beat('your-turn', {
    learn: 'Your turn. It ends 18 to 13, but who got which? Tap “The Bears.” or “The Packers.” for the 18, then press the arrow.',
    teach: 'Your turn: tap a team, then the arrow.',
    ask: 'Who won, and how do you know?',
    answer: 'The Packers. Suppose the Bears scored 18; then they scored 11 in the second half, which no combination of 6s and 7s gives. So the Bears scored 13 (7 + 6) and the Packers 18 (6 + 6 + 6).',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'bears', text: 'The Bears.' }, { id: 'packers', text: 'The Packers.' }], { size: n ? 15 : 17, markWrong: true }));
    const { L, frame, hl, head, half, finLab, finBoth, note } = S.board;
    await ctx.play(AnimGroup([Write(finLab, { runTime: 0.5 }), Write(finBoth, { runTime: 0.9 })]));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'packers' });
    ctx.say(pick === 'packers' ? 'Right. Now prove it: an indirect proof shows the Bears can’t have scored 18.'
      : 'Not quite. The half-time lead tempts you. But Bears 18 needs 11 more after their 7, and 6s and 7s can’t make 11.', 'The Packers. Now prove it.');
    await ctx.play(w.reveal('packers'));
    // a real tail after the reveal: on wide stages the board slides left to make room for the proof; the final row pulses
    if (L.dx) await ctx.play(Shift(live([frame, hl, head, half, finLab, finBoth, note]), [L.dx, 0], { runTime: 0.9 }));
    await ctx.play(Indicate(finBoth, { scale: 1.15, runTime: 0.9 }));
  });

  // the supposition, then the Bears' 18 as an equation: the 7 flies in from the half-time row, the 18 from the final row
  beat('suppose-18', {
    learn: 'Now the proof. Suppose the Bears scored 18. Their 7 at half-time plus their second-half points, $?$, would make 18.',
    teach: 'Suppose Bears 18: $7 + {?} = 18$.',
    ask: 'What does the proof suppose, and why that?',
    answer: 'That the Bears scored 18: the opposite of what we want to prove. Then 7 + ? = 18, where ? is their second-half points.',
  }, async (ctx) => {
    tints(ctx, TT.bears);
    ctx.say();
    const B = S.board, L = B.L, F = (S.fw = footWork(ctx, L));
    await ctx.play(S.opts.hide()); // the two answers have done their job
    const l1 = hud(FOOT[0], [L.rcx, F.l1Y], { width: L.rw, size: L.fsz, color: K.suppose });
    const eqA = new Label(EQ_A, { space: 'hud', at: [F.eqX, F.eqY], align: 'left', size: F.eqSize, color: K.text, z: 30 });
    const blank = new Label('', { space: 'hud', at: [F.eqX, F.eqY], align: 'left', size: F.eqSize, color: K.text, z: 30 });
    S.foot = { l1, eqA };
    await ctx.play(Write(l1, { runTime: 1.1 }));
    await ctx.play(TransformMatchingTex(blank, eqA, { extra: [B.half[1], B.finBoth], runTime: 1.4 }));
  });

  // the 7 crosses to the other side: ? = 18 - 7 = 11
  beat('need-11', {
    learn: 'Take the 7 away from the 18: $? = 18 - 7 = 11$. The Bears would need exactly 11 points in the second half.',
    teach: 'So $? = 18 - 7 = 11$.',
    ask: 'How many second-half points would the Bears need for 18?',
    answer: '18 − 7 = 11.',
  }, async (ctx) => {
    ctx.say();
    const F = S.fw, f = S.foot;
    const eqB = new Label(EQ_B, { space: 'hud', at: [F.eqX, F.eqY], align: 'left', size: F.eqSize, color: K.text, z: 30 });
    f.eqB = eqB;
    await ctx.play(TransformMatchingTex(f.eqA, eqB, { runTime: 1.3 }));
    await ctx.play(Indicate(eqB, { scale: 1.12, runTime: 0.9 }));
  });

  // every mix of 6s and 7s, as hops along a strip of totals: one score lands on 6 or 7, two on 12 to 14; 11 is jumped over
  beat('eleven', {
    learn: 'Can 6s and 7s make 11? Watch: one score gives 6 or 7, too few. Two give 12, 13 or 14, too many. More scores only add more.',
    teach: 'Watch the hops: 6s and 7s skip 11.',
    ask: 'Why can’t the Bears have scored 18?',
    answer: 'They would need exactly 11 points in the second half, and no mix of 6s and 7s makes 11: one score is at most 7, two are at least 12.',
  }, async (ctx) => {
    ctx.say();
    const L = S.board.L, F = S.fw, ui = ctx.uiScale, cx = L.rcx;
    const lab = hud(F.labText, [cx, F.labY], { size: L.fsz - 2, color: K.muted, width: L.rw });
    const base = hline([F.x(0) - F.step * 0.4, F.sy], [F.x(STRIP_TO) + F.step * 0.4, F.sy], { stroke: K.faint, width: 1.5 });
    // hollow rings for every total; the ring at 11, the total the Bears would need, is dashed periwinkle
    const rings = [], fills = [], nums = [];
    for (let v = 0; v <= STRIP_TO; v++) {
      const need = v === 11, x = F.x(v);
      rings.push(new E.Dot([x, F.sy], { space: 'hud', r: need ? F.dotR * 1.25 : F.dotR, style: { fill: '#000000', stroke: need ? K.suppose : K.muted, width: need ? 2.2 : 1.5, dash: need ? '3 3' : null }, z: 31 }));
      fills.push(new E.Dot([x, F.sy], { space: 'hud', r: F.dotR, style: { fill: K.text, stroke: 'none', width: 0 }, z: 32 }));
      nums.push(Text(String(v), { space: 'hud', at: [x, F.sy + F.dotR + 12 * ui], size: F.numSize, color: need ? K.suppose : K.muted, z: 31 }));
    }
    const sum = hud(HOPS[0][2], [cx, F.l2Y], { size: L.fsz, color: K.text });
    Object.assign(S.foot, { rings, fills, nums, lab, base, sum });
    await ctx.play(AnimGroup([Create(base, { runTime: 0.5 }), Write(lab, { runTime: 0.8 })]));
    await ctx.play(LaggedStart([...rings.map((d) => FadeIn(d, { runTime: 0.3 })), ...nums.map((t) => FadeIn(t, { runTime: 0.3 }))], { lagRatio: 0.04 }));
    await ctx.play(FadeIn(fills[0], { runTime: 0.4 })); // 0: no points yet
    const made = new Set([0]);
    for (const [a, b, s] of HOPS) {
      sum.setContent(s);
      const anims = [Create(hop(ctx, F, a, b), { runTime: 0.55 })];
      if (!made.has(b)) { made.add(b); anims.push(Succession([E.Wait(0.4), FadeIn(fills[b], { runTime: 0.3 })])); } // the dot fills as the hop lands
      if (a === 0 && b === 6) anims.push(FadeIn(sum, { runTime: 0.3 }));
      else anims.push(Indicate(sum, { scale: 1.08, runTime: 0.5 }));
      await ctx.play(AnimGroup(anims));
    }
    await ctx.play(Indicate([rings[11], nums[11]], { scale: 1.8, runTime: 1 }));
  });

  // the contradiction and the conclusion; the scoreboard fills in
  beat('packers', {
    learn: 'So Bears 18 would need 11, which 6s and 7s can’t make: a contradiction. The supposition is false. The Packers scored 18.',
    teach: 'A contradiction: the Packers scored 18.',
    ask: 'What does the contradiction prove?',
    answer: 'That the supposition (the Bears scored 18) is false. So the Packers scored 18 and won, 18 to 13.',
  }, async (ctx) => {
    ctx.say();
    const B = S.board, L = B.L, F = S.fw, f = S.foot, ui = ctx.uiScale, cx = L.rcx, rw = L.rw;
    const tw = W.measure(FOOT[1], { size: L.fsz * ui }).w, lw = Math.min(tw, rw - 44 * ui);
    const l2 = hud(FOOT[1], [cx + 20 * ui, F.l2Y], { width: rw - 44 * ui, size: L.fsz });
    const zg = zig(cx + 20 * ui - lw / 2 - 40 * ui, cx + 20 * ui - lw / 2 - 8 * ui, F.l2Y, ctx, { teeth: 3 });
    const l3 = hud(FOOT[2], [cx, F.l3Y], { width: rw, size: L.fsz, color: K.b });
    await ctx.play(FadeOut(f.sum, { runTime: 0.4 }));
    await ctx.play(AnimGroup([Write(l2, { runTime: 1.1 }), Create(zg, { runTime: 0.8 })]));
    await ctx.play(Write(l3, { runTime: 1 }));
    // the scoreboard fills in: Bears 13, Packers 18, in the truth color; the final row's cell splits only now
    const f1 = B.T(String(G.final[1]), [L.colX[1] + L.dx, L.rows.fin], { color: K.truth }), f2 = B.T(String(G.final[0]), [L.colX[2] + L.dx, L.rows.fin], { color: K.truth });
    const xs = L.x0 + L.dx + L.cw[0] + L.cw[1];
    const finDiv = hline([xs, L.y0 + L.rh * 2], [xs, L.y0 + L.rh * 3]);
    await ctx.play(FadeOut(B.finBoth, { runTime: 0.4 }));
    await ctx.play(AnimGroup([Create(finDiv, { runTime: 0.4 }), LaggedStart([Write(f1, { runTime: 0.5 }), Write(f2, { runTime: 0.5 })], { lagRatio: 0.4 })]));
    Object.assign(f, { l2, zg, l3, f1, f2 });
  });

  beat('check-scores', {
    learn: 'Check the real scores. Bears: 7 at half-time + a touchdown (6) = 13. Packers: 6 + two touchdowns (6 + 6) = 18.',
    teach: 'Bears 7+6=13; Packers 6+6+6=18.',
    ask: 'Can the real scores be made from 6s and 7s?',
    answer: 'Yes. Bears 7 + 6 = 13. Packers 6 + 6 + 6 = 18.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(Indicate([S.foot.f1, S.foot.f2], { scale: 1.3, runTime: 0.9 }));
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  // 12 -----------------------------------------------------------------
  beat('resolve', {
    learn: 'Back to the doors. The old tale behind this puzzle never says which door he opened. The proof answers it: the lady is in room B.',
    teach: 'Back to the doors: the lady is in room B.',
    ask: 'Which sign is false?',
    answer: 'Sign A: it says the lady is in room A. Sign B is true.',
  }, async (ctx) => {
    tints(ctx, TT.room); // the proof's conclusion is gold on screen and in the words
    ctx.say();
    await wipe(ctx, 0.7);
    S.geo = geoFor(ctx);
    const G = S.geo, d = (S.d = buildDoors(G));
    const L = (S.L = doorLayout(ctx));
    frameDoors(ctx, L);
    const truth = PZ.signs('B');
    const g = (S.sg = buildSigns(ctx, L, [null, null]));
    // the learner's door keeps its yellow frame, the right door gets a blue one just outside
    const pick = S.pick || 'B';
    d.frames[pick].set({ stroke: K.guess, width: 2.6 });
    const bl = G.DOOR.B;
    const blue = FG.poly(FG.archPts(bl.cx, bl.w + 0.36, bl.h + 0.18), { stroke: K.truth, width: 2.6, z: 5 });
    const check = pick === 'B' ? W.mark([bl.cx + bl.w / 2 + 0.35, bl.h + 0.15], true, { dx: 6, dy: -6, mobOpts: { z: 53 } }) : null;
    S.verdictMarks = { blue, check };
    // the proof's own last line, in the conclusion's gold, where the verdict row was; no door is opened
    const concl = hud('So the lady is in room B.', [L.cx, L.verdictY], { size: L.ruleSize, color: K.b });
    await ctx.play(LaggedStart([Create(d.ground, { runTime: 0.4 }), Create(d.wall, { runTime: 0.7 }), Create(ROOMS.map((X) => d.frames[X]), { runTime: 0.5 }),
      Create(ROOMS.map((X) => d.leaves[X]), { runTime: 0.5 }), Write(ROOMS.map((X) => d.letters[X]), { runTime: 0.4 }), Create(d.man, { runTime: 0.6 })], { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([Write(g.rule, { runTime: 0.6 }), Create([g.frames.A, g.frames.B], { runTime: 0.5 }), Write([g.texts.A, g.texts.B], { runTime: 0.9 }), FadeIn(ROOMS.map((X) => g.lamps[X]), { runTime: 0.4 })], { lagRatio: 0.2 }));
    await ctx.wait(0.2);
    await ctx.play(Write(concl, { runTime: 1 }));
    await ctx.play(AnimGroup([g.lamps.A.set(truth.A), g.lamps.B.set(truth.B)]));
    await ctx.play(Indicate(concl, { scale: 1.1, runTime: 0.9 }));
  });

  // the frames come in their own step: blue is the true door, yellow the learner's guess
  beat('resolve-guess', {
    learn: 'The blue frame marks the right door, B. Yellow was your guess. The proof settled it without opening a door.',
    teach: 'Blue: the true door. Yellow: your guess.',
    ask: 'Did he need to see behind the doors to know?',
    answer: 'No. The proof settled it without opening a door.',
  }, async (ctx) => {
    const pick = S.pick || 'B';
    ctx.say(pick === 'B' ? 'You guessed B, and the proof agrees. The blue frame marks the true door; yellow was your guess.'
      : 'You guessed A, but the proof shows B. The blue frame marks the true door; yellow was your guess.', 'Blue: the true door. Yellow: your guess.');
    const { blue, check } = S.verdictMarks;
    await ctx.play(AnimGroup([Create(blue, { runTime: 0.8 }), ...(check ? [FadeIn(check, { runTime: 0.5 })] : [])]));
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  // what to keep: the three steps of every indirect proof in the lesson
  beat('takeaway', {
    learn: 'Three steps to keep. The doors proof and the football proof both followed them.',
    teach: 'The three steps of an indirect proof.',
    ask: 'What are the three steps of an indirect proof?',
    answer: 'Suppose the opposite of what you want to prove. Reason until you reach a contradiction. Conclude that the supposition is false, so what you wanted is true.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const size = n ? 17 : 22, width = Math.min(A.w, 720 * ui), gap = (n ? 22 : 20) * ui;
    const items = [
      [['1. ', K.muted], ['Suppose the opposite', K.suppose], [' of what you want to prove.', K.text]],
      [['2. ', K.muted], ['Reason step by step until you reach a ', K.text], ['contradiction', K.text], [': a clash with something you know.', K.text]],
      [['3. ', K.muted], ['So the supposition is false, and ', K.text], ['what you wanted is true', K.b], ['.', K.text]],
    ];
    const hs = items.map((it) => heightRich(ctx, it, { width, size }));
    const total = hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let y = A.y0 + Math.max(0, (A.y1 - A.y0 - total) / 2);
    const rows = items.map((it, k) => { const r = rich(ctx, it, [A.cx, y], { width, size }); y += hs[k] + gap; return r; });
    S.take = rows;
    for (const r of rows) await ctx.play(r.show());
  });

  // 13 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'Next: an Italian dictionary. It defines “sorprendere” (to surprise) as “meravigliare” (to amaze), and “meravigliare” as “sorprendere”.',
    teach: 'Next: A Deductive System.',
    ask: 'What is wrong with these two definitions?',
    answer: 'Each word is defined by the other, so the definitions go in a circle.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow, ui = ctx.uiScale, A = area(ctx);
    const fsz = n ? 16 : 24;
    const t = (s, x, y, c) => Text(s, { space: 'hud', at: [x, y], size: fsz, color: c || K.text, z: 30 });
    const wdef = W.measure('meravigliare', { size: fsz * ui }).w, wsor = W.measure('sorprendere', { size: fsz * ui }).w;
    // a polyline with softly rounded corners and an arrowhead at its end
    const route = (wp, r = 12 * ui) => {
      const pts = [wp[0]];
      for (let k = 1; k < wp.length - 1; k++) {
        const a = wp[k - 1], b = wp[k], c = wp[k + 1];
        const la = Math.hypot(b[0] - a[0], b[1] - a[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), rr = Math.min(r, la / 2, lc / 2);
        const p0 = [b[0] + (a[0] - b[0]) * rr / la, b[1] + (a[1] - b[1]) * rr / la], p1 = [b[0] + (c[0] - b[0]) * rr / lc, b[1] + (c[1] - b[1]) * rr / lc];
        for (let q = 0; q <= 6; q++) { const u = q / 6; pts.push([(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * b[0] + u * u * p1[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * b[1] + u * u * p1[1]]); }
      }
      pts.push(wp[wp.length - 1]);
      const e = pts[pts.length - 1], p = pts[pts.length - 2], ang = Math.atan2(e[1] - p[1], e[0] - p[0]), hh = 8 * ui;
      pts.push([e[0] - hh * Math.cos(ang - 0.5), e[1] - hh * Math.sin(ang - 0.5)], e, [e[0] - hh * Math.cos(ang + 0.5), e[1] - hh * Math.sin(ang + 0.5)]);
      return new PathMob(pts, { space: 'hud', stroke: K.text, width: 2.2, z: 31 });
    };
    const page = (xa, xb, ya, yb) => new PathMob([[xa + 12 * ui, ya], [xb - 12 * ui, ya], [xb, ya + 12 * ui], [xb, yb - 12 * ui], [xb - 12 * ui, yb], [xa + 12 * ui, yb], [xa, yb - 12 * ui], [xa, ya + 12 * ui]], { space: 'hud', closed: true, stroke: K.text, width: 2, z: 20 });
    let pages, hw, hd, hw2, hd2, rule, a1, a2;
    if (n) {
      // two full-width pages, one above the other, so the loop runs down the right side and back up the left
      const pwN = A.w - 44 * ui, gapP = 12 * ui, phN = Math.min(118 * ui, (A.y1 - A.y0 - gapP) / 2);
      const top0 = A.y0 + ((A.y1 - A.y0) - (2 * phN + gapP)) / 2 - 6 * ui;
      const xa = A.cx - pwN / 2, xb = A.cx + pwN / 2;
      const ys = [top0, top0 + phN + gapP];
      pages = [page(xa, xb, ys[0], ys[0] + phN), page(xa, xb, ys[1], ys[1] + phN)];
      const hy = (k) => ys[k] + phN * 0.3, dyy = (k) => ys[k] + phN * 0.72;
      hw = t('sorprendere', A.cx, hy(0)); hd = t('meravigliare', A.cx, dyy(0), K.muted);
      hw2 = t('meravigliare', A.cx, hy(1)); hd2 = t('sorprendere', A.cx, dyy(1), K.muted);
      rule = [0, 1].map((k) => hline([A.cx - pwN * 0.3, ys[k] + phN * 0.51], [A.cx + pwN * 0.3, ys[k] + phN * 0.51], { stroke: K.faint }));
      const xr = xb - 20 * ui, xl = xa + 20 * ui;
      a1 = route([[A.cx + wdef / 2 + 8 * ui, dyy(0)], [xr, dyy(0)], [xr, hy(1)], [A.cx + wdef / 2 + 10 * ui, hy(1)]]);
      a2 = route([[A.cx - wsor / 2 - 8 * ui, dyy(1)], [xl, dyy(1)], [xl, hy(0)], [A.cx - wsor / 2 - 10 * ui, hy(0)]]);
    } else {
      const pw = Math.min(310 * ui, (A.w - 12 * ui) / 2), ph = 160 * ui;
      const cy = A.y0 + (A.y1 - A.y0) / 2 - 16 * ui, x0 = A.cx - pw - 4 * ui, x1 = A.cx + pw + 4 * ui, y0 = cy - ph / 2, y1 = cy + ph / 2;
      // an open book: two pages meeting at a spine
      const left = new PathMob([[A.cx - 4 * ui, y0], [x0 + 14 * ui, y0 + 6 * ui], [x0, y0 + 14 * ui], [x0, y1], [x0 + 14 * ui, y1 - 8 * ui], [A.cx - 4 * ui, y1 - 2 * ui]], { space: 'hud', closed: true, stroke: K.text, width: 2, z: 20 });
      const right = new PathMob([[A.cx + 4 * ui, y0], [x1 - 14 * ui, y0 + 6 * ui], [x1, y0 + 14 * ui], [x1, y1], [x1 - 14 * ui, y1 - 8 * ui], [A.cx + 4 * ui, y1 - 2 * ui]], { space: 'hud', closed: true, stroke: K.text, width: 2, z: 20 });
      pages = [left, right];
      const lx = A.cx - pw / 2 - 2 * ui, rx = A.cx + pw / 2 + 2 * ui, dy = ph * 0.2;
      hw = t('sorprendere', lx, cy - dy); hd = t('meravigliare', lx, cy + dy, K.muted);
      hw2 = t('meravigliare', rx, cy - dy); hd2 = t('sorprendere', rx, cy + dy, K.muted);
      rule = [hline([lx - pw * 0.32, cy], [lx + pw * 0.32, cy], { stroke: K.faint }), hline([rx - pw * 0.32, cy], [rx + pw * 0.32, cy], { stroke: K.faint })];
      // the meaning on the left points to the headword on the right; the right's meaning goes back under the book and up the left page to where we began
      const xs = lx + wdef / 2 + 24 * ui;
      a1 = route([[lx + wdef / 2 + 8 * ui, cy + dy], [xs, cy + dy], [xs, cy - dy], [rx - wdef / 2 - 10 * ui, cy - dy]], 14 * ui);
      const xl = Math.max(x0 - 18 * ui, 6);
      a2 = route([[rx, cy + dy + 16 * ui], [rx, y1 + 16 * ui], [xl, y1 + 16 * ui], [xl, cy - dy], [lx - wsor / 2 - 10 * ui, cy - dy]]);
    }
    await ctx.play(LaggedStart([Create(pages, { runTime: 1 }), Write([hw, hw2], { runTime: 0.7 }), Create(rule, { runTime: 0.4 }), Write([hd, hd2], { runTime: 0.7 })], { lagRatio: 0.35 }));
    await ctx.play(Create(a1, { runTime: 0.9 }));
    await ctx.play(Create(a2, { runTime: 0.9 }));
  });

  beat('teaser-ask', {
    learn: 'Each word waits on the other, so we go in circles. Can every word be defined using other words?',
    teach: 'Can every word be defined?',
    ask: 'Can every word be defined using other words?',
    answer: 'Not without going in circles; the next lesson shows how geometry avoids it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  root.LESSON = { title: 'Indirect Proof', beats };
})(window);
