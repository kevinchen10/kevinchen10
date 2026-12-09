// "Proving Lines Parallel": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every line and angle is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (horizon) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors: the transversal lavender, corresponding pairs gold, alternate interior pairs pink, same-side interior pairs
// periwinkle, idle marks gray, the learner's guess yellow, the truth blue; green and red only mean right and wrong.
// Colors in the words: the line t is lavender in every caption (written $t$); an angle named in a caption takes the color its
// arc has on screen in that beat (tintAngles), and angles drawn white or gray stay white in the words.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6;
  const { tc } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (m) => m && m.scene;
  const call = (fn) => new Anim({ runTime: 0 }, { begin: fn });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function fadeAway(ctx, mobs, runTime = 0.5) {
    const list = [mobs].flat(Infinity).filter(live);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const grow = (b, p) => [b[0] - p, b[1] - p, b[2] + p, b[3] + p];
  const frameNow = (ctx, region, ins) => ctx.frameNow(region, { insets: ins || {}, pad: pad(ctx) });
  const frame = (ctx, region, ins, runTime = 1) => ctx.frame(region, { insets: ins || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hudText = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 17, color: K.white, z: 30 }, o));
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));

  // ---------------------------------------------------------------- the crossing figure
  function makeCross(ctx, o = {}) {
    const narrow = ctx.narrow;
    const X = CH6.cross(ctx.scene, Object.assign({
      A: FIG.A, B: FIG.B, t: FIG.T, h1: 0, h2: 0, box: FIG.box(narrow),
      colors: { t: K.lav },
    }, o, {
      // on a phone all three names sit at the lines' left (lower) ends: "t" at its top end would sit on "A", and the line names at
      // the right ends would meet the numbers at A
      nameAt: Object.assign(narrow ? { l1: 'start', l2: 'start', t: 'start' } : {}, o.nameAt || {}),
    }));
    // on a phone the two crossings are close together: the angle numbers sit nearer their arcs, so each stays by its own angle
    if (narrow) {
      const angle0 = X.angle;
      X.angle = (n) => { const a = angle0(n); if (!a.__gap) { a.__gap = true; a.set({ labelGap: 5 }); } return a; };
    }
    return X;
  }
  const crossRegion = (X, p = 0.15) => X.region(p);
  // the dots at A and B ride the crossings
  const ptDots = (X) => ['A', 'B'].map((k) => { const d = new Dot(X.st[k], { r: 4.5, z: 13 }); d.addUpdater((m) => { m.p = X.st[k]; }); return d; });
  // parallel marks near the left end of both lines (dotted while only claimed, solid once proved)
  const leftEnd = (L) => { const e = L.ends(); return e[0][0] <= e[1][0] ? e : [e[1], e[0]]; };
  // The marks on l1 and l2 are the lesson's own: a 19 px chevron, so a dotted one (round 2.5 px dots, 4 px apart) still reads as
  // an arrow at laptop and phone sizes. Each is centered on its point, `at` of the way along the line from its left end.
  const MARK_PX = 19;
  const pmarks = (ctx, X, dash, ids = ['l1', 'l2']) => ids.map((id) => {
    const sc = ctx.scene, at = ctx.narrow ? 0.24 : 0.2;
    // the proof's figure has no room left of B on a phone: there the marks sit at x = S.markX, between A's angles and C
    const geo = () => {
      const [p, q] = leftEnd(X.lines[id]), d = [q[0] - p[0], q[1] - p[1]], n = Math.hypot(d[0], d[1]) || 1, u = [d[0] / n, d[1] / n];
      const k = 0.44 * MARK_PX * (sc.uiScale || 1) / sc.cam.s, f = S.markX != null ? (S.markX - p[0]) / d[0] : at;
      return { u, tip: [p[0] + d[0] * f + k * u[0], p[1] + d[1] * f + k * u[1]] };
    };
    const m = W.chevron(() => geo().tip, () => geo().u, { len: MARK_PX, stroke: K.white, width: 2.5, z: 7, cap: 'round', join: 'round' });
    m.addUpdater((mm, s2) => { const u = s2.uiScale || 1; mm.style.dash = dash ? `${0.01 * u} ${4 * u}` : null; });
    return { mobs: [m], show: () => FadeIn(m, { runTime: 0.4 }), hide: () => FadeOut(m, { runTime: 0.4 }) };
  });
  // the proved marks come and go while each corollary is argued
  // the proved marks and the "ℓ₁ ∥ ℓ₂" label come and go while each corollary is argued (its conclusion is not on screen meanwhile)
  const marksOff = () => {
    const l = [...(S.marks || []).flatMap((m) => m.mobs), S.parLab].filter(live);
    S.marks = null; S.parLab = null;
    return l.length ? FadeOut(l, { runTime: 0.4 }) : Wait(0);
  };
  const marksOn = (ctx) => {
    S.marks = pmarks(ctx, S.X, false);
    S.parLab = parLabel(ctx);
    return AnimGroup([...S.marks.map((m) => m.show()), Write(S.parLab, { runTime: 0.6 })]);
  };
  // play an animation to its end at once (a figure swap that should not be seen)
  async function instantly(ctx, anim) {
    const was = ctx.scene.instant;
    ctx.scene.instant = true;
    try { await ctx.play(anim); } finally { ctx.scene.instant = was; }
  }
  // rows of notes at the top of the stage, centered; the figure is framed below them. Each row is laid out from its left edge,
  // so a row rewritten in place (TransformMatchingTex) can keep the old left edge and the symbols that stay do not slide
  const rowH = (ctx) => Math.round((ctx.narrow ? 28 : 32) * ctx.uiScale);
  const rowsInset = (ctx, n) => n * rowH(ctx) + 6;
  function topRow(ctx, s, i, left) {
    const cx = ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2, size = ctx.narrow ? 17 : 19;
    const x0 = left != null ? left : cx - W.measure(s, { tex: true, size: size * ctx.uiScale }).w / 2;
    const m = new Label(s, { space: 'hud', at: [x0, ctx.insets.top + 4 + rowH(ctx) * (i + 0.5)], align: 'left', size, z: 30 });
    m.left = x0;
    return m;
  }
  // rewrite a top row in place: the symbols that stay keep their places, the rest fade out or fly in from `extra` rows
  async function rewriteRow(ctx, from, s, i, o = {}) {
    const to = topRow(ctx, s, i, from.left);
    await ctx.play(TransformMatchingTex(from, to, { runTime: o.runTime || 1.3, extra: o.extra, key: o.key }));
    return to;
  }
  // the colors of the angle names in the words, for this beat on: map { n: color }; every other angle number stays white
  const tintAngles = (ctx, map = {}) => ctx.tint([1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => {
    const c = map[n] || null;
    return [[`∠${n}`, c, 'text'], [`∡${n}`, c, 'text'], [`\\angle ${n}`, c, 'tex'], [`\\measuredangle ${n}`, c, 'tex']];
  }));
  // a zigzag (the mark of a contradiction) from (x0, y) to (x1, y) in screen px, with teeth `amp` tall
  function zigPts(x0, x1, y, amp, teeth) {
    const pts = [[x0, y]];
    for (let j = 1; j < teeth * 2; j++) pts.push([x0 + (x1 - x0) * j / (teeth * 2), y + (j % 2 ? -amp : amp)]);
    pts.push([x1, y]);
    return pts;
  }
  // one white strike through each line of the card's "Suppose: ..." words (they wrap on a phone), read from the laid-out words
  function supposeStrikes(ctx, card) {
    const el = card.text && card.text.el;
    if (!el) return [];
    const leaves = [...el.querySelectorAll('span')].filter((e) => !e.children.length && e.textContent.replace(/[\s\u200b]/g, '').length);
    const i0 = leaves.findIndex((e) => e.textContent.trim() === 'Suppose:');
    if (i0 < 0) return [];
    const o = ctx.scene.svg.getBoundingClientRect(), ui = ctx.uiScale, rows = [];
    for (const e of leaves.slice(i0)) {
      const r = e.getBoundingClientRect();
      if (!r.width) continue;
      const cy = (r.top + r.bottom) / 2 - o.top;
      let row = rows.find((w) => Math.abs(w.cy - cy) < 8 * ui);
      if (!row) rows.push((row = { cy, x0: Infinity, x1: -Infinity }));
      row.x0 = Math.min(row.x0, r.left - o.left); row.x1 = Math.max(row.x1, r.right - o.left);
    }
    return rows.map((w) => new PathMob([[w.x0 - 1 * ui, w.cy], [w.x1 + 3 * ui, w.cy]], { space: 'hud', stroke: K.white, width: 2.5, z: 34 }));
  }
  // the four angles of one crossing, or all eight, in muted gray with their numbers
  const ALL = [1, 2, 3, 4, 5, 6, 7, 8];
  const grayAll = (X, ids = ALL) => X.angles({ ids, color: K.muted, label: 'number', lag: 0 });
  // the marks a pick left beside its arcs (the yellow ring and the check mark): faded before the next question
  const pickExtras = (w, n) => (w ? w.mobs.slice(n) : []);

  // ================================================================== horizon: the hook
  beat('horizon', {
    learn: 'In a B.C. comic strip, Peter stands between two straight lines (ours is a stand-in). Look ahead: far away, they seem to meet.',
    teach: 'Two lines run off to the horizon.',
    ask: 'What do the two lines seem to do far away?',
    answer: 'They seem to come together and meet at the horizon.',
  }, async (ctx) => {
    reset();
    ctx.say();
    frameNow(ctx, ctx.narrow ? FIG.LAND.narrowBox : FIG.LAND.box);
    const L = (S.land = FIG.land(ctx));
    await ctx.play(LaggedStart([
      AnimGroup([Create(L.horizon, { runTime: 1 }), LaggedStart(L.hatch.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.03 })]),
      AnimGroup([Create(L.left, { runTime: 1.4 }), Create(L.right, { runTime: 1.4 })]),
      FadeIn(L.person.body, { runTime: 0.8 }),
    ], { lagRatio: 0.45 }));
    ctx.scene.add(...L.person.face);
  });

  // ================================================================== behind: they seem to meet both ways
  beat('behind', {
    learn: 'Turn around, and they seem to meet behind you too. Yet these lines were laid out so that they never meet, anywhere.',
    teach: 'They seem to meet both ways.',
    ask: 'If the lines never meet, why do they seem to?',
    answer: 'Far-off things look smaller, so the gap between the lines looks narrower and narrower until it seems to vanish. The meeting is only how it looks.',
  }, async (ctx) => {
    ctx.say();
    const L = S.land;
    // the drawing turns: a quick sideways squeeze and expand; halfway round, the person faces us
    await ctx.play(new Anim({ runTime: 1.3, rateFunc: E.rate.linear }, {
      update: (a) => { L.squeeze(Math.max(0.03, Math.abs(Math.cos(Math.PI * a)))); L.person.setFront(a >= 0.5); },
      finish: () => { L.squeeze(1); L.person.setFront(true); },
    }));
    const ring = (S.vpRing = new Dot(FIG.LAND.vp, { r: 9, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 6 }));
    await ctx.play(FadeIn(ring, { runTime: 0.4 }));
    await ctx.play(Indicate(ring, { scale: 1.6, runTime: 0.8 }));
  });

  // ================================================================== above: the top view, a plane
  beat('above', {
    learn: 'Now look from above. The two lines lie in one flat surface, a *plane*. Each arrowhead means its line goes on forever.',
    teach: 'From above: two lines in one plane.',
    ask: 'What do the arrowheads on a line mean?',
    answer: 'The line goes on forever in that direction: a line has no ends.',
  }, async (ctx) => {
    ctx.say();
    const L = S.land, X = (S.X = makeCross(ctx)), box = FIG.box(ctx.narrow);
    const cam = frame(ctx, crossRegion(X), {}, 1.4);
    // the two lines swing flat: the left one becomes the top line, the right one the bottom line
    const from = [L.left.pts.map((p) => p.slice()), L.right.pts.map((p) => p.slice())];
    const to = [[[box[0], 1.6], [box[2], 1.6]], [[box[0], -1.6], [box[2], -1.6]]];
    const lerp = (a, b, t) => a + (b - a) * t;
    const P = L.person, at0 = P.at.slice();
    const morph = new Anim({ runTime: 1.4 }, {
      update: (a) => {
        [L.left, L.right].forEach((m, i) => { m.pts = from[i].map((p, j) => [lerp(p[0], to[i][j][0], a), lerp(p[1], to[i][j][1], a)]); });
        P.at = [lerp(at0[0], 0, a), lerp(at0[1], 0, a)]; P.k = lerp(1, 0.04, a); P.update();
      },
      finish: () => { L.left.pts = to[0]; L.right.pts = to[1]; P.at = [0, 0]; P.k = 0.04; P.update(); },
    });
    await ctx.play(AnimGroup([cam, morph, FadeOut([L.horizon, ...L.hatch, S.vpRing].filter(live), { runTime: 0.8 })]));
    // the person is now a dot between the lines; the lines get their arrowheads
    const dot = (S.walker = new Dot([0, 0], { r: 6, z: 12 }));
    ctx.scene.remove(...P.mobs, L.left, L.right);
    ctx.scene.add(dot, X.lines.l1.path, X.lines.l2.path);
    const heads = [...X.lines.l1.heads, ...X.lines.l2.heads];
    await ctx.play(FadeIn(heads, { runTime: 0.5 }));
    await ctx.play(Indicate(heads, { scale: 1.5, runTime: 0.8 }));
  });

  // ================================================================== names: l1 and l2
  beat('names', {
    learn: 'Call the top line ℓ₁ and the bottom line ℓ₂. Say “ell one” and “ell two”: the small number just tells the two lines apart.',
    teach: 'Lines ℓ₁ and ℓ₂.',
    ask: 'How are the two lines named, and how do you say the names?',
    answer: 'ℓ₁ (“ell one”) and ℓ₂ (“ell two”).',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    await ctx.play(LaggedStart([Write(X.lines.l1.label, { runTime: 0.6 }), Write(X.lines.l2.label, { runTime: 0.6 })], { lagRatio: 0.5 }));
    // the small numbers are what tell the names apart: each name pulses in turn
    await ctx.play(LaggedStart([X.lines.l1.label, X.lines.l2.label].map((m) => Indicate(m, { scale: 1.3, runTime: 0.6 })), { lagRatio: 0.6 }));
  });

  // ================================================================== parallel-def: the definition
  // on a laptop at the left between the lines; on a phone right of t (clear of the pick marks at angles 5 and 7, the walker's
  // path and the ring): in the crossing figure just above l2, in the proof's figure between the lines
  const PAR_LABEL = (ctx) => (ctx.narrow ? (S.markX != null ? [2.6, 0] : [2.8, -0.75]) : [FIG.box(false)[0] + 1.6, 0]);
  const parLabel = (ctx) => tex('\\ell_1 \\parallel \\ell_2', PAR_LABEL(ctx), { size: ctx.narrow ? 18 : 20 });
  beat('parallel-def', {
    learn: 'Recall from the lesson on parallel and perpendicular lines: lines in one plane that never meet are *parallel*. We write ℓ₁ ∥ ℓ₂.',
    teach: 'Parallel: one plane, never meet.',
    ask: 'What does it mean for two lines to be parallel?',
    answer: 'They lie in one plane and never meet (never intersect). In symbols: ℓ₁ ∥ ℓ₂.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    const card = (S.card = CH6.card(ctx, { name: 'Parallel lines', text: 'Two lines are parallel if they lie in one plane and never meet.' }));
    await ctx.play(AnimGroup([frame(ctx, crossRegion(X), { top: card.inset().top }, 0.8), card.show()]));
    S.parLab = parLabel(ctx);
    await ctx.play(Write(S.parLab, { runTime: 0.8 }));
  });

  // ================================================================== claim: dotted marks
  beat('claim', {
    learn: 'The small arrows partway along each line (not the arrowheads at the ends) mean “parallel”. Dotted: only a claim so far.',
    teach: 'Dotted: claimed, not checked.',
    ask: 'Why are the parallel marks dotted?',
    answer: 'The lines are only claimed to be parallel; nothing has shown yet that they never meet.',
  }, async (ctx) => {
    ctx.say();
    // the card goes, so the lines are drawn larger while the marks are introduced
    await ctx.play(AnimGroup([S.card.hide(), frame(ctx, crossRegion(S.X), {}, 0.8)]));
    S.marks = pmarks(ctx, S.X, true);
    await ctx.play(AnimGroup(S.marks.map((m) => m.show())));
    await ctx.play(Indicate(S.marks.flatMap((m) => m.mobs), { scale: 1.4, runTime: 0.8 }));
  });

  // ================================================================== walk: can a walk prove it?
  const WALK_SAY = {
    no: 'No. Lines have no end. Wherever you stop, they go on, and could still meet farther on. We need a test we can check in one place.',
    yes: 'A line has no end, so no walk finishes: the lines could meet beyond any stopping point. We need a test we can check in one place.',
  };
  beat('walk', {
    learn: 'Could you prove these two lines never meet by walking beside them, checking as you go? Tap Yes or No below.',
    teach: 'Tap Yes or No below.',
    ask: 'Could you prove two lines never meet by walking beside them and checking as you go?',
    answer: 'No: a line has no end, so the walk never finishes; the lines could always meet farther on.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X, box = FIG.box(ctx.narrow);
    await fadeAway(ctx, S.card.mobs);
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    await ctx.play(frame(ctx, crossRegion(X), { bottom: w.inset().bottom }, 0.8));
    // the dot walks right, leaving a dotted trail; the arrowheads on the right pulse: the lines go on
    const x1 = box[2] - (ctx.narrow ? 0.9 : 1.3);
    const trail = (S.trail = []);
    for (let x = 0.35; x < x1 - 0.1; x += ctx.narrow ? 0.3 : 0.4) trail.push(new Dot([x, 0], { r: 2, style: { fill: K.muted, stroke: 'none' }, z: 11 }));
    const dot = S.walker;
    await ctx.play(new Anim({ runTime: 2.2, rateFunc: E.rate.linear }, {
      update: (a) => { dot.p = [x1 * a, 0]; for (const d of trail) if (d.p[0] < dot.p[0] - 0.1 && !d.scene) ctx.scene.add(d); },
      finish: () => { dot.p = [x1, 0]; ctx.scene.add(...trail); },
    }));
    await ctx.play(Indicate([X.lines.l1.heads[1], X.lines.l2.heads[1], ...X.lines.l1.heads, ...X.lines.l2.heads].filter((v, i, a) => a.indexOf(v) === i), { scale: 1.6, runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    ctx.say(WALK_SAY[g], 'No walk can finish.');
    await ctx.play(w.reveal('no'));
    // a tail after the reveal: the walker stops, and the lines still go on past it
    await ctx.play(Indicate(S.walker, { scale: 1.8, runTime: 0.7 }));
    await ctx.play(Indicate([X.lines.l1.heads[1], X.lines.l2.heads[1]], { scale: 1.6, runTime: 0.7 }));
  });

  // ================================================================== one-place: what could be checked in one place?
  beat('one-place', {
    learn: 'The test must work in one place. Whether two lines meet depends on which way each runs. How could we compare that, right here?',
    teach: 'What could we check in one place?',
    ask: 'Whether two lines meet depends on which way each runs. What could we check in one place to compare that?',
    answer: 'Something we can measure right here: for instance, the angles a third line makes where it crosses each of them.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut([S.walker, ...S.trail].filter(live), { runTime: 0.5 }), frame(ctx, crossRegion(X), {}, 0.8)]));
    S.opts = null;
    // one place: a dashed gray ring round the middle of the strip, holding a short piece of each line
    const r = ctx.narrow ? 1.75 : 2.4, ring = Array.from({ length: 48 }, (_, i) => [r * Math.cos(2 * Math.PI * i / 48), r * Math.sin(2 * Math.PI * i / 48)]);
    S.spot = new PathMob(ring, { closed: true, stroke: K.muted, width: 1.5, dash: '6 5', z: 6 });
    await ctx.play(Create(S.spot, { runTime: 1 }));
    // which way does each line run? its two arrowheads pulse
    await ctx.play(Indicate([...X.lines.l1.heads, ...X.lines.l2.heads], { scale: 1.5, runTime: 0.8 }));
    await ctx.play(Indicate(S.spot, { scale: 1.06, runTime: 0.8 }));
  });

  // ================================================================== crossing: a third line
  beat('crossing', {
    learn: 'One way: draw a third line, $t$, across both, at A on ℓ₁ and B on ℓ₂. The angles it makes there show which way each line runs.',
    teach: 'A third line, $t$, crosses both.',
    ask: 'Where does the third line t cross ℓ₁ and ℓ₂, and why draw it?',
    answer: 'At A on ℓ₁ and at B on ℓ₂: two different points. The angles it makes there can be measured in one place, and they show which way each line runs.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    await ctx.play(X.lines.t.show({ runTime: 1 }));
    S.dots = ptDots(X);
    await ctx.play(AnimGroup([FadeIn(S.dots, { runTime: 0.4 }), X.show({ ids: ['names'] }), FadeOut([S.spot].filter(live), { runTime: 0.6 })]));
    S.spot = null;
  });

  // ================================================================== transversal: the word
  beat('transversal', {
    learn: 'A line that crosses two lines of one plane at two different points is called a *transversal*. So $t$ is a transversal of ℓ₁ and ℓ₂.',
    teach: '$t$ is a transversal.',
    ask: 'What is a transversal?',
    answer: 'A line that crosses two (or more) lines of one plane at different points. Here t crosses ℓ₁ at A and ℓ₂ at B.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    const card = (S.card = CH6.card(ctx, { name: 'Transversal', text: 'A line that crosses two lines of one plane at two different points.' }));
    await ctx.play(AnimGroup([frame(ctx, crossRegion(X), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(Indicate(S.dots[0], { scale: 2, runTime: 0.6 }));
    await ctx.play(Indicate(S.dots[1], { scale: 2, runTime: 0.6 }));
    const y = -2.75, x = FIG.B[0] + (y - FIG.B[1]) / Math.tan(FIG.T * FIG.RAD);
    S.tWord = Text('transversal', { at: [x + 0.3, y], align: 'left', size: ctx.narrow ? 15 : 17, color: K.lav, z: 14 });
    await ctx.play(Write(S.tWord, { runTime: 0.8 }));
  });

  // ================================================================== four-angles: the angles at A
  beat('four-angles', {
    learn: 'Where $t$ crosses ℓ₁, four angles open around A. Number them 1 top left, 2 top right, 3 bottom left, 4 bottom right.',
    teach: 'Four angles at A: ∠1 to ∠4.',
    ask: 'How many angles are there at A, and how are they numbered?',
    answer: 'Four: ∠1 top left, ∠2 top right, ∠3 bottom left, ∠4 bottom right.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([S.card.hide(), FadeOut([S.tWord].filter(live), { runTime: 0.5 }), frame(ctx, crossRegion(X), {}, 0.8)]));
    S.tWord = null;
    await ctx.play(X.angles({ ids: [1, 2, 3, 4], color: K.muted, label: 'number', lag: 0.6 }));
  });

  // ================================================================== eight-angles: the angles at B
  beat('eight-angles', {
    learn: 'Do the same at B: ∠5 to ∠8, in the same places. One transversal crossing two lines makes eight angles in all.',
    teach: 'Four more at B: ∠5 to ∠8.',
    ask: 'How many angles does one transversal make with two lines?',
    answer: 'Eight: ∠1 to ∠4 at A and ∠5 to ∠8 at B, numbered in the same places.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.X.angles({ ids: [5, 6, 7, 8], color: K.muted, label: 'number', lag: 0.6 }));
  });

  // ================================================================== interior: inside and outside the strip
  beat('interior', {
    learn: 'Angles 3, 4, 5 and 6 lie between the two lines: *interior* angles. Angles 1, 2, 7 and 8 lie outside the lines.',
    teach: 'Interior: 3, 4, 5, 6. Outside: 1, 2, 7, 8.',
    ask: 'Which of the eight angles are interior, and which lie outside the lines?',
    answer: 'Interior (between the lines): ∠3, ∠4, ∠5, ∠6. Outside the lines: ∠1, ∠2, ∠7, ∠8.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X, box = FIG.box(ctx.narrow);
    S.strip = new PathMob([[box[0], -1.6], [box[2], -1.6], [box[2], 1.6], [box[0], 1.6]], { closed: true, stroke: 'none', width: 0, z: 1, style: { fill: K.muted, fillOpacity: 0.16 } });
    await ctx.play(FadeIn(S.strip, { runTime: 0.6 }));
    const sz = ctx.narrow ? 15 : 17, x = box[0] + (ctx.narrow ? 0.25 : 0.5);
    // on a phone the words keep clear of the line names at the left ends and of the numbers 5 and 7
    const nw = ctx.narrow, word = (s, at, align, color) => Text(s, { at, align, size: sz, color, z: 14 });
    S.inWord = word('interior', [x, nw ? 0.75 : -0.55], 'left', K.white);
    S.outWords = [word('outside', [x, nw ? 2.95 : 2.45], 'left', K.muted), nw ? word('outside', [box[2] - 0.25, -2.6], 'right', K.muted) : word('outside', [x, -2.45], 'left', K.muted)];
    await ctx.play(AnimGroup([X.angles({ ids: [3, 4, 5, 6], color: K.white, label: 'number', lag: 0.15 }), Write(S.inWord, { runTime: 0.7 })]));
    await ctx.play(AnimGroup([LaggedStart([1, 2, 7, 8].map((n) => X.angle(n).flash()), { lagRatio: 0.15 }), LaggedStart(S.outWords.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.3 })]));
  });

  // ================================================================== corresponding: the same spot at each crossing
  beat('corresponding', {
    learn: '∠2 and ∠6 sit in the same spot at their crossings: above the line, right of $t$. A pair like this is called *corresponding* angles.',
    teach: '∠2 and ∠6: corresponding angles.',
    ask: 'What makes ∠2 and ∠6 corresponding angles?',
    answer: 'They are in the same position at the two crossings: above their line and to the right of t.',
  }, async (ctx) => {
    tintAngles(ctx, { 2: K.gold, 6: K.gold });
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([FadeOut([S.strip, S.inWord, ...S.outWords].filter(live), { runTime: 0.5 }), grayAll(X)]));
    await ctx.play(AnimGroup([X.color(2, K.gold), X.color(6, K.gold)]));
    // a gold copy of angle 2 slides down t from A and settles on angle 6
    const st = { s: 0 };
    const V = () => [FIG.A[0] + (FIG.B[0] - FIG.A[0]) * st.s, FIG.A[1] + (FIG.B[1] - FIG.A[1]) * st.s];
    const copy = (S.copy = AN.arc(ctx.scene, V, () => FIG.polar(V(), 1, 3), () => FIG.polar(V(), 1, FIG.T - 3), { dir: 'ccw', color: K.gold, rpx: ctx.narrow ? 26 : 30, fill: 0.25, label: '', z: 11 }));
    await ctx.play(copy.show());
    await ctx.play(new Anim({ runTime: 1.4 }, { update: (a) => { st.s = a; }, finish: () => { st.s = 1; } }));
    await ctx.play(FadeOut(copy, { runTime: 0.5 }));
  });

  // ================================================================== find-corresponding: the partner of angle 3
  const CORR_SAY = {
    7: '∠7: below its line and left of $t$, like ∠3. All four corresponding pairs: 1 and 5, 2 and 6, 3 and 7, 4 and 8.',
    6: '∠6 is above ℓ₂, but ∠3 is below ℓ₁. The same spot means below the line and left of $t$: that’s ∠7.',
    5: '∠5 is above ℓ₂, but ∠3 is below ℓ₁. Below the line and left of $t$, at B, is ∠7.',
    8: '∠8 is below its line, but right of $t$; ∠3 is left of $t$. Below and left, at B, is ∠7.',
  };
  beat('find-corresponding', {
    learn: 'Every angle at A has a corresponding angle at B. Which angle at B corresponds to ∠3? Tap ∠5, ∠6, ∠7 or ∠8.',
    teach: 'Tap ∠5, ∠6, ∠7 or ∠8 at B.',
    ask: 'Which angle at B corresponds to ∠3?',
    answer: '∠7: below its line and left of t, as ∠3 is. The four corresponding pairs are 1 and 5, 2 and 6, 3 and 7, 4 and 8.',
  }, async (ctx) => {
    tintAngles(ctx, { 3: K.gold });
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([X.color(2, K.muted), X.color(6, K.muted), X.color(3, K.gold)]));
    const w = (S.pickW = X.pick({ ids: [5, 6, 7, 8] }));
    const g = await ctx.ask(w, { default: 7 });
    ctx.say(CORR_SAY[g], 'Four corresponding pairs.');
    await ctx.play(w.reveal(7));
    // the other three pairs flash gold in turn; a wrong pick (5, 6 or 8) stays yellow beside the blue angle 7
    const hue = (n, c) => (n === g ? K.guess : c);
    for (const [p, q] of [[1, 5], [2, 6], [4, 8]]) {
      await ctx.play(AnimGroup([X.color(p, hue(p, K.gold), { runTime: 0.3 }), X.color(q, hue(q, K.gold), { runTime: 0.3 })]));
      await ctx.play(AnimGroup([X.angle(p).flash(), X.angle(q).flash()]));
      await ctx.play(AnimGroup([X.color(p, hue(p, K.muted), { runTime: 0.3 }), X.color(q, hue(q, K.muted), { runTime: 0.3 })]));
    }
  });

  // ================================================================== alternate: opposite sides, both inside
  beat('alternate', {
    learn: '∠3 and ∠6 are both interior, on opposite sides of $t$, at different crossings: *alternate interior* angles. They alternate sides.',
    teach: '∠3 and ∠6: alternate interior angles.',
    ask: 'What makes ∠3 and ∠6 alternate interior angles?',
    answer: 'Both lie between the two lines (interior), on opposite sides of t, at different crossings.',
  }, async (ctx) => {
    tintAngles(ctx, { 3: K.pink, 6: K.pink });
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([fadeAll(pickExtras(S.pickW, 4)), grayAll(X)]));
    S.pickW = null;
    await ctx.play(AnimGroup([X.color(3, K.pink), X.color(6, K.pink)]));
    // a curved arrow hops across t, from angle 3 to angle 6
    const p = X.angle(3).mid(1.9), q = X.angle(6).mid(1.9);
    const mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], d = [q[0] - p[0], q[1] - p[1]], nrm = [d[1] * 0.35, -d[0] * 0.35];
    const ctl = [mid[0] + nrm[0], mid[1] + nrm[1]];
    // the curve leaves and stops short of the two angle labels, so neither number is covered
    const pts = Array.from({ length: 21 }, (_, i) => { const s = 0.1 + 0.7 * i / 20, u = 1 - s; return [u * u * p[0] + 2 * u * s * ctl[0] + s * s * q[0], u * u * p[1] + 2 * u * s * ctl[1] + s * s * q[1]]; });
    const tip = pts[20], prev = pts[18];
    const arrow = new PathMob(pts, { stroke: K.pink, width: 2, z: 15 });
    const head = W.chevron(tip, [tip[0] - prev[0], tip[1] - prev[1]], { stroke: K.pink, width: 2, z: 15 });
    S.hop = [arrow, head];
    await ctx.play(Create(arrow, { runTime: 0.9 }));
    await ctx.play(FadeIn(head, { runTime: 0.3 }));
  });
  function fadeAll(ms) { const l = ms.filter(live); return l.length ? FadeOut(l, { runTime: 0.4 }) : Wait(0); }

  // ================================================================== alternate-pair: the partner of angle 4
  const ALT_SAY = {
    5: '∠5: interior, and on the other side of $t$ from ∠4. The two alternate interior pairs are 3 and 6, and 4 and 5.',
    6: '∠6 is interior, but on the same side of $t$ as ∠4, the right. Alternate means opposite sides: ∠5.',
    7: 'That one is outside the two lines, not interior. The interior angle at B across $t$ from ∠4 is ∠5.',
    8: 'That one is outside the two lines, not interior. The interior angle at B across $t$ from ∠4 is ∠5.',
  };
  beat('alternate-pair', {
    learn: 'There’s one more pair of alternate interior angles. Which angle at B pairs with ∠4? Tap ∠5, ∠6, ∠7 or ∠8.',
    teach: 'Tap ∠5, ∠6, ∠7 or ∠8 at B.',
    ask: 'Which angle at B forms a pair of alternate interior angles with ∠4?',
    answer: '∠5: interior, on the other side of t. The two alternate interior pairs are 3 and 6, and 4 and 5.',
  }, async (ctx) => {
    tintAngles(ctx, { 4: K.pink });
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([fadeAll(S.hop), X.color(3, K.muted), X.color(6, K.muted), X.color(4, K.pink)]));
    const w = (S.pickW = X.pick({ ids: [5, 6, 7, 8] }));
    const g = await ctx.ask(w, { default: 5 });
    ctx.say(ALT_SAY[g], 'Alternate interior: 3 and 6, 4 and 5.');
    await ctx.play(w.reveal(5));
    // the first pair turns pink again; a wrong pick of angle 6 keeps its yellow
    await ctx.play(AnimGroup([X.color(3, K.pink), ...(g === 6 ? [] : [X.color(6, K.pink)])]));
  });

  // ================================================================== same-side: interior, same side of t
  beat('same-side', {
    learn: '∠4 and ∠6 are interior and on the same side of $t$: *interior angles on the same side of the transversal*. So are angles 3 and 5.',
    teach: 'Same side, interior: 4 and 6, 3 and 5.',
    ask: 'Name the two pairs of interior angles on the same side of the transversal.',
    answer: '∠4 and ∠6 (right of t), and ∠3 and ∠5 (left of t).',
  }, async (ctx) => {
    tintAngles(ctx, { 3: K.peri, 4: K.peri, 5: K.peri, 6: K.peri });
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([fadeAll(pickExtras(S.pickW, 4)), grayAll(X)]));
    S.pickW = null;
    await ctx.play(AnimGroup([X.color(4, K.peri), X.color(6, K.peri)]));
    await ctx.play(AnimGroup([X.angle(4).flash(), X.angle(6).flash()]));
    await ctx.play(AnimGroup([X.color(3, K.peri), X.color(5, K.peri)]));
    await ctx.play(AnimGroup([X.angle(3).flash(), X.angle(5).flash()]));
  });

  // ================================================================== predict: tilt l2; where do the lines meet at 65?
  const PREDICT = [{ id: 'near', text: 'Closer to B' }, { id: 'far', text: 'Farther to the right' }, { id: 'never', text: 'Nowhere' }];
  const PREDICT_SAY = {
    never: 'That’s the guess to test. Turn ℓ₂ yourself next and watch C.',
    far: 'C does run farther right as ∡6 grows. But is there a C at all at exactly 65°? Turn ℓ₂ yourself next and see.',
    near: 'Turning ℓ₂ toward 65° pushes C away from B, not closer. And at exactly 65°? Turn ℓ₂ yourself next and see.',
  };
  beat('predict', {
    learn: 'Tilted like this, ∡6 (the measure of ∠6) is 55°, less than ∡2, and the lines meet at C. If ∡6 grows to 65°, where will they meet?',
    teach: 'Tap Closer to B, Farther or Nowhere.',
    ask: '∡2 = 65°. With ℓ₂ tilted so that ∡6 = 55°, the lines meet at C, 18 units from B. If ∡6 grows to 65°, where will they meet?',
    answer: 'Nowhere: at exactly 65° the lines never meet. (C runs off to the right as ∡6 nears 65°.)',
  }, async (ctx) => {
    tintAngles(ctx, { 2: K.gold, 6: K.gold });
    ctx.say();
    const X = S.X;
    const w = (S.opts = options(ctx, PREDICT));
    S.predictW = w;
    const others = [1, 3, 4, 5, 7, 8].map((n) => X.angle(n));
    await ctx.play(AnimGroup([
      FadeOut([...others, ...pickExtras(S.pickW, 4), ...S.marks.flatMap((m) => m.mobs), S.parLab].filter(live), { runTime: 0.6 }),
      frame(ctx, crossRegion(X), { bottom: w.inset().bottom }, 0.8),
    ]));
    // ℓ₂ is about to tilt and meet ℓ₁: the dotted claim and "ℓ₁ ∥ ℓ₂" go first
    S.marks = null; S.parLab = null;
    // "∡2 = 65°" is wide: on a phone it keeps the usual gap from its arc, so it clears t
    if (ctx.narrow) for (const n of [2, 6]) X.angle(n).set({ labelGap: 14 });
    await ctx.play(X.angles({ ids: [2, 6], color: K.gold, label: 'both', lag: 0.3 }));
    await ctx.play(X.turnTo('l2', 10, { runTime: 1.6 }));
    S.mm = X.meetMark({ name: 'C', from: 'B' });
    await ctx.play(S.mm.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'never' });
    S.predict = g;
    ctx.say(PREDICT_SAY[g], 'Next: turn ℓ₂ and watch C.');
    // a tail after the pick: the two gold angles, then the mark at C, which the next step sets moving, pulse
    await ctx.play(AnimGroup([X.angle(2).flash(), X.angle(6).flash()]));
    await ctx.play(Indicate(S.mm.mobs.filter(live), { scale: 1.2, runTime: 0.8 }));
  });

  // ================================================================== turn-l2: the explore
  const TURN_DONE = {
    never: 'As you guessed: at 64°, C is about 183 units away; at 65°, the lines never meet; past 65°, they meet again, on the left.',
    other: 'At 64°, C is about 183 units away. At exactly 65°, the lines never meet; past 65°, they meet again, on the left.',
  };
  beat('turn-l2', {
    learn: 'Drag the white handle on ℓ₂, right of B, to turn the line about B. Watch where C goes. Make ∡6 exactly 65°, equal to ∡2.',
    teach: 'Drag the white handle on ℓ₂ to turn it.',
    ask: 'Turn ℓ₂ so that ∡6 grows from 55° toward 65°. What happens to C? What happens at exactly 65°, and past it?',
    answer: 'C runs off to the right (about 183 units from B at 64°); at 65° the lines never meet; past 65° they meet on the left.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X, st = ctx.store, w = S.opts;
    const doneSay = () => ctx.say(S.predict === 'never' ? TURN_DONE.never : TURN_DONE.other, 'At 65°, no meeting point.');
    const turn = (S.turn = X.turn('l2', { range: [-30, 30], snap: 1, handleAt: 6, label: 'Line ell two: drag the white handle to turn it about B' }));
    if (ctx.rebuilding) {
      X.setHeading('l2', 0);
      turn.lock();
      await ctx.play(w.reveal('never'));
      doneSay();
      return;
    }
    await ctx.play(FadeIn(turn.mobs.filter((m) => m.style.opacity !== 0 && !(m.attrs && m.attrs['data-turn'])), { runTime: 0.5 }));
    turn.on((p) => {
      if (p.h === 0 && !st.hit) {
        st.hit = true;
        // not awaited: if the learner leaves the beat mid-reveal, the cancelled play must not surface as an unhandled rejection
        try { doneSay(); Promise.resolve(ctx.play(w.reveal('never'))).catch(() => {}); } catch (e) { /* the beat changed */ }
      }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!st.hit, autoComplete: () => { X.setHeading('l2', 0); st.hit = true; doneSay(); } });
    turn.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== seem: seeing is not proving
  beat('seem', {
    learn: 'So equal corresponding angles seem to make lines parallel. But one picture isn’t a proof: a screen shows only part of a line.',
    teach: 'Seeing isn’t proving.',
    ask: 'Why doesn’t the picture prove that the lines never meet at 65°?',
    answer: 'A screen shows only part of each line; a meeting point could lie beyond what we can draw. We need a proof.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X, box = X.region(0);
    S.turn.lock();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(S.turn.mobs.filter(live), { runTime: 0.4 }), X.turnTo('l2', 0, { runTime: 0.6 }), frame(ctx, crossRegion(X), {}, 0.8)]));
    S.opts = null;
    const never = S.mm.mobs[5];
    await ctx.play(Indicate(never, { scale: 1.3, runTime: 0.8 }));
    S.qmark = Text('?', { at: [box[2] - (ctx.narrow ? 0.35 : 0.5), 0], size: ctx.narrow ? 34 : 44, color: K.muted, z: 14 });
    await ctx.play(Write(S.qmark, { runTime: 0.6 }));
  });

  // ================================================================== how-never: how do you prove a "never"?
  beat('how-never', {
    learn: 'We must show the lines never meet, anywhere. You’ve proved a “never” before, with an indirect proof. What would you suppose first?',
    teach: 'How do you prove a “never”?',
    ask: 'How can we prove that two lines never meet, when no drawing shows all of them?',
    answer: 'Indirectly: suppose the opposite, that they do meet somewhere, and show that this leads to a contradiction.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    // anywhere: the four arrowheads (the lines go on forever) pulse, then the question mark
    await ctx.play(Indicate([...X.lines.l1.heads, ...X.lines.l2.heads], { scale: 1.6, runTime: 0.9 }));
    await ctx.play(Indicate([S.qmark].filter(live), { scale: 1.4, runTime: 0.8 }));
  });

  // ================================================================== suppose: the indirect proof begins
  const GIVEN = `Given: $${tc(K.gold, '\\measuredangle 2')} = ${tc(K.gold, '\\measuredangle 6')}$. Suppose: $\\ell_1$ and $\\ell_2$ are not parallel.`;
  beat('suppose', {
    learn: 'Keep the given, ∡2 = ∡6, and suppose the opposite of what we want: the lines are not parallel. A contradiction would prove that false.',
    teach: 'Given ∡2 = ∡6; suppose: not parallel.',
    ask: 'How does an indirect proof that ℓ₁ ∥ ℓ₂ begin?',
    answer: 'By supposing the opposite, that ℓ₁ and ℓ₂ are not parallel (while ∡2 = ∡6 is given), and showing this leads to a contradiction.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    // the claim "ℓ₁ ∥ ℓ₂" goes while its opposite is supposed; it comes back once the contradiction proves it
    await fadeAway(ctx, [S.qmark, ...S.mm.mobs, S.parLab]);
    S.parLab = null;
    const card = (S.card = CH6.card(ctx, { name: '', text: GIVEN }));
    await ctx.play(AnimGroup([frame(ctx, crossRegion(X), { top: card.inset().top }, 0.8), card.show()]));
  });

  // ================================================================== must-meet: then they meet at C
  beat('must-meet', {
    learn: 'Both lines lie in one plane. If they are not parallel, they must meet somewhere: that’s what “not parallel” means.',
    teach: 'Not parallel: then they must meet.',
    ask: 'If ℓ₁ and ℓ₂ lie in one plane and are not parallel, what must happen?',
    answer: 'They must meet (intersect) at some point.',
  }, async (ctx) => {
    ctx.say();
    const old = S.X;
    // the proof's figure: the same crossing, in a box that holds the supposed meeting point C; l1's name moves to its left end,
    // away from where the turned l2 will run
    const X = (S.X = makeCross(ctx, { box: FIG.proofBox(ctx.narrow), nameAt: { l1: 'start' } }));
    S.markX = 2.9;
    ctx.scene.remove(...old.mobs, ...S.dots);
    S.dots = ptDots(X);
    ctx.scene.add(...X.lines.l1.mobs, ...X.lines.l2.mobs, ...X.lines.t.mobs, ...S.dots);
    await instantly(ctx, AnimGroup([X.show({ ids: ['names'] }), X.angles({ ids: [2, 6], color: K.gold, label: 'number', lag: 0 })]));
    await ctx.play(frame(ctx, crossRegion(X), { top: S.card.inset().top }, ctx.narrow ? 0.8 : 0.01));
    // the two lines of one plane flash, left to right
    const box = FIG.proofBox(ctx.narrow);
    const sweep = (y) => E.ShowPassingFlash(Line([box[0] + 0.1, y], [box[2] - 0.1, y], { stroke: K.white, width: 3 }), { color: K.white, strokeWidth: 5, runTime: 1.2 });
    await ctx.play(AnimGroup([sweep(FIG.A[1]), sweep(FIG.B[1])]));
  });

  // ================================================================== meet-at-c: the supposed meeting point, drawn dashed
  beat('meet-at-c', {
    learn: 'Say they meet at a point C. It’s only supposed, so ℓ₂ is drawn dashed. Now look at the three points A, B and C: what do they make?',
    teach: 'Say they meet at C (only supposed).',
    ask: 'Why is ℓ₂ drawn dashed, meeting ℓ₁ at C?',
    answer: 'The meeting point C is only supposed (the supposition of the indirect proof), so the line that reaches it is dashed.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    X.lines.l2.dash([7, 5]);
    await ctx.play(X.turnTo('l2', FIG.H_SUPPOSED, { runTime: 1.4 }));
    S.Cdot = new Dot(FIG.C, { r: 5, z: 15 });
    const ui = ctx.uiScale;
    // under l1, right of C: the dashed l2 arrives from the lower left and leaves to the upper right, so this corner is free
    S.Clab = tex('C', FIG.C, { dx: 10 * ui, dy: 15 * ui, size: ctx.narrow ? 17 : 18 });
    S.Csup = tex('\\text{(supposed)}', FIG.C, { dx: (ctx.narrow ? 6 : 14) * ui, dy: 35 * ui, size: ctx.narrow ? 14 : 15 });
    await ctx.play(AnimGroup([FadeIn(S.Cdot, { runTime: 0.4 }), Write(S.Clab, { runTime: 0.5 }), new Succession([Wait(0.3), Write(S.Csup, { runTime: 0.6 })])]));
  });

  // ================================================================== triangle: ABC
  beat('triangle', {
    learn: 'They make a triangle, △ABC, and we know theorems about a triangle’s angles. ∠4 is the triangle’s own angle at A; ∠2 sits just outside it.',
    teach: 'Triangle ABC.',
    ask: 'Which angle at A is an angle of △ABC, and which lies outside it?',
    answer: '∠4 is the triangle’s angle at A; ∠2 lies outside the triangle, next to it.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    S.tri = new PathMob([X.st.A, X.st.B, FIG.C], { closed: true, stroke: 'none', width: 0, z: 1, style: { fill: K.white, fillOpacity: 0.1 } });
    await ctx.play(FadeIn(S.tri, { runTime: 0.8 }));
    await ctx.play(X.angles({ ids: [4], color: K.white, label: 'number' }));
    await ctx.play(X.angle(4).flash());
    await ctx.play(X.angle(2).flash());
  });

  // ================================================================== exterior: a linear pair makes an exterior angle
  beat('exterior', {
    learn: '∠2 and ∠4 form a linear pair: along $t$ they fill a straight angle. That makes ∠2 an *exterior angle* of △ABC, at corner A.',
    teach: '∠2 is an exterior angle of △ABC.',
    ask: 'Why is ∠2 an exterior angle of △ABC?',
    answer: 'It forms a linear pair with ∠4, the triangle’s angle at A: together they make a straight angle along t (side BA extended past A).',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    const A = X.st.A;
    // the straight angle of the pair lies along t: side BA, extended up past A; then their shared side, AC
    const flashT = E.ShowPassingFlash(Line(X.st.B, FIG.polar(A, 1.5, X.st.t), { stroke: K.white, width: 3 }), { color: K.white, strokeWidth: 5, runTime: 1.1 });
    await ctx.play(AnimGroup([X.angle(2).flash(), X.angle(4).flash(), flashT]));
    await ctx.play(E.ShowPassingFlash(Line(A, FIG.C, { stroke: K.white, width: 3 }), { color: K.white, strokeWidth: 5, runTime: 0.8 }));
  });

  // ================================================================== remote: the angles far from angle 2
  beat('remote', {
    learn: 'The triangle’s angles at B and C are not next to ∠2: they are its *remote interior angles*. ∠6, at B, is one of them.',
    teach: '∠6 is a remote interior angle.',
    ask: 'Which angles of △ABC are remote interior angles for the exterior angle ∠2?',
    answer: 'The triangle’s angles at B (that is ∠6) and at C: the two not next to ∠2.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    S.arcC = AN.arc(ctx.scene, FIG.C, () => X.st.B, () => X.st.A, { dir: 'short', color: K.muted, rpx: ctx.narrow ? 30 : 36, label: '', z: 12 });
    await ctx.play(S.arcC.show());
    await ctx.play(AnimGroup([X.angle(6).flash(), S.arcC.flash()]));
    await ctx.play(X.angle(6).flash());
  });

  // ================================================================== bigger: the Exterior Angle Theorem
  const BIG_SAY = {
    two: 'Yes. The Exterior Angle Theorem: an exterior angle of a triangle is larger than either remote interior angle. So ∡2 > ∡6.',
    same: 'Equal is what we were given, but in this triangle the Exterior Angle Theorem says the exterior ∠2 is larger than ∠6: ∡2 > ∡6.',
    six: 'It’s the other way. By the Exterior Angle Theorem, the exterior angle ∠2 is larger than the remote interior angle ∠6.',
  };
  beat('bigger', {
    learn: 'Think back to exterior angles of a triangle. In △ABC, how do ∡2 and ∡6 compare? Tap one of the three comparisons below.',
    teach: 'Tap one of the three comparisons below.',
    ask: 'In △ABC, ∠2 is an exterior angle and ∠6 a remote interior angle. How do ∡2 and ∡6 compare?',
    answer: '∡2 > ∡6, by the Exterior Angle Theorem: an exterior angle is larger than either remote interior angle.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    const w = (S.opts = options(ctx, [{ id: 'two', text: '∡2 is larger' }, { id: 'six', text: '∡6 is larger' }, { id: 'same', text: 'They’re equal' }]));
    await ctx.play(frame(ctx, crossRegion(X), { top: S.card.inset().top, bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'two' });
    ctx.say(BIG_SAY[g], 'Exterior Angle Theorem: ∡2 > ∡6.');
    await ctx.play(w.reveal('two'));
    // a tail after the reveal: the exterior angle, then the remote interior angle, pulse
    await ctx.play(X.angle(2).flash());
    await ctx.play(X.angle(6).flash());
  });

  // ================================================================== any-tilt: the comparison does not depend on how t crosses
  beat('any-tilt', {
    learn: 'Does ∡2 > ∡6 depend on this one picture? Watch $t$ swing: as long as the lines meet at C, ∡2 stays the larger, whatever the tilt.',
    teach: 'Swing $t$: still ∡2 > ∡6.',
    ask: 'Does ∡2 > ∡6 depend on how t crosses the two lines?',
    answer: 'No: at every tilt of t, while ℓ₁ and ℓ₂ meet at C, ∠2 is an exterior angle of △ABC and ∠6 a remote interior angle, so ∡2 > ∡6.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, crossRegion(X), { top: S.card.inset().top }, 0.8)]));
    S.opts = null;
    // the triangle follows A and B as t swings (C stays where the two lines meet)
    S.tri.addUpdater((m) => { m.pts = [X.st.A, X.st.B, FIG.C]; });
    // on a phone "∡2 = 65°" keeps the usual gap from its arc, so it clears t
    if (ctx.narrow) for (const n of [2, 6]) X.angle(n).set({ labelGap: 14 });
    await ctx.play(X.angles({ ids: [2, 6], color: K.gold, label: 'both', lag: 0 }));
    // t swings flatter, then steeper, then back: the two measures change, and ∡2 stays the larger
    await ctx.play(X.turnTo('t', 50, { runTime: 1.3 }));
    await ctx.play(X.turnTo('t', 100, { runTime: 2 }));
    await ctx.play(X.turnTo('t', FIG.T, { runTime: 1.3 }));
    await ctx.play(X.angles({ ids: [2, 6], color: K.gold, label: 'number', lag: 0 }));
    if (ctx.narrow) for (const n of [2, 6]) X.angle(n).set({ labelGap: 5 });
  });

  // ================================================================== contradiction: so the lines are parallel
  beat('contradiction', {
    learn: 'But ∡2 = ∡6 was given. Equal and larger can’t both hold: a contradiction. So our supposition is false, and $\\ell_1 \\parallel \\ell_2$.',
    teach: 'Contradiction: so ℓ₁ ∥ ℓ₂.',
    ask: 'What contradiction finishes the proof, and what does it show?',
    answer: '∡2 = ∡6 was given, but the Exterior Angle Theorem gives ∡2 > ∡6. So the supposition was false: ℓ₁ ∥ ℓ₂.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X, ui = ctx.uiScale, card = S.card;
    // the card stays; the two statements write under it, with the zigzag of a contradiction between them
    const b = card.box(), cx = b[0] + b[2] / 2, y = b[1] + b[3] + 8 * ui + rowH(ctx) / 2, sz = ctx.narrow ? 19 : 22;
    await ctx.play(frame(ctx, crossRegion(X), { top: card.inset().top + rowH(ctx) + 4 }, 0.8));
    const sep = (ctx.narrow ? 62 : 78) * ui, zw = (ctx.narrow ? 16 : 21) * ui;
    const m2 = tc(K.gold, '\\measuredangle 2'), m6 = tc(K.gold, '\\measuredangle 6');
    const eq = new Label(`${m2} = ${m6}`, { space: 'hud', at: [cx - sep, y], size: sz, z: 30 });
    const gt = new Label(`${m2} > ${m6}`, { space: 'hud', at: [cx + sep, y], size: sz, z: 30 });
    const zig = new PathMob(zigPts(cx - zw, cx + zw, y, 5 * ui, 3), { space: 'hud', stroke: K.white, width: 2, z: 31 });
    S.rows = [eq, gt, zig];
    await ctx.play(LaggedStart([Write(eq, { runTime: 0.6 }), Write(gt, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(Create(zig, { runTime: 0.6 }));
    // the supposition led to the contradiction, so it is false: strike it out on the card
    const strikes = supposeStrikes(ctx, card);
    S.rows.push(...strikes);
    if (strikes.length) await ctx.play(Create(strikes, { runTime: 0.5 }));
    // C and the triangle fade; the dashed l2 swings back to level and turns solid; the dotted parallel marks turn solid
    await ctx.play(AnimGroup([FadeOut([S.Cdot, S.Clab, S.Csup, S.tri, S.arcC, X.angle(4)].filter(live), { runTime: 0.6 }), X.turnTo('l2', 0, { runTime: 1.2 })]));
    X.lines.l2.dash(null);
    S.marks = pmarks(ctx, X, false);
    // proved: "ℓ₁ ∥ ℓ₂" writes again (on a phone right of t, clear of the Back zone at the left edge)
    S.parLab = parLabel(ctx);
    await ctx.play(AnimGroup([...S.marks.map((m) => m.show()), Write(S.parLab, { runTime: 0.8 })]));
    await ctx.play(Indicate([...S.marks.flatMap((m) => m.mobs), S.parLab], { scale: 1.5, runTime: 0.8 }));
  });

  // ================================================================== theorem: the Corresponding Angles Test
  const TESTS = {
    corr: { name: 'Corresponding Angles Test', text: 'If a transversal makes equal corresponding angles with two lines, then those two lines are parallel.' },
    alt: { name: 'Alternate Interior Angles Test', text: 'If a transversal makes equal alternate interior angles with two lines, then those two lines are parallel.' },
    same: { name: 'Same-Side Interior Angles Test', text: 'If a transversal makes two interior angles on one side that add to 180°, then the two lines it crosses are parallel.' },
    perp: { name: 'Two Perpendiculars Test', text: 'Two lines of one plane that are both perpendicular to a third line are parallel.' },
  };
  async function showCard(ctx, spec) {
    const card = (S.card = CH6.card(ctx, spec));
    await ctx.play(AnimGroup([frame(ctx, crossRegion(S.X), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(card.flash());
  }
  beat('theorem', {
    learn: 'The proof never used 65° or these particular lines: it works however $t$ crosses any two lines. A theorem: the *Corresponding Angles Test*.',
    teach: 'The Corresponding Angles Test.',
    ask: 'State the Corresponding Angles Test. Why does it hold for every pair of lines, not just this one?',
    answer: 'If a transversal makes equal corresponding angles with two lines, then those two lines are parallel. The proof used only ∡2 = ∡6 and the Exterior Angle Theorem, never the 65° or these lines.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    await fadeAway(ctx, [S.rows, S.card ? S.card.mobs : []]);
    await ctx.play(frame(ctx, crossRegion(X), {}, 0.6));
    // the given and the conclusion: the equal gold pair, then the parallel marks
    await ctx.play(AnimGroup([X.angle(2).flash(), X.angle(6).flash()]));
    await ctx.play(Indicate([...S.marks.flatMap((m) => m.mobs), S.parLab].filter(live), { scale: 1.3, runTime: 0.7 }));
    await showCard(ctx, TESTS.corr);
  });

  // ================================================================== alt-test: equal alternate interior angles
  const ALT_TEST_SAY = {
    2: '∠2: across from ∠3, so they’re vertical angles, equal by the Vertical Angle Theorem. Then ∡2 = ∡6, corresponding, so ℓ₁ ∥ ℓ₂.',
    1: '∠1 and ∠3 form a linear pair: they add to 180°. The angle equal to ∠3 is across from it, its vertical angle: ∠2.',
    4: '∠4 and ∠3 form a linear pair, adding to 180°. Across from ∠3 is its vertical angle, ∠2, and that one is equal to it.',
  };
  beat('alt-test', {
    learn: 'Our test needs corresponding angles. Now say the alternate interior angles are equal. Which angle at A equals ∠6 too? Tap ∠1, ∠2 or ∠4.',
    teach: 'Tap ∠1, ∠2 or ∠4 at A.',
    ask: 'Given ∡3 = ∡6 (alternate interior angles), which angle at A must also equal ∠6, and why?',
    answer: '∠2: it is the vertical angle of ∠3, so ∡2 = ∡3 = ∡6. ∠2 and ∠6 are corresponding, so ℓ₁ ∥ ℓ₂ by the Corresponding Angles Test.',
  }, async (ctx) => {
    tintAngles(ctx, { 3: K.pink, 6: K.pink });
    ctx.say();
    const X = S.X;
    // the proved marks go while this test is argued; they come back with its card
    await ctx.play(AnimGroup([S.card.hide(), marksOff(), frame(ctx, crossRegion(X), { top: rowsInset(ctx, 2) }, 0.8), X.color(2, K.muted)]));
    await ctx.play(AnimGroup([X.angles({ ids: [3, 6], color: K.pink, label: 'number', lag: 0.2 }), X.angles({ ids: [1, 4], color: K.muted, label: 'number', lag: 0 })]));
    S.given = topRow(ctx, `\\text{given: }${tc(K.pink, '\\measuredangle 3 = \\measuredangle 6')}`, 0);
    await ctx.play(Write(S.given, { runTime: 0.8 }));
    const w = (S.pickW = X.pick({ ids: [1, 2, 4] }));
    const g = await ctx.ask(w, { default: 2 });
    tintAngles(ctx, Object.assign({ 2: K.truth, 3: K.pink, 6: K.pink }, g !== 2 ? { [g]: K.guess } : {}));
    ctx.say(ALT_TEST_SAY[g], 'Vertical angles: ∡2 = ∡3, so ∡2 = ∡6.');
    await ctx.play(w.reveal(2));
    // vertical angles: ∡2 = ∡3; then ∡6 comes down from the given line in place of ∡3
    S.chain = topRow(ctx, `${tc(K.truth, '\\measuredangle 2')} = ${tc(K.pink, '\\measuredangle 3')}`, 1);
    await ctx.play(Write(S.chain, { runTime: 0.8 }));
    S.chain = await rewriteRow(ctx, S.chain, `${tc(K.truth, '\\measuredangle 2')} = ${tc(K.pink, '\\measuredangle 6')}`, 1, { extra: [S.given], key: [['\\measuredangle 3', null]] });
    await ctx.play(Indicate(S.chain, { scale: 1.1, runTime: 0.7 }));
  });

  // ================================================================== alt-name: the first corollary
  beat('alt-name', {
    learn: 'Recall: a theorem that follows easily from another is a *corollary*. This one is the Alternate Interior Angles Test.',
    teach: 'The Alternate Interior Angles Test.',
    ask: 'What is a corollary? State the Alternate Interior Angles Test.',
    answer: 'A theorem that follows easily from another. If a transversal makes equal alternate interior angles with two lines, then those two lines are parallel.',
  }, async (ctx) => {
    tintAngles(ctx, { 3: K.pink, 6: K.pink });
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([S.given, S.chain, ...pickExtras(S.pickW, 3)]), ...[1, 2, 4].map((n) => S.X.color(n, K.muted))]));
    S.pickW = null;
    await ctx.play(marksOn(ctx));
    await showCard(ctx, TESTS.alt);
  });

  // ================================================================== same-side-test: supplementary same-side interior angles
  const SAME_SAY = {
    supp: '∠2 and ∠4 are a linear pair, so they add to 180° too. Supplements of one angle are equal (the Supplement Theorem): ∡2 = ∡6.',
    vert: '∠2 and ∠6 are at different crossings, so they aren’t vertical angles. Both add to 180° with ∠4: by the Supplement Theorem they’re equal.',
    alt: '∠2 is outside the lines, so it isn’t alternate interior with anything. Each of ∠2 and ∠6 adds to 180° with ∠4, so they’re equal.',
  };
  beat('same-side-test', {
    learn: 'Now say the same-side interior pair on the right adds to 180°. Why must ∠2 then equal ∠6? Tap one of the three reasons below.',
    teach: 'Tap one of the three reasons below.',
    ask: 'Given ∡4 + ∡6 = 180°, why must ∡2 = ∡6?',
    answer: '∠2 and ∠4 form a linear pair, so ∡2 + ∡4 = 180° too. ∠2 and ∠6 are both supplements of ∠4, so they are equal (the Supplement Theorem); then ℓ₁ ∥ ℓ₂ by the Corresponding Angles Test.',
  }, async (ctx) => {
    tintAngles(ctx, { 2: K.gold, 4: K.peri, 6: K.peri });
    ctx.say();
    const X = S.X;
    const w = (S.opts = options(ctx, [{ id: 'supp', text: 'Both are supplements of ∠4' }, { id: 'vert', text: 'They are vertical angles' }, { id: 'alt', text: 'They are alternate interior angles' }]));
    await ctx.play(AnimGroup([S.card.hide(), marksOff(), frame(ctx, crossRegion(X), { top: rowsInset(ctx, 3), bottom: w.inset().bottom }, 0.8),
      FadeOut([1, 3, 5].map((n) => X.angle(n)).filter(live), { runTime: 0.5 })]));
    await ctx.play(AnimGroup([X.angles({ ids: [4, 6], color: K.peri, label: 'number', lag: 0.2 })]));
    X.angle(2).set({ label: '?' });
    await ctx.play(X.color(2, K.gold));
    S.given = topRow(ctx, `\\text{given: }${tc(K.peri, '\\measuredangle 4 + \\measuredangle 6 = 180^{\\circ}')}`, 0);
    await ctx.play(Write(S.given, { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'supp' });
    ctx.say(SAME_SAY[g], 'Supplements of ∠4 are equal.');
    await ctx.play(w.reveal('supp'));
    X.angle(2).set({ label: '2' });
    await ctx.play(AnimGroup([X.angle(2).flash(), X.angle(4).flash()]));
    // the linear pair: ∡2 + ∡4 = 180°; the given says 180° is also ∡4 + ∡6, which comes down from the given line in its place
    const m2 = tc(K.gold, '\\measuredangle 2'), m4 = tc(K.peri, '\\measuredangle 4'), m6 = tc(K.peri, '\\measuredangle 6');
    S.chain = topRow(ctx, `${m2} + ${m4} = 180^{\\circ}`, 1);
    await ctx.play(Write(S.chain, { runTime: 0.8 }));
    S.chain = await rewriteRow(ctx, S.chain, `${m2} + ${m4} = ${m4} + ${m6}`, 1, { extra: [S.given], key: [['180^{\\circ}', null]] });
    // then ∡4 is taken from both sides: a new row, not a morph
    S.chain2 = topRow(ctx, `${m2} = ${m6} \\quad \\text{(take } ${m4} \\text{ from both sides)}`, 2);
    await ctx.play(FadeIn(S.chain2, { runTime: 0.7 }));
    await ctx.play(Indicate(S.chain2, { scale: 1.1, runTime: 0.7 }));
  });

  // ================================================================== same-side-name: the second corollary
  beat('same-side-name', {
    learn: 'A second corollary: if the interior angles on the same side of a transversal add to 180°, the lines are parallel.',
    teach: 'The Same-Side Interior Angles Test.',
    ask: 'State the Same-Side Interior Angles Test.',
    answer: 'If a transversal makes two interior angles on one side that add to 180°, then the two lines it crosses are parallel.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut([S.given, S.chain, S.chain2].filter(live), { runTime: 0.4 })]));
    S.opts = null;
    await ctx.play(marksOn(ctx));
    await showCard(ctx, TESTS.same);
  });

  // ================================================================== two-perp: both lines perpendicular to t
  beat('two-perp', {
    learn: 'And if ℓ₁ and ℓ₂ are both perpendicular to $t$? Then ∡2 = 90° and ∡6 = 90°, so ∡2 = ∡6: equal corresponding angles again.',
    teach: 'Both perpendicular to $t$: ∡2 = ∡6.',
    ask: 'If ℓ₁ and ℓ₂ are both perpendicular to t, why is ∡2 = ∡6?',
    answer: 'Both are right angles: ∡2 = 90° and ∡6 = 90°, so ∡2 = ∡6. They are corresponding angles.',
  }, async (ctx) => {
    tintAngles(ctx);
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([S.card.hide(), marksOff(), FadeOut([4, 6].map((n) => X.angle(n)).filter(live), { runTime: 0.5 }),
      frame(ctx, crossRegion(X), { top: rowsInset(ctx, 2) }, 0.8)]));
    // right-angle marks are white squares: angles 2 and 6 turn white and become squares as t stands upright
    await ctx.play(X.angles({ ids: [2, 6], color: K.white, label: '', lag: 0 }));
    await ctx.play(X.turnTo('t', 90, { runTime: 1.6 }));
    await ctx.play(AnimGroup([X.angle(2).flash(), X.angle(6).flash()]));
    const r1 = topRow(ctx, '\\measuredangle 2 = 90^{\\circ}', 0);
    S.given = topRow(ctx, '\\measuredangle 6 = 90^{\\circ}', 1, r1.left);
    await ctx.play(LaggedStart([Write(r1, { runTime: 0.6 }), Write(S.given, { runTime: 0.6 })], { lagRatio: 0.6 }));
    // both are 90°: the 90° of the top line gives way to ∡6 from the line below
    S.chain = await rewriteRow(ctx, r1, '\\measuredangle 2 = \\measuredangle 6', 0, { extra: [S.given], key: [['90^{\\circ}', null]] });
    await ctx.play(Indicate(S.chain, { scale: 1.1, runTime: 0.7 }));
  });

  // ================================================================== two-perp-name: the third corollary
  beat('two-perp-name', {
    learn: 'So ℓ₁ ∥ ℓ₂: a third corollary. Two lines of one plane that are both perpendicular to a third line are parallel.',
    teach: 'The Two Perpendiculars Test.',
    ask: 'Why are two lines that are perpendicular to a third line (in a plane) parallel?',
    answer: 'Their corresponding angles with the third line are both right angles, so they are equal; by the Corresponding Angles Test the lines are parallel.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, [S.given, S.chain], 0.4);
    await ctx.play(marksOn(ctx));
    await showCard(ctx, TESTS.perp);
  });

  // ================================================================== four-lines: find the transversal first
  const FOUR = FIG.FOUR;
  function fourFigure(ctx) {
    const box = ctx.narrow ? FOUR.narrowBox : FOUR.box, sz = ctx.narrow ? 17 : 19;
    const L = {};
    for (const id of ['y', 'a', 'c', 'k']) {
      const d = FOUR.L[id];
      // on a phone y's name goes to its left end: its right end meets the top of k
      L[id] = CH6.line(ctx.scene, d.p, FIG.polar(d.p, 1, d.h), { box, name: id, nameSize: sz, nameSide: id === 'c' || id === 'k' ? -1 : 1, nameAt: ctx.narrow && id === 'y' ? 'start' : 'end' });
    }
    const arc = (n) => {
      const g = FOUR.angles[n];
      return AN.arc(ctx.scene, g.V, FIG.polar(g.V, 1, g.from + 4), FIG.polar(g.V, 1, g.to - 4), { dir: 'ccw', color: K.gold, label: String(n), rpx: ctx.narrow ? 26 : 30, size: ctx.narrow ? 15 : 16, fill: 0.15, z: 12 });
    };
    return { L, box, arcs: { 1: arc(1), 2: arc(2), 3: arc(3) } };
  }
  // dim a line (and its arrowheads and name) to opacity o, or bring it back to 1
  const dim = (Ln, o = 0.3) => {
    let from = 1;
    return new Anim({ runTime: 0.5 }, { begin: () => { from = Ln.path.style.opacity; }, update: (a) => { for (const m of Ln.mobs) m.style.opacity = from + (o - from) * a; } });
  };
  beat('four-lines', {
    learn: 'Four new lines: y, a, c and k. They aren’t drawn exactly, so go by the angles, not by how the lines look.',
    teach: 'Four lines: y, a, c, k (not drawn exactly).',
    ask: 'Can you tell from this drawing which of the lines y, a, c, k are parallel?',
    answer: 'No: the drawing isn’t exact. Only the angles can tell.',
  }, async (ctx) => {
    await wipe(ctx);
    tintAngles(ctx);
    ctx.say();
    const F4 = (S.F4 = fourFigure(ctx));
    frameNow(ctx, grow(F4.box, 0.1));
    await ctx.play(LaggedStart(['y', 'a', 'c', 'k'].map((id) => F4.L[id].show({ runTime: 0.8 })), { lagRatio: 0.35 }));
  });

  // ================================================================== three-lines: the three lines that make angles 1 and 2
  beat('three-lines', {
    learn: 'Here are ∠1 and ∠2. If ∡1 = ∡2, which two lines are parallel? First find the three lines that make the two angles: y, c and a.',
    teach: 'Angles 1 and 2: lines y, c and a.',
    ask: 'Lines y and a are crossed by lines c and k. Which three lines form ∠1 and ∠2?',
    answer: 'y, c and a: ∠1 is formed by y and c, ∠2 by a and c.',
  }, async (ctx) => {
    tintAngles(ctx, { 1: K.gold, 2: K.gold });
    ctx.say();
    const F4 = S.F4;
    await ctx.play(LaggedStart([F4.arcs[1].show(), F4.arcs[2].show()], { lagRatio: 0.4 }));
    await ctx.play(dim(F4.L.k, 0.3));
    await ctx.play(LaggedStart(['y', 'c', 'a'].map((id) => Indicate(F4.L[id].label, { scale: 1.4, runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  // ================================================================== four-lines-answer: c is the transversal, so y || a
  beat('four-lines-answer', {
    learn: 'Both angles sit on $c$, the transversal, each below its line and right of $c$: corresponding. By the Corresponding Angles Test, y ∥ a.',
    teach: 'Transversal c: so y ∥ a.',
    ask: 'If ∡1 = ∡2, which two lines must be parallel, and why?',
    answer: 'y ∥ a: c is the transversal, ∠1 and ∠2 are corresponding angles, so the Corresponding Angles Test applies.',
  }, async (ctx) => {
    ctx.tint([['c', K.lav, 'tex']]); // c turns lavender: the transversal
    ctx.say();
    const F4 = S.F4;
    await ctx.play(F4.L.c.recolor(K.lav, { runTime: 0.6 }));
    await ctx.play(E.ShowPassingFlash(Line(...F4.L.c.ends(), { stroke: K.lav, width: 3 }), { color: K.lav, strokeWidth: 5, runTime: 1 }));
    S.f4marks = ['y', 'a'].map((id) => CH6.parallelMarks(ctx.scene, () => leftEnd(F4.L[id])[0], () => leftEnd(F4.L[id])[1], 1, { at: 0.5 }));
    await ctx.play(AnimGroup(S.f4marks.map((m) => m.show())));
    S.f4lab = tex('y \\parallel a', [F4.box[0] + (ctx.narrow ? 1.0 : 1.5), 0.5], { size: ctx.narrow ? 18 : 20 });
    await ctx.play(Write(S.f4lab, { runTime: 0.7 }));
  });

  // ================================================================== your-turn: angles 2 and 3
  const YT = [{ id: 'ya', text: 'y ∥ a' }, { id: 'ck', text: 'c ∥ k' }, { id: 'yk', text: 'y ∥ k' }, { id: 'ac', text: 'a ∥ c' }];
  const YT_SAY = {
    ck: 'c ∥ k (double marks: a second parallel pair). Both angles have a side on line $a$, the transversal, so they are corresponding.',
    ya: 'y ∥ a was the answer for ∡1 = ∡2. Now both angles sit on line $a$, so $a$ is the transversal: c ∥ k (double marks).',
    yk: 'Line y doesn’t touch ∠2 or ∠3. Both angles sit on line $a$, the transversal, so the parallel pair is the other two: c ∥ k.',
    ac: 'Line $a$ can’t be parallel to line c: they cross where ∠2 is. Line $a$ is the transversal; the parallel pair is c ∥ k.',
  };
  beat('your-turn', {
    learn: 'Your turn. Suppose instead ∡2 = ∡3. Which two lines must be parallel? Tap one of the four pairs of lines below.',
    teach: 'Your turn: tap a pair of lines below.',
    ask: 'In the same figure, if ∡2 = ∡3, which two lines must be parallel?',
    answer: 'c ∥ k. ∠2 and ∠3 both have a side on line a, so line a is the transversal and they are corresponding angles. The tempting y ∥ a was the last answer.',
  }, async (ctx) => {
    ctx.tint([['c', null, 'tex']]);
    tintAngles(ctx, { 2: K.gold, 3: K.gold });
    ctx.say();
    const F4 = S.F4;
    const w = (S.opts = options(ctx, YT, { markWrong: true }));
    await ctx.play(AnimGroup([
      FadeOut([S.f4lab, F4.arcs[1], ...S.f4marks.flatMap((m) => m.mobs)].filter(live), { runTime: 0.5 }),
      F4.L.c.recolor(K.white, { runTime: 0.5 }), dim(F4.L.k, 1),
      frame(ctx, grow(F4.box, 0.1), { bottom: w.inset().bottom }, 0.8),
    ]));
    await ctx.play(F4.arcs[3].show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ck' });
    ctx.tint([['a', K.lav, 'tex']]); // a turns lavender with the reveal: the transversal
    ctx.say(YT_SAY[g], 'Transversal $a$: so c ∥ k.');
    await ctx.play(w.reveal('ck'));
    await ctx.play(AnimGroup([F4.L.a.recolor(K.lav, { runTime: 0.6 }), dim(F4.L.y, 0.3)]));
    // c and k get their marks between y and a, clear of the arrowheads and the angle arcs
    const midMark = (id) => { const d = FOUR.L[id]; return [FIG.polar(d.p, -0.4, d.h), FIG.polar(d.p, 0.6, d.h)]; };
    S.f4marks = ['c', 'k'].map((id) => CH6.parallelMarks(ctx.scene, midMark(id)[0], midMark(id)[1], 2, { at: 0.4 }));
    await ctx.play(AnimGroup(S.f4marks.map((m) => m.show())));
  });

  // ================================================================== resolve: back to the land
  beat('resolve', {
    learn: 'Back to the land. A line across the two with equal corresponding angles proves they never meet. They only look as if they do.',
    teach: 'One crossing line settles it.',
    ask: 'How can you prove the two lines across the land never meet, without following them?',
    answer: 'Draw a line across them and measure: equal corresponding angles (65° and 65°) prove them parallel by the Corresponding Angles Test.',
  }, async (ctx) => {
    await wipe(ctx);
    tintAngles(ctx);
    ctx.tint([['a', null, 'tex']]);
    ctx.say();
    // the top view: a line across them, equal gold angles, solid parallel marks
    const X = (S.X = makeCross(ctx));
    S.markX = null;
    frameNow(ctx, crossRegion(X));
    await ctx.play(X.show({ ids: ['l1', 'l2'], lag: 0.2 }));
    await ctx.play(X.lines.t.show({ runTime: 0.9 }));
    await ctx.play(X.angles({ ids: [2, 6], color: K.gold, label: 'measure', lag: 0.4 }));
    S.marks = pmarks(ctx, X, false);
    await ctx.play(AnimGroup(S.marks.map((m) => m.show())));
    await ctx.wait(0.6);
    // the land again, seen as before: the lines still close in at the horizon, now marked parallel
    await ctx.play(FadeOut(ctx.scene.mobs.slice(), { runTime: 0.7 }));
    const box = ctx.narrow ? FIG.LAND.narrowBox : FIG.LAND.box;
    frameNow(ctx, box);
    const L = (S.land = FIG.land(ctx));
    await ctx.play(AnimGroup([Create(L.horizon, { runTime: 0.8 }), FadeIn(L.hatch, { runTime: 0.8 }), Create(L.left, { runTime: 1 }), Create(L.right, { runTime: 1 }), FadeIn(L.person.body, { runTime: 0.8 })]));
    const marks = [CH6.parallelMarks(ctx.scene, L.left.pts[0], L.left.pts[1], 1, { at: 0.3 }), CH6.parallelMarks(ctx.scene, L.right.pts[0], L.right.pts[1], 1, { at: 0.3 })];
    S.landLab = tex('\\ell_1 \\parallel \\ell_2', [0, FIG.LAND.horizon + 0.45], { size: ctx.narrow ? 18 : 22 });
    await ctx.play(AnimGroup([...marks.map((m) => m.show()), Write(S.landLab, { runTime: 0.8 })]));
  });

  // ================================================================== takeaway
  const KEEP = [
    { row: 'A transversal crosses two lines at two points, making 8 angles.', icon: (b) => FIG.icon(b, 'cross') },
    { row: [['Corresponding', K.gold], [' angles equal → parallel.', K.white]], icon: (b) => FIG.icon(b, 'corr') },
    { row: [['Alternate interior', K.pink], [' angles equal → parallel.', K.white]], icon: (b) => FIG.icon(b, 'alt') },
    { row: [['Same-side interior', K.peri], [' angles add to 180° → parallel.', K.white]], icon: (b) => FIG.icon(b, 'same') },
    { row: 'Two lines perpendicular to a third line (in a plane) → parallel.', icon: (b) => FIG.icon(b, 'perp') },
  ];
  beat('takeaway', {
    learn: 'What to keep: no walk proves two lines parallel, but one transversal’s angles can. Any one of these four tests proves it.',
    teach: 'Four tests for parallel lines.',
    ask: 'Name the four ways in this lesson to prove two lines parallel.',
    answer: 'Equal corresponding angles; equal alternate interior angles; same-side interior angles that add to 180°; two lines perpendicular to a third line in a plane.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: the leaning tower
  beat('teaser', {
    learn: 'Next: a bell tower that has leaned for over 800 years. Through the point where it stands, how many lines stand exactly upright?',
    teach: 'Next: Perpendicular Lines.',
    ask: 'Through a point on a line, how many lines are perpendicular to that line?',
    answer: 'The next lesson shows there is exactly one.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const region = [-4, -0.6, 4, 7.2];
    frameNow(ctx, region);
    const ground = Line([-4, 0], [4, 0], { stroke: K.white, width: 2, z: 5 });
    const hatch = [];
    for (let x = -3.8; x <= 3.8; x += 0.5) hatch.push(Line([x, 0], [x - 0.22, -0.26], { stroke: K.muted, width: 1, z: 2 }));
    const T = (S.tower = FIG.tower(ctx, [0, 0], 1));
    await ctx.play(AnimGroup([Create(ground, { runTime: 0.8 }), LaggedStart(hatch.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.05 })]));
    await ctx.play(LaggedStart(T.mobs.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.02 }));
    const base = new Dot([0, 0], { r: 5, z: 9 });
    const q = Text('?', { at: [2.2, 1.4], size: ctx.narrow ? 28 : 34, color: K.muted, z: 9 });
    await ctx.play(AnimGroup([FadeIn(base, { runTime: 0.4 }), Write(q, { runTime: 0.5 })]));
    await ctx.play(new Anim({ runTime: 2.4 }, { update: (a) => { T.lean = 4 + 1.5 * a; T.update(); }, finish: () => { T.lean = 5.5; T.update(); } }));
  });

  // the line t is lavender in the words as on screen (captions write it $t$, so "don’t" keeps its t)
  root.LESSON = { title: 'Proving Lines Parallel', beats, tint: [['t', K.lav, 'tex']] };
})(window);
