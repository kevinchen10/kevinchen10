// "The Parallel Postulate": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every point, line and tool is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (puzzle) resets it, so replaying the beats up to any step always rebuilds the same picture.
// The guess of "guess-count" is held: it is kept in S.held (the player replays it with the saved pick) and judged in "postulate".
// Colors: n pink, the perpendicular PD periwinkle, distances teal, line PA lavender, ∠1 and its copy ∠2 gold, compass marks
// gray, right-angle squares and arrow marks white; the learner's guess yellow, the truth blue; green and red only mean right
// and wrong.
// Colors in the words (LESSON.tint): n and its tip pink, PD periwinkle, PA lavender, ∠1 and ∠2 gold, distances teal, as on
// screen; at most three tinted symbols in a caption. Points and the white lines (ℓ, m, a, b, c) stay white in the words too.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, CH6 = root.CH6;
  const { polar } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (m) => m && m.scene;
  const flat = (ms) => [ms].flat(Infinity).filter(live);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = flat(ms); return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, ins) => ctx.frameNow(region, { insets: ins || {}, pad: pad(ctx) });
  const frame = (ctx, region, ins, runTime = 1) => ctx.frame(region, { insets: ins || {}, pad: pad(ctx), runTime });
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const tex = (s, at, o = {}) => new Label(s, Object.assign({ at, size: 18, color: K.white, z: 14 }, o));
  const dot = (p, o = {}) => new Dot(p, Object.assign({ r: 4.5, z: 13 }, o));
  // a point's name, pushed screen pixels off the point in the screen direction (dx, dy)
  const name = (ctx, s, p, dx, dy, o = {}) => tex(s, p, Object.assign({ dx: dx * ctx.uiScale, dy: dy * ctx.uiScale, size: ctx.narrow ? 17 : 18 }, o));
  const gray = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 14 : 16, color: K.muted, z: 14 }, o));
  const flashLine = (L, color = K.white) => E.ShowPassingFlash(Line(...L.ends(), { stroke: color, width: 3 }), { color, strokeWidth: 5, runTime: 1 });
  // a right-angle square that keeps its screen size while the camera moves
  function liveSquare(ctx, V, d1, d2, o = {}) {
    const m = FIG.square(V, d1, d2, 1, o);
    m.addUpdater((mm, sc) => {
      const k = (o.px || 13) * (sc.uiScale || 1) / sc.cam.s, u = [Math.cos(d1 * FIG.RAD), Math.sin(d1 * FIG.RAD)], v = [Math.cos(d2 * FIG.RAD), Math.sin(d2 * FIG.RAD)];
      const A = [V[0] + k * u[0], V[1] + k * u[1]];
      mm.pts = [A, [A[0] + k * v[0], A[1] + k * v[1]], [V[0] + k * v[0], V[1] + k * v[1]]];
    });
    return m;
  }
  const goldArc = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ dir: 'ccw', color: K.gold, rpx: ctx.narrow ? 26 : 32, fill: 0.15, size: ctx.narrow ? 16 : 18, z: 12, right: false }, o));
  const inner = (b, k = 0.05) => [b[0] + k, b[1] + k, b[2] - k, b[3] - k];

  // ---------------------------------------------------------------- the two halves of "exactly one" (hud, top of the stage)
  // [at least one] + [no more than one] = exactly one, in one row when it fits, else the boxes on one row and the sum below,
  // else each on its own row. Frames are thin gray; the part being worked on is white. Each box keeps a slot at its left
  // for a mark: a white check once that part is proved.
  const ONE = { least: 'at least one', most: 'no more than one', eq: '= exactly one' };
  const PAR = { least: 'at least one parallel', most: 'no more than one parallel', eq: '= exactly one parallel' };
  function halves(ctx, T) {
    const ui = ctx.uiScale, ins = ctx.insets;
    const left = ins.left + 8 * ui, right = ctx.size.w - ins.right - 8 * ui, avail = right - left, cx = (left + right) / 2;
    let size = ctx.narrow ? 15 : 17, lay;
    const build = (sz, rowsMode) => {
      const px = sz * ui, m = (s) => W.measure(s, { size: px }), padX = 10 * ui, slot = 20 * ui, h = Math.ceil(px * 1.25 + 12 * ui), gap = 10 * ui;
      const wl = m(T.least).w + 2 * padX + slot, wm = m(T.most).w + 2 * padX + slot, wp = m('+').w, we = m(T.eq).w;
      const rows = rowsMode === 1 ? [[['least', wl], ['plus', wp], ['most', wm], ['eq', we]]]
        : rowsMode === 2 ? [[['least', wl], ['plus', wp], ['most', wm]], [['eq', we]]]
          : [[['least', wl]], [['plus', wp], ['most', wm]], [['eq', we]]];
      const widths = rows.map((r) => r.reduce((s, [, w]) => s + w, 0) + gap * (r.length - 1));
      return { px, h, gap, padX, slot, rows, widths, ok: Math.max(...widths) <= avail };
    };
    for (const mode of ctx.narrow ? [2, 3] : [1, 2]) {
      for (let sz = size; sz >= 12; sz--) { const b = build(sz, mode); if (b.ok) { lay = b; size = sz; break; } }
      if (lay) break;
    }
    if (!lay) { size = 12; lay = build(12, 3); }
    const out = { frames: {}, labels: {}, boxes: {}, marks: {}, mobs: [], size };
    let y = ins.top + 6 * ui;
    for (let r = 0; r < lay.rows.length; r++) {
      let x = cx - lay.widths[r] / 2;
      const yc = y + lay.h / 2;
      for (const [id, w] of lay.rows[r]) {
        const isBox = id === 'least' || id === 'most';
        const text = id === 'plus' ? '+' : T[id];
        const at = isBox ? [x + lay.slot + (w - lay.slot) / 2, yc] : [x + w / 2, yc];
        const lab = Text(text, { space: 'hud', at, size, color: id === 'eq' ? K.muted : K.white, z: 31 });
        out.labels[id] = lab; out.mobs.push(lab);
        if (isBox) {
          const f = W.rectMob([x, y, w, lay.h], { stroke: K.muted, width: 1.5, z: 30 });
          out.frames[id] = f; out.boxes[id] = [x, y, w, lay.h]; out.mobs.push(f);
        }
        x += w + lay.gap;
      }
      y += lay.h + 6 * ui;
    }
    out.bottom = y;
    out.show = () => new LaggedStart([
      new AnimGroup([Create(out.frames.least, { runTime: 0.5 }), Write(out.labels.least, { runTime: 0.6 })]),
      Write(out.labels.plus, { runTime: 0.3 }),
      new AnimGroup([Create(out.frames.most, { runTime: 0.5 }), Write(out.labels.most, { runTime: 0.6 })]),
      Write(out.labels.eq, { runTime: 0.6 }),
    ], { lagRatio: 0.6 });
    // light up one part (white, thicker); the other goes back to gray
    out.focus = (id) => {
      const from = {};
      return new Anim({ runTime: 0.5 }, {
        begin: () => { for (const k of ['least', 'most']) from[k] = out.frames[k].style.stroke; },
        update: (a) => {
          for (const k of ['least', 'most']) {
            const on = id === 'both' || k === id;
            out.frames[k].set({ stroke: E.lerpColor(from[k], on ? K.white : K.muted, a), width: on ? 1.5 + a : 2.5 - a });
          }
        },
        finish: () => { for (const k of ['least', 'most']) { const on = id === 'both' || k === id; out.frames[k].set({ stroke: on ? K.white : K.muted, width: on ? 2.5 : 1.5 }); } },
      });
    };
    // a white check in a box's slot: that part is done (white, not green: a step done, not a judged answer)
    out.check = (id) => {
      const [x, y0, , h] = out.boxes[id], s = 6 * ui, c = [x + lay.padX * 0.6 + lay.slot / 2, y0 + h / 2];
      const m = new PathMob([[c[0] - s, c[1]], [c[0] - s * 0.35, c[1] + s * 0.7], [c[0] + s, c[1] - s * 0.8]], { space: 'hud', stroke: K.white, width: 2.2 * ui, z: 32, cap: 'round', join: 'round' });
      out.marks[id] = m; out.mobs.push(m);
      return Create(m, { runTime: 0.5 });
    };
    // a part that can't be proved: its words and frame go gray
    out.dim = (id) => new AnimGroup([
      E.Transform(out.labels[id], { color: K.muted }, { runTime: 0.6 }),
      new Anim({ runTime: 0.6 }, { update: (a) => out.frames[id].set({ stroke: E.lerpColor(K.white, K.muted, a), width: 2.5 - a }), finish: () => out.frames[id].set({ stroke: K.muted, width: 1.5, dash: `${5 * ui} ${4 * ui}` }) }),
    ]);
    out.hide = () => fadeAll(out.mobs);
    return out;
  }

  // the learner's held guess, as a small row under the halves: "your guess: Many" (the pick in yellow)
  const PICK_TEXT = { none: 'None', one: 'Exactly one', two: 'Two', many: 'Many' };
  function guessTag(ctx, g) {
    const ui = ctx.uiScale, ins = ctx.insets, sz = ctx.narrow ? 14 : 16;
    const y0 = S.halves ? S.halves.bottom : ins.top + 6 * ui, h = (ctx.narrow ? 22 : 26) * ui;
    const cx = ins.left + (ctx.size.w - ins.left - ins.right) / 2, yc = y0 + h / 2;
    const a = 'your guess:', b = PICK_TEXT[g] || '';
    const wa = W.measure(a, { size: sz * ui }).w, wb = W.measure(b, { size: sz * ui }).w, gap = 7 * ui, x0 = cx - (wa + gap + wb) / 2;
    const la = Text(a, { space: 'hud', at: [x0 + wa / 2, yc], size: sz, color: K.muted, z: 31 });
    const lb = Text(b, { space: 'hud', at: [x0 + wa + gap + wb / 2, yc], size: sz, color: K.guess, z: 31 });
    return { mobs: [la, lb], bottom: y0 + h, show: () => new AnimGroup([FadeIn(la, { runTime: 0.5 }), FadeIn(lb, { runTime: 0.5 })]) };
  }
  const topInset = (ctx) => {
    const b = S.tag ? S.tag.bottom : S.halves ? S.halves.bottom : null;
    return b == null ? {} : { top: Math.ceil(b + 4 * ctx.uiScale - ctx.insets.top) };
  };

  // ---------------------------------------------------------------- the puzzle figure
  // ℓ, the perpendicular PD and the tipping line n are one CH6.cross (A = P, B = D); they are shown one at a time. m is its own line.
  const pzBox = (ctx) => FIG.puzzleBox(ctx.narrow);
  function puzzleCross(ctx) {
    const box = pzBox(ctx);
    const X = CH6.cross(ctx.scene, {
      A: FIG.P, B: FIG.D, t: 90, h1: FIG.TILT0, h2: 0, box: inner(box),
      names: { l1: 'n', l2: '\\ell', t: '', A: '', B: '' }, labels: {},
      colors: { l1: K.pink, l2: K.white, t: K.peri },
      // ℓ's name below ℓ (m's name is below m), so the two names never share the narrow gap between the lines
      nameSide: { l2: -1 },
    });
    return X;
  }
  // the parallel marks on m and on ℓ, right of PD
  const marksOn = (ctx, y) => CH6.parallelMarks(ctx.scene, [0, y], [pzBox(ctx)[2], y], 1, { at: 0.62 });
  // a line through P (the line m)
  const lineM = (ctx, o = {}) => CH6.line(ctx.scene, FIG.P, [1, FIG.P[1]], Object.assign({ box: inner(pzBox(ctx)), name: 'm', nameSide: -1, z: 6 }, o));
  // ℓ, P and m with its arrow marks, drawn at once (postulate, resolve)
  function puzzleAgain(ctx) {
    const box = pzBox(ctx);
    S.ell = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: inner(box), name: '\\ell', nameSide: -1 });
    S.m = lineM(ctx);
    S.Pdot = dot(FIG.P);
    S.Plab = name(ctx, 'P', FIG.P, -14, -16);
    S.pm = [marksOn(ctx, 2), marksOn(ctx, 0)];
    return [...S.ell.mobs, ...S.m.mobs, S.Pdot, S.Plab, ...S.pm.flatMap((m) => m.mobs)];
  }

  // ================================================================== puzzle: the hook
  beat('puzzle', {
    learn: 'A line ℓ, and a point P that is not on it. Through P, how many lines never meet ℓ? This question troubled mathematicians for 2,000 years.',
    teach: 'Line ℓ and a point P off it.',
    ask: 'Point P is not on line ℓ. How many lines through P never meet ℓ?',
    answer: 'Exactly one. That there is at least one can be proved; that there is no more than one has to be assumed. The lesson shows why.',
  }, async (ctx) => {
    reset();
    ctx.say();
    frameNow(ctx, pzBox(ctx));
    const X = (S.X = puzzleCross(ctx));
    S.ell = X.lines.l2;
    await ctx.play(S.ell.show({ runTime: 1 }));
    S.Pdot = dot(FIG.P);
    S.Plab = name(ctx, 'P', FIG.P, -14, -16);
    await ctx.play(AnimGroup([FadeIn(S.Pdot, { runTime: 0.4 }), Write(S.Plab, { runTime: 0.5 })]));
    await ctx.play(Indicate(S.Pdot, { scale: 2, runTime: 0.7 }));
  });

  // ================================================================== parallel-word: the word, recalled
  beat('parallel-word', {
    learn: 'Recall: lines in one plane that never meet are *parallel*, written ∥. So the question is: how many lines through P are parallel to ℓ?',
    teach: 'Parallel: lines in a plane that never meet.',
    ask: 'What does it mean for two lines to be parallel?',
    answer: 'They lie in one plane and never meet. We write the sign ∥ between the two lines’ names.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = CH6.card(ctx, { name: 'Parallel lines', text: 'Two lines are parallel if they lie in one plane and never meet. We write the sign $\\parallel$ between their names.' }));
    await ctx.play(AnimGroup([frame(ctx, pzBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
  });

  // ================================================================== guess-count: the held guess
  const FOUR = [{ id: 'none', text: 'None' }, { id: 'one', text: 'Exactly one' }, { id: 'two', text: 'Two' }, { id: 'many', text: 'Many' }];
  beat('guess-count', {
    learn: 'Make a guess now; we’ll come back to it. Through P, how many lines are parallel to ℓ? Tap None, Exactly one, Two or Many below.',
    teach: 'Tap None, Exactly one, Two or Many.',
    ask: 'Through P, how many lines are parallel to ℓ?',
    answer: 'Held until the postulate: exactly one. At least one can be proved; that there is no second one has to be assumed.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, FOUR));
    await ctx.play(AnimGroup([S.card.hide(), frame(ctx, pzBox(ctx), { bottom: w.inset().bottom }, 0.8)]));
    S.card = null;
    await ctx.play(w.show());
    S.held = await ctx.ask(w, { default: 'one' });
    ctx.say('Your guess is saved, and it stays on screen. First, let’s see how much of the answer can be proved.', 'Guess saved.');
    // a tail after the pick (there is no reveal yet): P, then the line ℓ, the two things the question is about, pulse
    await ctx.play(Indicate(S.Pdot, { scale: 2, runTime: 0.8 }));
    await ctx.play(flashLine(S.ell));
    await ctx.play(Wait(0.6));
  });

  // ================================================================== recall-perp: the perpendicular, in two parts
  beat('recall-perp', {
    learn: 'The lesson on perpendicular lines asked the same about perpendiculars. Exactly one goes through P, proved in two parts.',
    teach: 'Perpendiculars: proved in two parts.',
    ask: 'How was it shown that exactly one perpendicular to ℓ passes through P?',
    answer: 'In two parts: at least one (one can be constructed) and no more than one (two would be parallel, yet both pass through P).',
  }, async (ctx) => {
    ctx.say();
    S.halves = halves(ctx, ONE);
    S.tag = guessTag(ctx, S.held);
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, pzBox(ctx), topInset(ctx), 0.8)]));
    S.opts = null;
    await ctx.play(S.tag.show());
    S.pd = S.X.lines.t;
    S.sqD = liveSquare(ctx, FIG.D, 0, 90);
    await ctx.play(S.pd.show({ runTime: 0.9 }));
    await ctx.play(Create(S.sqD, { runTime: 0.4 }));
    await ctx.play(S.halves.show());
  });

  // ================================================================== plan: the same plan for parallels
  beat('plan', {
    learn: 'So the plan for parallels looks the same: show that at least one line through P is parallel to ℓ, then that no more than one is.',
    teach: 'Plan: at least one, then no more.',
    ask: 'What is the plan for showing that exactly one parallel to ℓ passes through P?',
    answer: 'Prove that at least one parallel exists, then show that a second one is impossible.',
  }, async (ctx) => {
    ctx.say();
    const old = S.halves, oldTag = S.tag;
    S.halves = halves(ctx, PAR);
    S.tag = guessTag(ctx, S.held);
    await ctx.play(AnimGroup([old.hide(), fadeAll(oldTag.mobs, 0.4)]));
    await ctx.play(AnimGroup([S.halves.show(), S.tag.show(), frame(ctx, pzBox(ctx), topInset(ctx), 0.8)]));
  });

  // ================================================================== need-parallel: what "at least one" needs
  // a line drawn by eye: gray and dashed through p, tipped `deg`, r units each way, with a gray question mark at its right end
  function byEye(ctx, p, deg, r) {
    const ui = ctx.uiScale, b = polar(p, r, deg);
    const line = new PathMob([polar(p, r, 180 + deg), b], { stroke: K.muted, width: 1.6, dash: '6 5', z: 4, cap: 'round' });
    const q = Text('?', { at: b, dx: 12 * ui, dy: -6 * ui, size: ctx.narrow ? 22 : 24, color: K.muted, z: 14 });
    return { line, q, mobs: [line, q], show: () => new Succession([Create(line, { runTime: 0.9 }), Write(q, { runTime: 0.4 })]) };
  }
  beat('need-parallel', {
    learn: 'First, at least one. We need a line through P that surely never meets ℓ. One drawn by eye won’t do: we can’t follow it forever.',
    teach: 'Need: a line through P that never meets ℓ.',
    ask: 'Why isn’t a line drawn by eye through P enough to show that a parallel exists?',
    answer: 'It might look parallel and still meet ℓ far beyond the drawing; no one can follow it forever. We need a reason it never meets ℓ.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.halves.focus('least'));
    S.eye = byEye(ctx, FIG.P, 3, ctx.narrow ? 2.8 : 5.6);
    await ctx.play(S.eye.show());
    await ctx.play(Indicate(S.eye.q, { scale: 1.4, runTime: 0.7 }));
  });

  // ================================================================== why-parallel: which fact could promise it (the idea, as a guess)
  const WHY_SAY = {
    two: 'Yes: the Two Perpendiculars Test. Two lines perpendicular to one line are parallel, so they never meet.',
    look: 'Looks can’t show that lines never meet far away. A test can: two lines ⊥ to one line are parallel (Two Perpendiculars Test).',
    nope: 'This half can be proved: two lines perpendicular to one line are parallel, by the Two Perpendiculars Test.',
  };
  beat('why-parallel', {
    learn: 'Which fact we already have could promise that two lines never meet? Tap one of the three facts below.',
    teach: 'Tap one of the three facts.',
    ask: 'Which fact we already have could promise that a line through P never meets ℓ?',
    answer: 'The Two Perpendiculars Test: two lines perpendicular to a third line are parallel. So a line through P and ℓ should both be ⊥ to one line.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'two', text: 'Two lines ⊥ one line are parallel' }, { id: 'look', text: 'Looking evenly spaced proves it' }, { id: 'nope', text: 'Nothing: it must be assumed' }]));
    await ctx.play(frame(ctx, pzBox(ctx), Object.assign(topInset(ctx), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'two' });
    ctx.say(WHY_SAY[g], 'Two Perpendiculars Test.');
    await ctx.play(w.reveal('two'));
    // a tail after the reveal: the one line we already have that is ⊥ ℓ, PD, flashes, and its square pulses
    await ctx.play(AnimGroup([flashLine(S.pd, K.peri), Indicate(S.sqD, { scale: 1.5, runTime: 0.8 })]));
  });

  // ================================================================== step-perp: the perpendicular PD
  beat('step-perp', {
    learn: 'We want a line that both ℓ and our new line are ⊥ to. Use PD, the perpendicular from P to ℓ; it meets ℓ at D.',
    teach: 'Step 1: the perpendicular PD.',
    ask: 'Why does the construction start with the perpendicular from P to ℓ?',
    answer: 'ℓ and the new line must both be perpendicular to one line, and the new line passes through P: the perpendicular from P to ℓ (Perpendicular Through a Point off a Line). It meets ℓ at D.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, pzBox(ctx), topInset(ctx), 0.8)]));
    S.opts = null;
    await ctx.play(flashLine(S.pd, K.peri));
    S.Ddot = dot(FIG.D);
    S.Dlab = name(ctx, 'D', FIG.D, 14, 16);
    await ctx.play(AnimGroup([FadeIn(S.Ddot, { runTime: 0.4 }), Write(S.Dlab, { runTime: 0.5 })]));
    await ctx.play(Indicate(S.Ddot, { scale: 2, runTime: 0.6 }));
  });

  // ================================================================== step-perp2: line m at P
  beat('step-perp2', {
    learn: 'Now draw the new line ⊥ PD at P. P is on PD, so by Perpendicular Through a Point on a Line, there is exactly one: call it m.',
    teach: 'Step 2: line m ⊥ PD at P.',
    ask: 'How is line m drawn, and why is there just one such line?',
    answer: 'Perpendicular to line PD at P. P is on PD, and by Perpendicular Through a Point on a Line there is exactly one.',
  }, async (ctx) => {
    ctx.say();
    S.m = lineM(ctx);
    // the line drawn by eye gives way to the constructed one
    await ctx.play(AnimGroup([fadeAll(S.eye ? S.eye.mobs : [], 0.6), S.m.show({ runTime: 1 })]));
    S.eye = null;
    S.sqP = liveSquare(ctx, FIG.P, 270, 0);
    await ctx.play(Create(S.sqP, { runTime: 0.4 }));
  });

  // ================================================================== at-least: the first half is done
  beat('at-least', {
    learn: 'm and ℓ are both ⊥ PD, so m ∥ ℓ by the Two Perpendiculars Test: matching arrow marks. At least one parallel: half the plan is done.',
    teach: 'At least one parallel: done.',
    ask: 'What has been proved so far, and why?',
    answer: 'That through P there is at least one line parallel to ℓ: line m. Both m and ℓ are perpendicular to PD (Two Perpendiculars Test).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate([S.sqD, S.sqP], { scale: 1.5, runTime: 0.8 }));
    S.pm = [marksOn(ctx, 2), marksOn(ctx, 0)];
    await ctx.play(LaggedStart(S.pm.map((m) => m.show()), { lagRatio: 0.5 }));
    await ctx.play(S.halves.check('least'));
    await ctx.play(Indicate(S.halves.labels.least, { scale: 1.1, runTime: 0.6 }));
  });

  // ================================================================== second-line: a second line through P
  const meetText = (u) => ['\\text{meets }\\ell', `\\text{${FIG.units(u)} units}`, '\\text{from }D'];
  // the tip of n from m: a thin pink arc at P and its measure in pink above n
  function tipMarks(ctx) {
    const X = S.X, h = () => X.state().h1;
    const arc = AN.arc(ctx.scene, FIG.P, () => polar(FIG.P, 1, 0), () => polar(FIG.P, 1, h()), { dir: 'short', color: K.pink, rpx: ctx.narrow ? 46 : 56, width: 2, label: '', right: false, z: 11 });
    const fmt = (d) => { const a = Math.abs(d); return a < 0.95 ? `${Math.round(a * 1000) / 1000}` : `${Math.round(a)}`; };
    const lab = new Label('', { at: () => polar(FIG.P, ctx.narrow ? 2.1 : 2.4, Math.max(h(), 0) + 11), size: ctx.narrow ? 16 : 18, color: K.pink, z: 14 });
    lab.addUpdater((m) => m.setContent(`${fmt(h())}^{\\circ}`));
    return { arc, lab, mobs: [arc, lab] };
  }
  beat('second-line', {
    learn: 'Now the other half. P is 2 units above ℓ. Could a second line through P miss ℓ? Line n, tipped 12° from m, meets ℓ 9.4 units from D.',
    teach: 'A second line n through P, tipped 12°.',
    ask: 'Line n passes through P, tipped 12° from m. Does it meet ℓ?',
    answer: 'Yes: 9.4 units from D, off to the left of the drawing.',
  }, async (ctx) => {
    // the teal distances and the pink line, in the words too (the pink 12° is labeled on n itself; three tints at most)
    ctx.tint([['2 units', K.teal, 'text'], ['9.4 units', K.teal, 'text']]);
    ctx.say();
    const X = S.X;
    await ctx.play(S.halves.focus('most'));
    // the distance from P to ℓ, in teal beside PD: the unit the readouts count in
    S.two = Text('2', { at: [0, 1], dx: -10 * ctx.uiScale, align: 'right', size: ctx.narrow ? 16 : 18, color: K.teal, z: 14 });
    await ctx.play(AnimGroup([Write(S.two, { runTime: 0.5 }), E.ShowPassingFlash(Line(FIG.P, FIG.D, { stroke: K.teal, width: 3 }), { color: K.teal, strokeWidth: 5, runTime: 1 })]));
    S.n = X.lines.l1;
    await ctx.play(S.n.show({ runTime: 1 }));
    S.tip = tipMarks(ctx);
    await ctx.play(AnimGroup([S.tip.arc.show(), FadeIn(S.tip.lab, { runTime: 0.5 })]));
    S.mm = X.meetMark({ name: '', from: 'B', color: K.teal, text: meetText });
    await ctx.play(S.mm.show());
  });

  // ================================================================== tip-n: the explore
  const TIP_DONE = 'Tipped 1°, n still meets ℓ, about 115 units from D. The smaller the tip, the farther away the two lines meet.';
  beat('tip-n', {
    learn: 'Drag the white handle on the pink line n to turn it about P. Tip n closer to m, down to 1°, and watch the teal distance.',
    teach: 'Drag the white handle on the pink line n.',
    ask: 'Turn n closer to m. Does it still meet ℓ? Where?',
    answer: 'Yes: at 1° it meets ℓ about 115 units from D (114.6). The smaller the tip, the farther away the meeting point.',
  }, async (ctx) => {
    ctx.tint([['1°', K.pink, 'text'], ['115 units', K.teal, 'text']]);
    ctx.say();
    const X = S.X, st = ctx.store;
    const turn = (S.turn = X.turn('l1', { range: [-30, 30], snap: 1, handleAt: 4, label: 'Line n: drag the white handle to turn it about P' }));
    const doneSay = () => ctx.say(TIP_DONE, 'Small tips meet far away.');
    if (ctx.rebuilding) {
      X.setHeading('l1', st.h === -1 ? -1 : 1);
      turn.lock();
      doneSay();
      return;
    }
    await ctx.play(FadeIn(turn.mobs.filter((m) => m.style.opacity !== 0 && !(m.attrs && m.attrs['data-turn'])), { runTime: 0.5 }));
    // n never rests at 0°: there it would lie on m itself, and the readout's "never meet" could pass for a second parallel
    let side = 1;
    turn.on((p) => {
      if (p.h === 0) { turn.setDraft(side); return; }
      side = Math.sign(p.h);
      if (Math.abs(p.h) === 1 && !st.hit) { st.hit = true; st.h = p.h; try { doneSay(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!st.hit, autoComplete: () => { X.setHeading('l1', 1); st.hit = true; st.h = 1; doneSay(); } });
    turn.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== tiny-tilt: drawings can't settle it
  beat('tiny-tilt', {
    learn: 'At 0.1° they meet 1,146 units away; at 0.001°, over 100,000. No drawing could tell such a line from one that never meets ℓ.',
    teach: 'Drawings can’t settle it.',
    ask: 'Why can’t a drawing decide whether a second parallel through P exists?',
    answer: 'A line tipped a tiny angle meets ℓ extremely far away (0.1°: 1,145.9 units; 0.001°: 114,591.6 units), far beyond any drawing.',
  }, async (ctx) => {
    // "1°" would also catch the end of "0.001°": it goes, and the tip and distance of this beat come in
    ctx.tint([['1°', null], ['0.1°', K.pink, 'text'], ['1,146 units', K.teal, 'text'], ['100,000', K.teal, 'text']]);
    ctx.say();
    const X = S.X, sg = X.state().h1 < 0 ? -1 : 1, far = FIG.FAR;
    if (S.turn) S.turn.lock();
    await ctx.play(fadeAll(S.turn ? S.turn.mobs : [], 0.4));
    // the readout counts up while n tips from 1 degree to 0.1
    await ctx.play(X.turnTo('l1', sg * far.tilt, { runTime: 2.2 }));
    // the far view: two long copies of ℓ and n replace the clipped lines, and the camera pulls back until the drawing is a speck
    // (their arrowheads end just inside the framed region, clear of the page arrows)
    const span = sg > 0 ? far.span : [-far.span[1], -far.span[0]];
    S.farL = CH6.line(ctx.scene, [0, 0], [1, 0], { span, z: 4 });
    S.farN = CH6.line(ctx.scene, FIG.P, polar(FIG.P, 1, sg * far.tilt), { span, color: K.pink, z: 5 });
    ctx.scene.add(S.farL.path, S.farN.path, ...S.farL.heads, ...S.farN.heads);
    S.base = flat([S.ell.mobs, S.pd.mobs, S.n.mobs, S.m.mobs, S.Pdot, S.Plab, S.Ddot, S.Dlab, S.two, S.sqD, S.sqP, S.pm.map((m) => m.mobs)]);
    ctx.scene.remove(...flat([S.ell.path, S.ell.heads, S.n.path, S.n.heads]));
    const box = pzBox(ctx);
    S.speck = new PathMob([[box[0], box[1]], [box[2], box[1]], [box[2], box[3]], [box[0], box[3]]], { closed: true, stroke: K.muted, width: 1.5, z: 3 });
    const region = sg > 0 ? far.region : [-far.region[2], far.region[1], -far.region[0], far.region[3]];
    await ctx.play(AnimGroup([fadeAll([S.base, S.tip.mobs, S.mm.mobs], 0.6), FadeIn(S.speck, { runTime: 0.8 }), frame(ctx, region, topInset(ctx), 2.4)]));
    const C = [-sg * FIG.reach(far.tilt), 0];
    S.farDot = new Dot(C, { r: 5, style: { fill: K.teal, stroke: 'none' }, z: 16 });
    // the words above the dot: one row on a wide stage, two rows on a narrow one (one row would run off the right edge)
    const ui = ctx.uiScale, fs = ctx.narrow ? 14 : 16, rowH = Math.ceil(fs * ui * 1.3);
    const farRows = ctx.narrow ? ['they meet here:', `${FIG.units(FIG.reach(far.tilt))} units from D`] : [`they meet here: ${FIG.units(FIG.reach(far.tilt))} units from D`];
    S.farLab = farRows.map((t, i) => Text(t, { at: C, dy: -24 * ui - (farRows.length - 1 - i) * rowH, size: fs, color: K.teal, z: 16, align: sg > 0 ? 'left' : 'right', dx: -sg * 6 * ui }));
    S.speckLab = gray(ctx, 'our drawing', [0, box[1]], { dy: 18 * ui });
    await ctx.play(LaggedStart([FadeIn(S.farDot, { runTime: 0.4 }), new AnimGroup(S.farLab.map((m) => Write(m, { runTime: 0.7 }))), Write(S.speckLab, { runTime: 0.5 })], { lagRatio: 0.6 }));
    // the tiniest tip, in words, at the bottom: the tip in pink, the distance in teal; one row when it fits between the side
    // insets, else two
    const left = ctx.insets.left + 6 * ui, right = ctx.size.w - ctx.insets.right - 6 * ui, y = ctx.size.h - ctx.insets.bottom - 18 * ui, cx = (left + right) / 2;
    const a = 'tipped 0.001°:', b = `they meet ${FIG.units(FIG.reach(0.001))} units from D`;
    const wOf = (t, sz) => W.measure(t, { size: sz * ui }).w, gapOf = (sz) => wOf('a a', sz) - wOf('aa', sz);
    const oneW = (sz) => wOf(a, sz) + gapOf(sz) + wOf(b, sz);
    let tsz = fs, one = oneW(tsz) <= right - left;
    while (tsz > 12 && (one ? oneW(tsz) : Math.max(wOf(a, tsz), wOf(b, tsz))) > right - left) tsz--;
    if (one) {
      const x0 = cx - oneW(tsz) / 2;
      S.tiny = [Text(a, { space: 'hud', at: [x0, y], align: 'left', size: tsz, color: K.pink, z: 31 }),
        Text(b, { space: 'hud', at: [x0 + wOf(a, tsz) + gapOf(tsz), y], align: 'left', size: tsz, color: K.teal, z: 31 })];
    } else {
      const rowH = Math.ceil(tsz * ui * 1.3);
      S.tiny = [Text(a, { space: 'hud', at: [cx, y - rowH], size: tsz, color: K.pink, z: 31 }), Text(b, { space: 'hud', at: [cx, y], size: tsz, color: K.teal, z: 31 })];
    }
    await ctx.play(new LaggedStart(S.tiny.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.4 }));
  });

  // ================================================================== try-prove: suppose a second parallel
  beat('try-prove', {
    learn: 'So we need a proof that no second line through P misses ℓ. As with perpendiculars: suppose one does, and hunt for a contradiction.',
    teach: 'Suppose a second parallel through P.',
    ask: 'How would an indirect proof of “no more than one parallel” begin?',
    answer: 'By supposing that a second line through P, other than m, never meets ℓ, and then looking for a contradiction.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X;
    await ctx.play(AnimGroup([fadeAll([S.farDot, S.farLab, S.speckLab, S.tiny, S.speck], 0.4)]));
    await ctx.play(frame(ctx, pzBox(ctx), topInset(ctx), 2));
    ctx.scene.remove(...flat([S.farL.mobs, S.farN.mobs]));
    X.setHeading('l1', 4);
    S.n.dash([7, 5]);
    await ctx.play(FadeIn(S.base, { runTime: 0.6 }));
    const box = pzBox(ctx);
    // on a narrow stage in two rows at the left edge, so it ends well left of PD's arrowhead and the name P
    S.sup = ctx.narrow
      ? [new Label('\\text{suppose:}', { at: [box[0] + 0.15, 3.15], align: 'left', size: 13, color: K.muted, z: 14 }),
        new Label('n \\parallel \\ell', { at: [box[0] + 0.15, 3.15], dy: 18 * ctx.uiScale, align: 'left', size: 13, color: K.muted, z: 14 })]
      : [new Label('\\text{suppose: } n \\parallel \\ell', { at: [3.6, 3.05], size: 16, color: K.muted, z: 14 })];
    await ctx.play(LaggedStart(S.sup.map((m) => Write(m, { runTime: 0.7 })), { lagRatio: 0.5 }));
    await ctx.play(Indicate(S.halves.labels.most, { scale: 1.1, runTime: 0.6 }));
  });

  // ================================================================== confess: the plan can't work
  beat('confess', {
    learn: 'I have to confess: that plan can’t work. From the postulates and theorems we have, no contradiction can ever be found.',
    teach: 'The second half can’t be proved.',
    ask: 'Can “no more than one parallel” be proved from the postulates and theorems so far?',
    answer: 'No. Supposing a second parallel never leads to a contradiction with them, so this half must be assumed instead.',
  }, async (ctx) => {
    ctx.say();
    const box = pzBox(ctx);
    // under ℓ at the left; on a narrow stage in two rows, so it ends before line PD and the name D
    const rowPx = Math.ceil(14 * ctx.uiScale * 1.3);
    S.noC = ctx.narrow ? ['no', 'contradiction'].map((t, i) => gray(ctx, t, [box[0] + 0.25, -0.4], { align: 'left', dy: i * rowPx }))
      : [gray(ctx, 'no contradiction', [box[0] + 0.25, -0.55], { align: 'left' })];
    await ctx.play(AnimGroup([S.halves.dim('most'), ...S.noC.map((m) => Write(m, { runTime: 0.8 }))]));
    await ctx.play(Indicate(S.noC, { scale: 1.1, runTime: 0.6 }));
  });

  // ================================================================== euclid: the timeline begins
  const TB = (ctx) => (ctx.narrow ? FIG.TIME.narrowBox : FIG.TIME.box);
  beat('euclid', {
    learn: 'Around 300 B.C., the Greek mathematician Euclid built geometry on a few starting rules. One said much the same as “only one parallel”.',
    teach: 'About 300 B.C.: Euclid starts from it.',
    ask: 'Who first made a rule like “only one parallel” part of geometry, and as what?',
    answer: 'Euclid, around 300 B.C., as one of the starting rules his geometry was built on.',
  }, async (ctx) => {
    await wipe(ctx);
    S.halves = null; S.tag = null;
    ctx.say();
    frameNow(ctx, TB(ctx));
    const n = ctx.narrow, x0 = FIG.TIME.x0(n), x1 = FIG.TIME.x1(n);
    S.axis = new PathMob([[x0, 0], [x1, 0]], { stroke: K.muted, width: 2, z: 5, cap: 'round' });
    S.t0 = new PathMob([[x0, -0.25], [x0, 0.25]], { stroke: K.white, width: 2.5, z: 6, cap: 'round' });
    S.t0a = Text('about 300 B.C.', { at: [x0 - 0.15, 0.5], align: 'left', valign: 'bottom', size: n ? 15 : 17, color: K.white, z: 14 });
    S.t0b = gray(ctx, 'Euclid', [x0 - 0.15, -0.45], { align: 'left', valign: 'top' });
    await ctx.play(Create(S.axis, { runTime: 1 }));
    await ctx.play(LaggedStart([Create(S.t0, { runTime: 0.4 }), Write(S.t0a, { runTime: 0.6 }), Write(S.t0b, { runTime: 0.5 })], { lagRatio: 0.5 }));
  });

  // ================================================================== history: 2,000 years of attempts
  beat('history', {
    learn: 'It looked provable from the other rules, so people tried for 2,000 years. In the 1800s they saw why they failed: no contradiction comes.',
    teach: '2,000 years of trying.',
    ask: 'Why did 2,000 years of attempts to prove it fail?',
    answer: 'Supposing more than one parallel never leads to a contradiction, so the statement cannot be proved from the other rules.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, x0 = FIG.TIME.x0(n), x1 = FIG.TIME.x1(n), N = n ? 22 : 36;
    S.tries = Array.from({ length: N }, (_, i) => {
      const x = x0 + (x1 - x0) * (i + 0.5) / N, hh = 0.12 + 0.1 * ((i * 7) % 3);
      return new PathMob([[x, -hh], [x, hh]], { stroke: K.muted, width: 1.5, z: 5, cap: 'round' });
    });
    // above the date labels (their bottoms sit at y = 0.5), stacked in screen px so it clears them at any text size
    const dateH = W.measure('about 300 B.C.', { size: (n ? 15 : 17) * ctx.uiScale }).h;
    S.triesLab = gray(ctx, 'about 2,000 years of attempts', [0, 0.5], { valign: 'bottom', dy: -(dateH + 6 * ctx.uiScale) });
    await ctx.play(AnimGroup([LaggedStart(S.tries.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.15 }), new Succession([Wait(0.4), Write(S.triesLab, { runTime: 0.8 })])]));
    S.t1 = new PathMob([[x1, -0.25], [x1, 0.25]], { stroke: K.white, width: 2.5, z: 6, cap: 'round' });
    S.t1a = Text('1800s', { at: [x1 + 0.15, 0.5], align: 'right', valign: 'bottom', size: n ? 15 : 17, color: K.white, z: 14 });
    S.t1b = gray(ctx, 'other geometries', [x1 + 0.15, -0.45], { align: 'right', valign: 'top' });
    await ctx.play(LaggedStart([Create(S.t1, { runTime: 0.4 }), Write(S.t1a, { runTime: 0.5 }), Write(S.t1b, { runTime: 0.6 })], { lagRatio: 0.5 }));
  });

  // ================================================================== postulate-word: we agree to it
  beat('postulate-word', {
    learn: 'Recall: a *postulate* is a statement we agree to accept without proof. If we want “exactly one parallel”, we have to agree to it.',
    teach: 'So we assume it.',
    ask: 'What is a postulate?',
    answer: 'A statement we agree to accept without proof, as a starting point for proving other statements.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = CH6.card(ctx, { name: 'Postulate', text: 'A statement we agree to accept without proof, as a starting point.' }));
    await ctx.play(AnimGroup([frame(ctx, TB(ctx), { top: card.inset().top }, 0.8), card.show()]));
  });

  // ================================================================== postulate: the Parallel Postulate, and the held guess judged
  const POSTULATE = { name: 'The Parallel Postulate', text: 'Through a point not on a line, there is exactly one line parallel to the line.' };
  const POST_SAY = {
    one: 'This is the Parallel Postulate. You guessed exactly one: right, and now you know it’s an agreement, not a proof.',
    many: 'This is the Parallel Postulate: exactly one. You guessed more. In some geometries that’s true; in ours, we agree on one.',
    two: 'This is the Parallel Postulate: exactly one. You guessed more. In some geometries that’s true; in ours, we agree on one.',
    none: 'This is the Parallel Postulate: exactly one. There’s never none: we built one from two perpendiculars.',
  };
  beat('postulate', {
    learn: 'This is the Parallel Postulate: exactly one, agreed to, not proved. Compare it with your guess from the start.',
    teach: 'The Parallel Postulate.',
    ask: 'State the Parallel Postulate. Was your first guess right?',
    answer: 'Through a point not on a line, there is exactly one line parallel to the line. The right guess was “Exactly one”.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say(POST_SAY[S.held] || POST_SAY.one, 'The Parallel Postulate.');
    const card = (S.card = CH6.card(ctx, POSTULATE));
    const w = (S.opts = options(ctx, FOUR));
    frameNow(ctx, pzBox(ctx), { top: card.inset().top, bottom: w.inset().bottom });
    const base = puzzleAgain(ctx);
    await ctx.play(AnimGroup([FadeIn(base, { runTime: 0.6 }), card.show()]));
    await ctx.play(w.show());
    w.setDraft(S.held || 'one');
    w.lock();
    await ctx.play(w.reveal('one'));
    await ctx.play(card.flash());
  });

  // ================================================================== construct-need: the postulate doesn't say where
  const CON = FIG.CON;
  const conBox = (ctx) => (ctx.narrow ? CON.narrowBox : CON.box);
  // A, wherever it sits on ℓ (any-A slides it), and the heading of line AP from there: line PA, ∠1 at A and its copy ∠2 at P
  // follow it
  const conA = () => (S.slA ? S.slA.point() : CON.A);
  const angA = () => { const A = conA(); return Math.atan2(CON.P[1] - A[1], CON.P[0] - A[0]) / FIG.RAD; };
  beat('construct-need', {
    learn: 'We already drew the parallel with two perpendiculars. There’s a second way to draw it, with one copied angle at P.',
    teach: 'Another way to draw the parallel through P.',
    ask: 'What other way is there to draw the parallel through P?',
    answer: 'Copy one angle at P instead of drawing two perpendiculars.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null; S.opts = null; S.slA = null;
    ctx.say();
    const box = conBox(ctx);
    frameNow(ctx, box);
    S.ell = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: inner(box), name: '\\ell', nameSide: 1 });
    S.Pdot = dot(CON.P);
    S.Plab = name(ctx, 'P', CON.P, -16, -12);
    await ctx.play(AnimGroup([S.ell.show({ runTime: 0.8 }), FadeIn(S.Pdot, { runTime: 0.4 }), Write(S.Plab, { runTime: 0.5 })]));
    // the first way, faint: the perpendicular from P to ℓ and line m perpendicular to it at P, each with its square
    const F = [CON.P[0], 0];
    S.oldPD = CH6.line(ctx.scene, CON.P, F, { span: [0, CON.P[1]], color: K.peri, arrows: false, z: 4 });
    S.oldM = CH6.line(ctx.scene, CON.P, [1, CON.P[1]], { box: inner(box), name: 'm', nameSide: 1, z: 4 });   // its name above it, clear of ℓ's
    S.oldSq = [liveSquare(ctx, F, 0, 90), liveSquare(ctx, CON.P, 270, 0)];
    S.old = [...S.oldPD.mobs, ...S.oldM.mobs, ...S.oldSq];
    await ctx.play(new LaggedStart([FadeIn(S.oldPD.mobs, { runTime: 0.6, to: 0.45 }), FadeIn(S.oldM.mobs, { runTime: 0.6, to: 0.45 }), FadeIn(S.oldSq, { runTime: 0.5, to: 0.45 })], { lagRatio: 0.6 }));
  });

  // ================================================================== construct-idea: what the tests need first
  beat('construct-idea', {
    learn: 'Our tests for parallel lines all use the angles made where one line crosses two others. So what must we draw first, through P?',
    teach: 'Ask: what must we draw first?',
    ask: 'The tests for parallel lines use the angles made where one line crosses two others. What must be drawn first?',
    answer: 'A line crossing both ℓ and the new line: a transversal. The new line passes through P, so the transversal goes through P and crosses ℓ somewhere.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart([flashLine(S.ell), Indicate(S.Pdot, { scale: 2, runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(Wait(0.8));
  });

  // ================================================================== construct-intro: line PA
  beat('construct-intro', {
    learn: 'A line through P that crosses ℓ: pick any point A on ℓ and draw line PA. It is a *transversal*, crossing ℓ at A and the new line at P.',
    teach: 'Pick A on ℓ. Draw line PA.',
    ask: 'How does the construction of the parallel through P begin, and why?',
    answer: 'Pick any point A on ℓ and draw line PA: a transversal, crossing ℓ at A and the parallel-to-be at P, so the angle tests can be used.',
  }, async (ctx) => {
    ctx.say();
    const box = conBox(ctx);
    // the faint first way goes: the second construction starts
    await ctx.play(fadeAll(S.old || [], 0.5));
    S.old = null;
    S.Adot = dot(CON.A);
    S.Alab = name(ctx, 'A', CON.A, 14, 16);
    await ctx.play(AnimGroup([FadeIn(S.Adot, { runTime: 0.4 }), Write(S.Alab, { runTime: 0.5 })]));
    S.pa = CH6.line(ctx.scene, conA, CON.P, { box: inner(box, 0.15), color: K.lav, z: 5 });
    await ctx.play(S.pa.show({ runTime: 1 }));
  });

  // ================================================================== angle-1: the angle at A
  beat('angle-1', {
    learn: 'Four angles open around A. Call one of them ∠1: the one above ℓ and to the right of line PA, marked in gold.',
    teach: '∠1 at A.',
    ask: 'Where is ∠1?',
    answer: 'At A, between line PA and ℓ: above ℓ and to the right of PA.',
  }, async (ctx) => {
    ctx.say();
    S.a1 = goldArc(ctx, conA, () => [conA()[0] + 1, 0], CON.P, { label: '1' });
    await ctx.play(S.a1.show());
    await ctx.play(S.a1.flash());
  });

  // ================================================================== copy-arcs: equal arcs around A and P
  beat('copy-arcs', {
    learn: 'Now give P the same angle in the same spot: copy ∠1 as in the lesson on constructions, starting with equal arcs around A and P.',
    teach: 'Equal arcs around A and around P.',
    ask: 'What is the first step in copying ∠1 at P?',
    answer: 'Swing an arc around A that crosses both sides of ∠1, then an arc of the same radius around P, crossing line PA beyond P.',
  }, async (ctx) => {
    ctx.say();
    const C = (S.comp = CH6.compass(ctx.scene));
    await ctx.play(C.arc(CON.A, CON.r, -14, 64, { runTime: 1.1 }));
    await ctx.play(C.arc(CON.P, CON.r, -14, 64, { runTime: 1.1 }));
    S.cross1 = [new Dot(CON.B1, { r: 3.5, style: { fill: K.muted, stroke: 'none' }, z: 8 }), new Dot(CON.C1, { r: 3.5, style: { fill: K.muted, stroke: 'none' }, z: 8 }),
      new Dot(CON.C2, { r: 3.5, style: { fill: K.muted, stroke: 'none' }, z: 8 })];
    await ctx.play(LaggedStart(S.cross1.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.4 }));
  });

  // ================================================================== copy-gap: the gap carried over
  beat('copy-gap', {
    learn: 'Open the compass to the gap between the two gray dots near A. From the gray dot above P, swing that gap onto P’s arc.',
    teach: 'Copy the gap; mark a point on P’s arc.',
    ask: 'How is the size of ∠1 carried over to P?',
    answer: 'By the gap between the arc’s two crossings at A: swung from P’s crossing on line PA, it marks a point on P’s arc.',
  }, async (ctx) => {
    ctx.say();
    const C = S.comp;
    await ctx.play(C.measure(CON.C1, CON.B1, { runTime: 0.9 }));
    await ctx.play(C.arc(CON.C2, CON.chord, CON.toB2 - 16, CON.toB2 + 16, { runTime: 1 }));
    S.newPt = new Dot(CON.B2, { r: 4, z: 9 });
    await ctx.play(FadeIn(S.newPt, { runTime: 0.4 }));
    await ctx.play(Indicate(S.newPt, { scale: 2, runTime: 0.6 }));
  });

  // ================================================================== copy-m: line m and ∠2
  beat('copy-m', {
    learn: 'Draw line m from P through the new point. The angle at P above m and right of PA is ∠2: a copy of ∠1, so they’re equal.',
    teach: 'Line m through P: ∠2 = ∠1.',
    ask: 'Where is ∠2, and how does it compare with ∠1?',
    answer: 'At P, above m and to the right of line PA: the same spot as ∠1 at A. It has the same measure as ∠1.',
  }, async (ctx) => {
    ctx.say();
    const box = conBox(ctx);
    const se = S.comp.straightedge(CON.P, CON.B2, { box: inner(box) });
    await ctx.play(se.anim);
    S.mLine = se.line;
    S.mLab = new Label('m', { at: () => { const e = se.line.ends(), R = e[0][0] > e[1][0] ? e[0] : e[1]; return [R[0] - 0.35, R[1]]; }, dy: 14 * ctx.uiScale, size: 18, z: 14 });
    await ctx.play(Write(S.mLab, { runTime: 0.5 }));
    S.a2 = goldArc(ctx, CON.P, polar(CON.P, 1, 0), () => polar(CON.P, 1, angA()), { label: '2' });
    await ctx.play(AnimGroup([S.comp.clear(), fadeAll([S.cross1, S.newPt], 0.6), S.a2.show()]));
    await ctx.play(AnimGroup([S.a1.flash(), S.a2.flash()]));
  });

  // ================================================================== copy-why: the Corresponding Angles Test
  const COPY_SAY = {
    corr: '∠1 and ∠2 sit in the same spot at their crossings: corresponding, and equal. By the Corresponding Angles Test, m ∥ ℓ.',
    post: 'The postulate says there’s only one parallel through P; it doesn’t say which line it is. Equal corresponding angles prove m is.',
    alt: '∠1 and ∠2 are in the same spot at each crossing: corresponding, not alternate. The Corresponding Angles Test gives m ∥ ℓ.',
  };
  beat('copy-why', {
    learn: 'Why is m parallel to ℓ? Tap one of the three reasons below.',
    teach: 'Tap the reason m ∥ ℓ.',
    ask: 'Why is the constructed line m parallel to ℓ?',
    answer: '∠1 and ∠2 are equal corresponding angles made by m, ℓ and the transversal PA, so m ∥ ℓ by the Corresponding Angles Test.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'corr', text: 'Corresponding Angles Test' }, { id: 'alt', text: 'Alternate Interior Angles Test' }, { id: 'post', text: 'The Parallel Postulate' }]));
    await ctx.play(frame(ctx, conBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'corr' });
    ctx.say(COPY_SAY[g], 'Corresponding angles: m ∥ ℓ.');
    const box = conBox(ctx);
    // one mark on each line, at the same x, halfway between the left edge and A (clear of the left arrowheads on phones)
    const xm = (box[0] + CON.A[0]) / 2;
    S.cm = [CH6.parallelMarks(ctx.scene, [xm - 0.1, CON.P[1]], [xm + 0.1, CON.P[1]], 1), CH6.parallelMarks(ctx.scene, [xm - 0.1, 0], [xm + 0.1, 0], 1)];
    await ctx.play(AnimGroup([w.reveal('corr'), ...S.cm.map((m) => m.show())]));
    // a tail after the reveal: the two equal corresponding angles pulse
    await ctx.play(AnimGroup([S.a1.flash(), S.a2.flash()]));
  });

  // ================================================================== any-A: any point A gives the same m
  const A_DONE = 1.8, A_AT = 2;   // done once A is a unit right of the spot under P; a replay puts it at x = 2
  const ANY_DONE = 'Wherever A sits, ∠2 still equals ∠1, and the copy lands on the same line m: the one parallel through P.';
  beat('any-A', {
    learn: 'Does it matter where A is? Slide the white dot A along ℓ, past the spot under P, and watch ∠1, its copy ∠2, and line m.',
    teach: 'Drag the white dot A along line ℓ.',
    ask: 'Does the construction depend on where A is chosen on ℓ?',
    answer: 'No. Wherever A is, ∠2 is a copy of ∠1 (47.7° at the start, 118.6° with A at x = 2), and the line through P is always the same line m.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store, box = conBox(ctx), ui = ctx.uiScale, rg = ctx.narrow ? [-2.6, 2.9] : [-5, 4.6];
    // the two gold measures at the top, always equal
    const fmt = (d) => `${CH6.fmt(Math.round(d * 10) / 10)}^{\\circ}`, h = (ctx.narrow ? 28 : 32) * ui;
    const cx = ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
    S.read = new Label('', { space: 'hud', at: [cx, ctx.insets.top + 6 * ui + h / 2], size: ctx.narrow ? 17 : 19, color: K.gold, z: 31 });
    S.read.addUpdater((m) => { const d = fmt(angA()); m.setContent(`\\measuredangle 1 = ${d} \\qquad \\measuredangle 2 = ${d}`); });
    const sl = CH6.slider(ctx.scene, [rg[0], 0], [rg[1], 0], { snap: 0.1, start: CON.A, id: 'A', name: 'A', nameSide: -1, label: 'Point A: drag it along line ell' });
    ctx.scene.remove(...sl.mobs);
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll([S.Adot, S.Alab], 0.4), frame(ctx, box, { top: Math.ceil(10 * ui + h) }, 0.8)]));
    S.opts = null; S.Adot = null; S.Alab = null;
    S.slA = sl;   // from here on A, line PA and both angles follow the handle
    // P's name sits halfway between m's left half and line PA: above m while PA leans right, below m once it leans the other
    // way (it would sit on the line and on ∠2)
    ctx.scene.remove(...flat([S.Plab]));
    S.Plab = new Label('P', { at: () => { const g = angA(); return polar(CON.P, ctx.narrow ? 0.62 : 0.5, g > 80 ? 180 + g / 2 : (180 + g) / 2); }, size: ctx.narrow ? 17 : 18, color: K.white, z: 14 });
    ctx.scene.add(S.Plab);
    // on a narrow stage m's name goes above m, so ∠1's label, between the lines once A is right of P, never reads as "1 m"
    if (ctx.narrow && S.mLab) S.mLab.dy = -14 * ui;
    const doneSay = () => ctx.say(ANY_DONE, 'Any A: the same line m.');
    if (ctx.rebuilding) {
      ctx.scene.add(...sl.mobs);
      sl.set([A_AT, 0]);
      sl.lock();
      await ctx.play(FadeIn(S.read, { runTime: 0.4 }));
      doneSay();
      return;
    }
    await ctx.play(AnimGroup([sl.show(), FadeIn(S.read, { runTime: 0.5 })]));
    sl.on((d) => {
      if (d.p[0] >= A_DONE - 1e-9 && !st.hit) { st.hit = true; try { doneSay(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!st.hit, autoComplete: () => { sl.set([A_AT, 0]); st.hit = true; doneSay(); } });
    sl.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== third-line: a ∥ c and b ∥ c
  const TH = FIG.THIRD;
  const thBox = (ctx) => (ctx.narrow ? TH.narrowBox : TH.box);
  function threeLines(ctx) {
    const box = thBox(ctx), n = ctx.narrow;
    const st = (S.th = { ha: 0, hb: 0, yc: TH.c });
    const piv = TH.pivotX(n);
    // the names of a and b sit at the right ends; while the two are supposed to meet (they cross near the right), they move to
    // the left ends, where the lines are far apart (CH6.line reads nameAt every frame)
    S.thNames = [];
    const mk = (y, nm, key) => { const o = { box: inner(box), name: nm, nameSide: 1, z: 6 }; S.thNames.push(o); return CH6.line(ctx.scene, [piv, y], () => polar([piv, y], 1, st[key] || 0), o); };
    // c follows st.yc, so third-anywhere can slide it above, between and below a and b
    S.la = mk(TH.a, 'a', 'ha'); S.lb = mk(TH.b, 'b', 'hb'); S.lc = CH6.line(ctx.scene, () => [0, st.yc], () => [1, st.yc], { box: inner(box), name: 'c', nameSide: 1, z: 6 });
    // arrow marks: one on a and c (near the left), two on b and c (near the right); they ride the lines when a and b tip
    // f, the place along the line (0 left end, 1 right end), may be a function
    const at = (L, f, d) => () => { const ff = (typeof f === 'function' ? f() : f) + d, e = L.ends(), l = e[0][0] <= e[1][0] ? e : [e[1], e[0]]; return [l[0][0] + (l[1][0] - l[0][0]) * ff, l[0][1] + (l[1][1] - l[0][1]) * ff]; };
    const pm = (L, f, k) => CH6.parallelMarks(ctx.scene, at(L, f, -0.02), at(L, f, 0.02), k, { at: 0.5 });
    S.thMark = pm;
    S.mAC = [pm(S.la, 0.22, 1), pm(S.lc, 0.22, 1)];
    // on a narrow stage b's double marks ride out to 0.85 of the line while b tips, clear of the supposed point X
    const hbMax = FIG.tipTo(TH.b, n);
    S.mBC = [pm(S.lb, n ? () => 0.7 + 0.15 * Math.min(1, Math.abs(st.hb / hbMax)) : 0.7, 2), pm(S.lc, 0.7, 2)];
  }
  // the two givens at the top, "a ∥ c" and "b ∥ c", side by side; a second row is kept free for what follows from them
  function givens(ctx) {
    const ui = ctx.uiScale, h = (ctx.narrow ? 28 : 32) * ui, size = ctx.narrow ? 17 : 19, gx = (ctx.narrow ? 52 : 64) * ui;
    const cx = ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2, y0 = ctx.insets.top + 6 * ui + h / 2;
    const row = (s, x, y) => new Label(s, { space: 'hud', at: [x, y], size, z: 31 });
    const G = { ac: row('a \\parallel c', cx - gx, y0), bc: row('b \\parallel c', cx + gx, y0), ab: row('a \\parallel b', cx, y0 + h) };
    G.clone = () => row('a \\parallel c', cx - gx, y0);   // a copy of "a ∥ c" to carry down, so the given stays
    G.inset = { top: Math.ceil(10 * ui + 2 * h) };
    return G;
  }
  // move the names of a and b to the left ends ('start') or back to the right ends ('end')
  async function namesTo(ctx, at) {
    const labs = [S.la.label, S.lb.label].filter(Boolean);
    if (!labs.length) { for (const o of S.thNames) o.nameAt = at; return; }
    await ctx.play(AnimGroup(labs.map((l) => FadeOut(l, { runTime: 0.25 }))));
    for (const o of S.thNames) o.nameAt = at;
    await ctx.play(AnimGroup(labs.map((l) => FadeIn(l, { runTime: 0.3 }))));
  }
  beat('third-line', {
    learn: 'One more result. Lines a and b are each parallel to a third line, c. The single arrow marks show a ∥ c; the double ones, b ∥ c.',
    teach: 'a ∥ c and b ∥ c.',
    ask: 'What is given about lines a, b and c?',
    answer: 'a ∥ c (single arrow marks) and b ∥ c (double arrow marks).',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null; S.slA = null;
    ctx.say();
    S.giv = givens(ctx);
    frameNow(ctx, thBox(ctx), S.giv.inset);
    threeLines(ctx);
    await ctx.play(LaggedStart([S.la.show(), S.lb.show(), S.lc.show()], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([...S.mAC.map((m) => m.show()), Write(S.giv.ac, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([...S.mBC.map((m) => m.show()), Write(S.giv.bc, { runTime: 0.6 })]));
  });

  // ================================================================== third-guess
  const THIRD_SAY = {
    yes: 'Yes, they must be. Next: why, using the Parallel Postulate.',
    between: 'c can be anywhere: above, below or between them. Next: why a and b must be parallel wherever c is.',
    no: 'They must be. Next: why, using the Parallel Postulate.',
  };
  beat('third-guess', {
    learn: 'Must a and b be parallel to each other? Tap Yes, No, or Only if c is between them.',
    teach: 'Tap Yes, No or Only if c is between.',
    ask: 'If a ∥ c and b ∥ c, must a ∥ b?',
    answer: 'Yes, wherever c lies (in one plane).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }, { id: 'between', text: 'Only if c is between them' }]));
    await ctx.play(frame(ctx, thBox(ctx), Object.assign({ bottom: w.inset().bottom }, S.giv.inset), 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(THIRD_SAY[g], 'Next: why.');
    await ctx.play(w.reveal('yes'));
    // a tail after the reveal: the two givens, then a and b, pulse
    await ctx.play(Indicate([S.giv.ac, S.giv.bc], { scale: 1.15, runTime: 0.6 }));
    await ctx.play(AnimGroup([flashLine(S.la), flashLine(S.lb)]));
  });

  // ================================================================== third-suppose: a and b meet at X
  beat('third-suppose', {
    learn: 'We can’t follow a and b forever. So suppose they met at a point X. What would be odd about X? Look at the arrow marks.',
    teach: 'Suppose a and b meet at X.',
    ask: 'How can we show a and b never meet, and what would be odd about a point X where they met?',
    answer: 'Indirectly: suppose they meet at X and look for a contradiction. X would have two lines through it, a and b, and the arrow marks say both are parallel to c.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, X = TH.X(n);
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, thBox(ctx), S.giv.inset, 0.8)]));
    S.opts = null;
    S.la.dash([7, 5]); S.lb.dash([7, 5]);
    await namesTo(ctx, 'start');
    const ha = FIG.tipTo(TH.a, n), hb = FIG.tipTo(TH.b, n), st = S.th;
    await ctx.play(new Anim({ runTime: 1.4 }, { update: (a) => { st.ha = ha * a; st.hb = hb * a; }, finish: () => { st.ha = ha; st.hb = hb; } }));
    S.Xdot = dot(X, { z: 15 });
    S.Xlab = name(ctx, 'X', X, 0, -18);
    S.supX = gray(ctx, '(supposed)', [X[0], X[1]], { dy: 22 * ctx.uiScale });
    await ctx.play(AnimGroup([FadeIn(S.Xdot, { runTime: 0.4 }), Write(S.Xlab, { runTime: 0.5 }), Write(S.supX, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Indicate(S.Xdot, { scale: 2.2, runTime: 0.7 }), ...[...S.mAC, ...S.mBC].map((m) => Indicate(m.mobs, { scale: 1.5, runTime: 0.7 }))]));
    await ctx.play(Wait(0.6));
  });

  // ================================================================== third-two: two parallels to c through X
  beat('third-two', {
    learn: 'Both a and b pass through X, and the arrow marks still say a ∥ c and b ∥ c. So X would have two lines through it, both parallel to c.',
    teach: 'Two lines through X, both parallel to c.',
    ask: 'If a and b met at a point X, what would be true at X?',
    answer: 'Two different lines, a and b, would pass through X, both parallel to c.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart([flashLine(S.la), flashLine(S.lb)], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([Indicate([S.giv.ac, S.giv.bc], { scale: 1.15, runTime: 0.7 }), Indicate(S.Xdot, { scale: 2.2, runTime: 0.7 })]));
  });

  // ================================================================== third-contra: the postulate rules it out
  beat('third-contra', {
    learn: 'X isn’t on c (a never meets c), and the Parallel Postulate allows only one line through X parallel to c. So a and b can’t meet: a ∥ b.',
    teach: 'Two parallels through X: impossible.',
    ask: 'Why can’t a and b meet?',
    answer: 'Then two lines through X would be parallel to c. X is not on c (a never meets c), and the Parallel Postulate allows only one parallel to c through X. So a and b never meet: a ∥ b.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, X = TH.X(n), ui = ctx.uiScale;
    // a gray strike through X: the supposed meeting can't happen
    const k = 16 * ui;
    S.strike = new PathMob([[0, 0], [0, 0]], { stroke: K.muted, width: 2.5, z: 17, cap: 'round' });
    S.strike.addUpdater((m, sc) => { const s = k / sc.cam.s; m.pts = [[X[0] - s, X[1] - s], [X[0] + s, X[1] + s]]; });
    await ctx.play(Create(S.strike, { runTime: 0.5 }));
    const st = S.th, ha = st.ha, hb = st.hb;
    await ctx.play(AnimGroup([fadeAll([S.Xdot, S.Xlab, S.supX, S.strike], 0.6), new Anim({ runTime: 1.2 }, { update: (a) => { st.ha = ha * (1 - a); st.hb = hb * (1 - a); }, finish: () => { st.ha = 0; st.hb = 0; } })]));
    S.la.dash(null); S.lb.dash(null);
    await namesTo(ctx, 'end');
    // now a ∥ b too: the double marks go, and b gets the single marks that a and c carry, so all three lines match
    S.mB1 = S.thMark(S.lb, 0.22, 1);
    await ctx.play(fadeAll(S.mBC.map((m) => m.mobs), 0.5));
    S.mBC = null;
    await ctx.play(S.mB1.show());
    // the two givens chain into the result: "a ∥" comes down from the first, and b flies in from the second
    const from = S.giv.clone();
    ctx.scene.add(from);
    await ctx.play(TransformMatchingTex(from, S.giv.ab, { extra: [S.giv.bc], runTime: 1.3 }));
    await ctx.play(AnimGroup([Indicate(S.giv.ab, { scale: 1.15, runTime: 0.7 }), ...[...S.mAC, S.mB1].map((m) => Indicate(m.mobs, { scale: 1.5, runTime: 0.7 }))]));
  });

  // ================================================================== third-anywhere: wherever c lies
  // where c is, in gray words at the left of the stage, as it slides
  const cWhere = (y) => (y > TH.a + 0.05 ? 'c above a and b' : y > TH.b + 0.05 ? 'c between a and b' : 'c below a and b');
  beat('third-anywhere', {
    learn: 'The proof never used where c lies. Watch c slide between a and b, then above them: the same argument works every time.',
    teach: 'c can lie anywhere.',
    ask: 'Does the proof depend on where c lies?',
    answer: 'No. Wherever c is (below, between or above a and b), a point where a and b met would have two parallels to c through it.',
  }, async (ctx) => {
    ctx.say();
    const box = thBox(ctx), st = S.th, ui = ctx.uiScale;
    // a little taller than the figure's box, so c can sit above a with its name on screen
    const tall = [box[0], box[1], box[2], box[3] + 0.6];
    await ctx.play(frame(ctx, tall, S.giv.inset, 0.8));
    S.where = new Label('', { at: () => [box[0] + 0.25, st.yc], dy: -16 * ui, align: 'left', size: ctx.narrow ? 14 : 16, color: K.muted, z: 14 });
    S.where.addUpdater((m) => m.setContent(`\\text{${cWhere(st.yc)}}`));
    await ctx.play(FadeIn(S.where, { runTime: 0.5 }));
    const slide = (to, runTime) => { const y0 = st.yc; return new Anim({ runTime }, { update: (a) => { st.yc = y0 + (to - y0) * a; }, finish: () => { st.yc = to; } }); };
    const mid = (TH.a + TH.b) / 2, top = TH.a + 1.1;
    await ctx.play(slide(mid, 1.4));
    await ctx.play(Wait(0.5));
    await ctx.play(slide(top, 1.2));
    await ctx.play(Wait(0.5));
    // and back below them, where the proof's figure had it
    await ctx.play(slide(TH.c, 1.6));
    await ctx.play(AnimGroup([fadeAll(S.where, 0.4), frame(ctx, box, S.giv.inset, 0.8)]));
    S.where = null;
    await ctx.play(Indicate([...S.mAC, S.mB1].flatMap((m) => m.mobs), { scale: 1.5, runTime: 0.7 }));
  });

  // ================================================================== third-theorem
  const THIRD_THM = { name: 'Parallel to a Third Line Theorem', text: 'In a plane, two lines parallel to a third line are parallel to each other.' };
  beat('third-theorem', {
    learn: 'That’s the Parallel to a Third Line Theorem: in a plane, two lines parallel to a third line are parallel to each other.',
    teach: 'The Parallel to a Third Line Theorem.',
    ask: 'State the Parallel to a Third Line Theorem. What did its proof rely on?',
    answer: 'In a plane, two lines parallel to a third line are parallel to each other. The indirect proof relies on the Parallel Postulate.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = CH6.card(ctx, THIRD_THM));
    // the givens and their result make way for the card that states them in words
    await ctx.play(fadeAll([S.giv.ac, S.giv.bc, S.giv.ab, S.where], 0.4));
    S.where = null;
    await ctx.play(AnimGroup([frame(ctx, thBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(card.flash());
  });

  // ================================================================== your-turn: must c cross b?
  const YT = FIG.YT;
  const ytBox = (ctx) => (ctx.narrow ? YT.narrowBox : YT.box);
  const YT_SAY = {
    yes: 'Yes. If c missed b, it would be parallel to b. Then a and c would be two lines through P parallel to b: the postulate allows one.',
    no: 'If c missed b, c would be parallel to b, and so is a. Two lines through P parallel to b: the Parallel Postulate forbids it. c crosses b.',
  };
  beat('your-turn', {
    learn: 'Your turn. a ∥ b, and line c crosses a at P. Must c also cross b? Tap Yes or No below.',
    teach: 'Your turn: tap Yes or No.',
    ask: 'a ∥ b, and line c crosses a at P. Must c also cross b?',
    answer: 'Yes. If c missed b, c ∥ b; with a ∥ b, two lines through P would be parallel to b, which the Parallel Postulate rules out. “No” is the tempting answer.',
  }, async (ctx) => {
    await wipe(ctx);
    S.card = null;
    ctx.say();
    const box = ytBox(ctx);
    frameNow(ctx, box);
    S.ya = CH6.line(ctx.scene, [-1, YT.a], [1, YT.a], { box: inner(box), name: 'a', nameSide: 1 });
    S.yb = CH6.line(ctx.scene, [-1, YT.b], [1, YT.b], { box: inner(box), name: 'b', nameSide: 1 });
    S.ypm = [CH6.parallelMarks(ctx.scene, [box[0], YT.a], [YT.P[0], YT.a], 1, { at: 0.45 }), CH6.parallelMarks(ctx.scene, [box[0], YT.b], [YT.P[0], YT.b], 1, { at: 0.45 })];
    await ctx.play(LaggedStart([S.ya.show(), S.yb.show()], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.ypm.map((m) => m.show())));
    // c: solid from above a down to about the middle, then a short gray dashed piece; whether it reaches b is left open
    const top = polar(YT.P, (box[3] - 0.15 - YT.a) / Math.sin(-YT.h * FIG.RAD), YT.h + 180);
    const mid = polar(YT.P, 1.5 / Math.sin(-YT.h * FIG.RAD), YT.h), lo = polar(YT.P, 2.2 / Math.sin(-YT.h * FIG.RAD), YT.h);
    S.yc = new PathMob([top, mid], { stroke: K.white, width: 2, z: 6, cap: 'round' });
    S.ycTail = new PathMob([mid, lo], { stroke: K.muted, width: 2, z: 6, cap: 'round', dash: `${4 * ctx.uiScale} ${5 * ctx.uiScale}` });
    S.ycName = name(ctx, 'c', top, -14, 10);   // left of c's top end, clear of its arrowhead later
    await ctx.play(new Succession([Create(S.yc, { runTime: 0.8 }), Create(S.ycTail, { runTime: 0.4 })]));
    S.yP = dot(YT.P);
    S.yPlab = name(ctx, 'P', YT.P, 14, -14);
    await ctx.play(AnimGroup([FadeIn(S.yP, { runTime: 0.4 }), Write(S.yPlab, { runTime: 0.5 }), Write(S.ycName, { runTime: 0.5 })]));
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }], { markWrong: true }));
    await ctx.play(frame(ctx, box, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(YT_SAY[g], 'c must cross b.');
    await ctx.play(w.reveal('yes'));
    // c runs on and crosses b
    // from the top of the stage to a little below b, so its arrowhead stays clear of the buttons
    const sinH = Math.sin(-YT.h * FIG.RAD), dQ = (YT.a - YT.b) / sinH;
    S.ycFull = CH6.line(ctx.scene, YT.P, YT.Q, { span: [-(box[3] - 0.15 - YT.a) / sinH, dQ + (ctx.narrow ? 0.9 : 0.6)], z: 6 });
    await ctx.play(AnimGroup([fadeAll([S.yc, S.ycTail], 0.3), S.ycFull.show({ runTime: 0.9 })]));
    S.yQ = dot(YT.Q, { z: 15 });
    await ctx.play(FadeIn(S.yQ, { runTime: 0.4 }));
    await ctx.play(Indicate(S.yQ, { scale: 2, runTime: 0.6 }));
  });

  // ================================================================== resolve: back to the puzzle
  beat('resolve', {
    learn: 'Back to the puzzle: through P, exactly one line never meets ℓ. That there’s at least one, we proved. That there’s only one, we assume.',
    teach: 'Exactly one: half proved, half assumed.',
    ask: 'Through a point not on a line, how many parallels are there, and how do we know?',
    answer: 'Exactly one. At least one is proved (two perpendiculars); no more than one is assumed (the Parallel Postulate).',
  }, async (ctx) => {
    await wipe(ctx);
    S.opts = null;
    ctx.say();
    const w = (S.opts = options(ctx, FOUR));
    frameNow(ctx, pzBox(ctx), { bottom: w.inset().bottom });
    const base = puzzleAgain(ctx);
    await ctx.play(LaggedStart([S.ell.show(), FadeIn([S.Pdot, S.Plab], { runTime: 0.4 }), S.m.show(), AnimGroup(S.pm.map((m) => m.show()))], { lagRatio: 0.5 }));
    S.resolveBase = base;
    await ctx.play(w.show());
    w.setDraft(S.held || 'one');
    w.lock();
    await ctx.play(w.reveal('one'));
    await ctx.play(Indicate(S.m.path, { scale: 1.02, runTime: 0.6 }));
  });

  // ================================================================== other-geometries
  beat('other-geometries', {
    learn: 'Assume more than one parallel: that’s a *non-Euclidean* geometry, not Euclid’s, free of contradictions. A flat page can’t draw it truly.',
    teach: 'Other choices, other geometries.',
    ask: 'What happens if we assume more than one parallel through P?',
    answer: 'We get a non-Euclidean geometry: different from Euclid’s, but just as free of contradictions. A flat page can’t draw it truly; a later chapter explores one.',
  }, async (ctx) => {
    ctx.say();
    const box = pzBox(ctx), st = { k: 0 };
    // four gray dashed lines through P that never meet ℓ in that geometry, tipped only a little (a flat page can't draw it
    // truly: tipped lines here do meet ℓ, far off); they stop short of the names m and ℓ at the right
    const hs = [-3, -1.5, 1.5, 3], r = ctx.narrow ? 2.2 : 4.8;
    S.fan = hs.map((h) => CH6.line(ctx.scene, FIG.P, () => polar(FIG.P, 1, h * st.k), { span: [-r, r], color: K.muted, dash: [6, 5], arrows: false, z: 4 }));
    for (const L of S.fan) ctx.scene.add(L.path);
    // in two rows on a narrow stage (one row would run into P's name), the second on the first one's old line
    const rowPx = Math.ceil((ctx.narrow ? 14 : 16) * ctx.uiScale * 1.3);
    S.fanLab = (ctx.narrow ? ['a different geometry', '(not drawn to scale)'] : ['a different geometry (not drawn to scale)'])
      .map((t, i) => gray(ctx, t, [box[0] + 0.3, 3.15], { align: 'left', dy: (i - (ctx.narrow ? 1 : 0)) * rowPx }));
    await ctx.play(AnimGroup([new Anim({ runTime: 1.4 }, { update: (a) => { st.k = a; }, finish: () => { st.k = 1; } }), ...S.fanLab.map((m) => Write(m, { runTime: 0.8 }))]));
    // the fan stays on screen: the other geometry's many parallels, beside Euclid's one
    await ctx.play(Wait(0.6));
  });

  // ================================================================== takeaway
  // the rows; on a narrow stage the text column is narrow, so the first two rows say the same in fewer words
  const KEEP = (narrow) => [
    { row: narrow ? 'At least one parallel can be proved: two perpendiculars give it.' : 'Through a point off a line, at least one parallel can be proved to exist: two perpendiculars give it.', icon: (b) => FIG.icon(b, 'perp') },
    { row: narrow ? 'Exactly one is assumed: the Parallel Postulate.' : 'That there is exactly one is assumed: the Parallel Postulate.', icon: (b) => FIG.icon(b, 'one') },
    { row: 'To draw it, copy a corresponding angle at P.', icon: (b) => FIG.icon(b, 'copy') },
    { row: 'In a plane, two lines parallel to a third line are parallel to each other.', icon: (b) => FIG.icon(b, 'three') },
  ];
  beat('takeaway', {
    learn: 'What to keep: one parallel through P can be proved to exist. That it’s the only one is the Parallel Postulate, which we accept.',
    teach: 'The Parallel Postulate and its uses.',
    ask: 'What can be proved about parallels through a point off a line, what is assumed, and what follows?',
    answer: 'At least one parallel is proved (two perpendiculars); exactly one is assumed (the Parallel Postulate). It is drawn by copying a corresponding angle, and two lines parallel to a third are parallel.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    S.opts = null;
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP(ctx.narrow));
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: the Earth and the sun's rays
  const EA = FIG.EARTH;
  beat('teaser', {
    learn: 'Next: 2,200 years ago, a scholar in Egypt measured the whole Earth without traveling over 500 miles. Parallel lines were the key.',
    teach: 'Next: Consequences of the Postulate.',
    ask: 'How could anyone measure the whole Earth without traveling around it?',
    answer: 'The next lesson shows how: with parallel rays of sunlight and the angles they make.',
  }, async (ctx) => {
    ctx.tint([['500 miles', K.teal, 'text']]); // the teal distance along the Earth, in the words too
    await wipe(ctx);
    ctx.say();
    const box = ctx.narrow ? EA.narrowBox : EA.box;
    frameNow(ctx, box);
    const earth = FIG.circle(EA.O, EA.R);
    await ctx.play(Create(earth, { runTime: 1.2 }));
    const S1 = polar(EA.O, EA.R, EA.S), A1 = polar(EA.O, EA.R, EA.A);
    const len = (p) => (box[3] - 0.2 - p[1]) / Math.sin(EA.S * FIG.RAD);
    const r1 = FIG.sunRay(S1, EA.S + 180, len(S1)), r2 = FIG.sunRay(A1, EA.S + 180, len(A1));
    await ctx.play(LaggedStart([r1, r2].map((r) => new Succession([Create(r.path, { runTime: 0.9 }), FadeIn(r.head, { runTime: 0.2 })])), { lagRatio: 0.4 }));
    const pts = [dot(S1), dot(A1)];
    const pm = [CH6.parallelMarks(ctx.scene, r1.from, S1, 1, { at: 0.55 }), CH6.parallelMarks(ctx.scene, r2.from, A1, 1, { at: 0.55 })];
    // the distance between the two places, along the Earth (teal), just inside the circle
    const arc = new PathMob(Array.from({ length: 13 }, (_, i) => polar(EA.O, EA.R - 0.2, EA.S + (EA.A - EA.S) * i / 12)), { stroke: K.teal, width: 2.5, z: 7, cap: 'round' });
    const miles = Text('500 miles', { at: polar(EA.O, EA.R - 0.62, (EA.S + EA.A) / 2), size: ctx.narrow ? 14 : 16, color: K.teal, z: 14 });
    const note = gray(ctx, 'not to scale', [EA.O[0], EA.O[1] - EA.R - 0.4]);
    await ctx.play(AnimGroup([FadeIn(pts, { runTime: 0.4 }), ...pm.map((m) => m.show())]));
    await ctx.play(AnimGroup([Create(arc, { runTime: 0.7 }), Write(miles, { runTime: 0.6 }), FadeIn(note, { runTime: 0.6 })]));
  });

  // n pink, PD periwinkle, PA lavender, ∠1 and ∠2 (and their measures) gold, from the start: each first appears in a caption
  // once it is on screen
  root.LESSON = {
    title: 'The Parallel Postulate', beats,
    tint: [['n', K.pink, 'text'], ['PD', K.peri, 'text'], ['PA', K.lav, 'text'], ...['∠1', '∠2', '∡1', '∡2'].map((t) => [t, K.gold, 'text'])],
  };
})(window);
