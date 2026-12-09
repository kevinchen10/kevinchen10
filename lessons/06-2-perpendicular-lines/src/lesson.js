// "Perpendicular Lines": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every point, line and tool is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (tower) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors: the tower's angle with the ground gold (and angle PAB with its copy), protractor numbers teal, compass marks and
// idle positions gray, the linear pair at D (angles ADP and ADQ) pink, right-angle squares and tick marks white; the learner's
// guess yellow, the truth blue; green and red only mean right and wrong.
// Colors in the words (LESSON.tint): angle PAB and its copy CAB gold, angles ADP and ADQ pink, and in why-one the protractor's
// 90 teal (and in the protractor beat its 0), as on screen. Points, lines and the white marks stay white in the words too.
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
  // a point's name, pushed `px` screen pixels off the point in the screen direction (dx, dy)
  const name = (ctx, s, p, dx, dy, o = {}) => tex(s, p, Object.assign({ dx: dx * ctx.uiScale, dy: dy * ctx.uiScale, size: ctx.narrow ? 17 : 18 }, o));
  const call = (fn) => new Anim({ runTime: 0 }, { begin: fn });
  const flashLine = (p, q, color = K.white) => E.ShowPassingFlash(Line(p, q, { stroke: color, width: 3 }), { color, strokeWidth: 5, runTime: 1 });
  // a ray from p toward heading h, len units long, with one arrowhead
  function ray(p, h, len, o = {}) {
    const tip = polar(p, len, h);
    const path = new PathMob([p, tip], { stroke: o.color || K.white, width: 2, z: 5, cap: 'round' });
    const head = W.chevron(tip, [Math.cos(h * FIG.RAD), Math.sin(h * FIG.RAD)], { stroke: o.color || K.white, width: 2, z: 5 });
    return { path, head, mobs: [path, head], tip, show: (rt = 0.8) => new Succession([Create(path, { runTime: rt }), FadeIn(head, { runTime: 0.25 })]) };
  }
  // a gold angle mark that does not change to a square at 90 degrees unless asked
  const goldArc = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ dir: 'ccw', color: K.gold, rpx: ctx.narrow ? 30 : 38, fill: 0.15, size: ctx.narrow ? 16 : 18, z: 12 }, o));
  const sqSize = (ctx) => 14 * ctx.uiScale / ctx.scene.cam.s;
  // a white right-angle square at V between headings d1 and d2, sized in screen px (read when it is made)
  const square = (ctx, V, d1, d2, o = {}) => FIG.square(V, d1, d2, (o.px || 14) * ctx.uiScale / ctx.scene.cam.s, o);
  // a right-angle square that keeps its screen size while the camera moves
  function liveSquare(ctx, V, d1, d2, o = {}) {
    const m = FIG.square(V, d1, d2, 1, o);
    m.addUpdater((mm, sc) => {
      const k = (o.px || 14) * (sc.uiScale || 1) / sc.cam.s, u = [Math.cos(d1 * FIG.RAD), Math.sin(d1 * FIG.RAD)], v = [Math.cos(d2 * FIG.RAD), Math.sin(d2 * FIG.RAD)];
      const A = [V[0] + k * u[0], V[1] + k * u[1]];
      mm.pts = [A, [A[0] + k * v[0], A[1] + k * v[1]], [V[0] + k * v[0], V[1] + k * v[1]]];
    });
    return m;
  }
  const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / FIG.RAD;
  const deg1 = (m) => `${CH6.fmt(Math.round(m * 10) / 10)}^{\\circ}`;
  // a zigzag (the mark of a contradiction) from (x0, y) to (x1, y) in screen px, with teeth `amp` tall
  function zigPts(x0, x1, y, amp, teeth) {
    const pts = [[x0, y]];
    for (let j = 1; j < teeth * 2; j++) pts.push([x0 + (x1 - x0) * j / (teeth * 2), y + (j % 2 ? -amp : amp)]);
    pts.push([x1, y]);
    return pts;
  }

  // ---------------------------------------------------------------- the two halves of "exactly one" (hud, top of the stage)
  // [at least one] + [no more than one] = exactly one, in one row when it fits, else the boxes on one row and the sum below,
  // else each on its own row. Frames are thin gray; the part being proved is white.
  function halves(ctx) {
    const ui = ctx.uiScale, ins = ctx.insets;
    const left = ins.left + 8 * ui, right = ctx.size.w - ins.right - 8 * ui, avail = right - left, cx = (left + right) / 2;
    const T = { least: 'at least one', most: 'no more than one', eq: '= exactly one' };
    let size = ctx.narrow ? 15 : 17, lay;
    const build = (sz, rowsMode) => {
      const px = sz * ui, m = (s) => W.measure(s, { size: px }), padX = 10 * ui, h = Math.ceil(px * 1.25 + 12 * ui), gap = 10 * ui;
      const wl = m(T.least).w + 2 * padX, wm = m(T.most).w + 2 * padX, wp = m('+').w, we = m(T.eq).w;
      const rows = rowsMode === 1 ? [[['least', wl], ['plus', wp], ['most', wm], ['eq', we]]]
        : rowsMode === 2 ? [[['least', wl], ['plus', wp], ['most', wm]], [['eq', we]]]
          : [[['least', wl]], [['plus', wp], ['most', wm]], [['eq', we]]];
      const widths = rows.map((r) => r.reduce((s, [, w]) => s + w, 0) + gap * (r.length - 1));
      return { px, h, gap, rows, widths, ok: Math.max(...widths) <= avail };
    };
    for (const mode of ctx.narrow ? [2, 3] : [1, 2]) {
      for (let sz = size; sz >= 12; sz--) { const b = build(sz, mode); if (b.ok) { lay = b; size = sz; break; } }
      if (lay) break;
    }
    if (!lay) { size = 12; lay = build(12, 3); }
    const out = { frames: {}, labels: {}, mobs: [] };
    let y = ins.top + 6 * ui;
    for (let r = 0; r < lay.rows.length; r++) {
      let x = cx - lay.widths[r] / 2;
      const yc = y + lay.h / 2;
      for (const [id, w] of lay.rows[r]) {
        const isBox = id === 'least' || id === 'most';
        const text = id === 'plus' ? '+' : T[id];
        const lab = Text(text, { space: 'hud', at: [x + w / 2, yc], size, color: id === 'eq' ? K.muted : K.white, z: 31 });
        out.labels[id] = lab; out.mobs.push(lab);
        if (isBox) { const f = W.rectMob([x, y, w, lay.h], { stroke: K.muted, width: 1.5, z: 30 }); out.frames[id] = f; out.mobs.push(f); }
        x += w + lay.gap;
      }
      y += lay.h + 6 * ui;
    }
    out.bottom = y;
    out.inset = () => ({ top: Math.ceil(out.bottom + 4 * ui - ins.top) });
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
    out.hide = () => fadeAll(out.mobs);
    return out;
  }
  // one line of math under the halves, centered; returns the label and the extra inset it needs. With `wide`, the row is laid
  // out from the left edge that centers `wide` instead, so it can later be rewritten into `wide` (TransformMatchingTex) at the
  // same left edge (`left`) and the symbols that stay do not slide.
  function underRow(ctx, s, k = 0, wide, left) {
    const ui = ctx.uiScale, h = (ctx.narrow ? 28 : 32) * ui, size = ctx.narrow ? 17 : 19;
    const cx = ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
    const y0 = S.halves ? S.halves.bottom : ctx.insets.top + 4 * ui;
    if (!wide) return new Label(s, { space: 'hud', at: [cx, y0 + h * (k + 0.5)], size, z: 30 });
    const x0 = left != null ? left : cx - W.measure(wide, { tex: true, size: size * ui }).w / 2;
    const m = new Label(s, { space: 'hud', at: [x0, y0 + h * (k + 0.5)], align: 'left', size, z: 30 });
    m.left = x0;
    return m;
  }
  const rowInset = (ctx, n) => {
    const ui = ctx.uiScale, h = (ctx.narrow ? 28 : 32) * ui, y0 = S.halves ? S.halves.bottom : ctx.insets.top + 4 * ui;
    return { top: Math.ceil(y0 + n * h + 6 * ui - ctx.insets.top) };
  };

  // ================================================================== tower: the hook
  beat('tower', {
    learn: 'This bell tower in Pisa, Italy, is about 800 years old. On a shallow base in sandy ground, it began to lean before it was done.',
    teach: 'The Leaning Tower of Pisa.',
    ask: 'What is wrong with this bell tower, and why?',
    answer: 'It leans. It was built on a shallow foundation in soft, sandy ground, and it began to tip before it was even finished.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const box = FIG.pisaBox(ctx.narrow);
    frameNow(ctx, box);
    S.ground = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [box[0] + 0.05, -1, box[2] - 0.05, 1], name: '\\ell', nameSide: 1 });
    S.sand = FIG.sand(box[0], box[2]);
    await ctx.play(AnimGroup([Create(S.ground.path, { runTime: 1 }), LaggedStart(S.sand.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.01 })]));
    const T = (S.tower = FIG.tower(ctx, FIG.P, FIG.LEAN));
    await ctx.play(LaggedStart(T.floors.map((fl) => AnimGroup(fl.map((m) => Create(m, { runTime: 0.45 })))), { lagRatio: 0.55 }));
  });

  // ================================================================== rope: the car and the bumper
  beat('rope', {
    learn: 'It leaned more every year. A man tied a rope to it and drove off in his car to pull it straight. He left without his bumper.',
    teach: 'A rope, a car, and a lost bumper.',
    ask: 'Why couldn’t the rope and the car straighten the tower?',
    answer: 'The tower is far too heavy: the bumper tore off the car instead, and the tower did not move.',
  }, async (ctx) => {
    ctx.say();
    const box = FIG.pisaBox(ctx.narrow), x0 = FIG.carX(ctx.narrow);
    const car = (S.car = FIG.car(ctx, x0 + 2.2));
    const rope = (S.rope = FIG.rope(() => S.tower.ropeAt(), () => car.hook()));
    rope.sag = 0.45;
    // the car backs in from the right, then the rope is tied on
    await ctx.play(FadeIn(car.mobs, { runTime: 0.4 }));
    const drive = (to, rt, rate) => {
      let from = 0;
      return new Anim({ runTime: rt, rateFunc: rate || E.rate.smooth }, {
        begin: () => { from = car.x; },
        update: (a) => { car.x = from + (to - from) * a; if (!car.loose) car.bx = car.x; car.update(); },
        finish: () => { car.x = to; if (!car.loose) car.bx = car.x; car.update(); },
      });
    };
    await ctx.play(drive(x0, 1.1));
    await ctx.play(Create(rope.mob, { runTime: 0.8 }));
    // pulling: the rope goes taut, the bumper comes off and stays on the rope, the car drives away
    await ctx.play(AnimGroup([drive(x0 + 0.55, 0.9), new Anim({ runTime: 0.9 }, { update: (a) => { rope.sag = 0.45 * (1 - a); }, finish: () => { rope.sag = 0; } })]));
    car.loose = true;
    await ctx.play(AnimGroup([drive(box[2] + 3, 1.4, E.rate.linear), new Anim({ runTime: 0.9 }, {
      update: (a) => { car.by = -0.12 * a; rope.sag = 0.25 * a; car.update(); },
      finish: () => { car.by = -0.12; rope.sag = 0.25; car.update(); },
    })]));
    ctx.scene.remove(...car.body);
    await ctx.play(Indicate(S.tower.mobs, { scale: 1.02, runTime: 0.6 }));
  });

  // ================================================================== ground-line: the geometry
  beat('ground-line', {
    learn: 'In geometry terms, the ground is a line, ℓ, and the tower stands on it at a point, P. The trouble is the angle the tower makes with the ground.',
    teach: 'Ground: line ℓ. Tower: from point P.',
    ask: 'In geometry terms, what do the ground and the tower become?',
    answer: 'The ground is a line ℓ; the tower is a segment standing on ℓ at its foot, point P.',
  }, async (ctx) => {
    ctx.say();
    const fb = FIG.fanBox(ctx.narrow);
    await ctx.play(AnimGroup([fadeAll([S.car.bumper, S.rope.mob, ...S.sand]), frame(ctx, fb, {}, 1)]));
    // the ground becomes a line with arrowheads, clipped to the new view
    ctx.scene.remove(...S.ground.mobs.filter(live));
    S.ell = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [fb[0], -1, fb[2], 1], name: '\\ell', nameSide: 1 });
    ctx.scene.add(S.ell.path);
    // the tower thins into a white segment along its axis
    S.fan = AN.fan(ctx.scene, { at: FIG.P, rays: [{ id: 'tw', deg: FIG.LEAN, len: FIG.TOWER_LEN, arrow: false, width: 2.5, color: K.white }], z: 10 });
    await ctx.play(AnimGroup([FadeOut(S.tower.mobs, { runTime: 0.9 }), new Succession([Wait(0.3), S.fan.show({ ids: ['tw'] })])]));
    S.Pdot = dot(FIG.P, { z: 14 });
    S.Plab = name(ctx, 'P', FIG.P, -16, 18);
    await ctx.play(AnimGroup([FadeIn(S.ell.heads, { runTime: 0.4 }), Write(S.ell.label, { runTime: 0.6 }), FadeIn(S.Pdot, { runTime: 0.4 }), Write(S.Plab, { runTime: 0.5 })]));
  });

  // ================================================================== positions: many positions from P
  beat('positions', {
    learn: 'The tower could have stood in many positions, every one starting at P. Each position makes some angle with the ground.',
    teach: 'Many positions, all from P.',
    ask: 'What do all the possible positions of the tower have in common?',
    answer: 'Each starts at P on the ground; each makes some angle with the ground.',
  }, async (ctx) => {
    ctx.say();
    S.positions = FIG.POSITIONS.map((h) => new PathMob([FIG.P, polar(FIG.P, FIG.POS_LEN, h)], { stroke: K.muted, width: 1.6, z: 4, cap: 'round' }));
    await ctx.play(LaggedStart(S.positions.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.35 }));
  });

  // ================================================================== perp-word: the word, recalled
  beat('perp-word', {
    learn: 'Recall from the lesson on parallel and perpendicular lines: lines that meet at a right angle, 90°, are *perpendicular*, written ⊥.',
    teach: 'Perpendicular: lines meeting at 90°.',
    ask: 'What does it mean for two lines to be perpendicular?',
    answer: 'They meet to form a right angle (90°). In symbols, ℓ ⊥ m.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = CH6.card(ctx, { name: 'Perpendicular lines', text: 'Two lines are perpendicular if they meet to form a right angle (90°). We write $\\ell \\perp m$ when lines $\\ell$ and $m$ are perpendicular.' }));
    await ctx.play(AnimGroup([frame(ctx, FIG.fanBox(ctx.narrow), { top: card.inset().top }, 0.8), card.show()]));
  });

  // ================================================================== how-many: the first guess
  const HOW_SAY = {
    one: 'Exactly one: straight up from P. Every other position tips one way or the other, making more or less than 90° with the ground.',
    many: 'Each tilted position makes more or less than 90° with the ground. Only one direction makes exactly 90°: straight up from P.',
    two: 'Straight up and straight down from P are two halves of one line. Every other line through P tilts: exactly one is perpendicular.',
    none: 'There is one: the line straight up from P makes 90° with the ground on both sides. Every other line through P tilts.',
  };
  const FOUR = [{ id: 'none', text: 'None' }, { id: 'one', text: 'Exactly one' }, { id: 'two', text: 'Two' }, { id: 'many', text: 'Many' }];
  beat('how-many', {
    learn: 'How many lines through P are perpendicular to ℓ, meeting it at a right angle? Tap None, Exactly one, Two or Many below.',
    teach: 'Tap None, Exactly one, Two or Many.',
    ask: 'How many lines through P are perpendicular to ℓ?',
    answer: 'Exactly one: the line straight up from P. Every other line through P tilts, making more or less than 90° with ℓ.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, FOUR));
    await ctx.play(AnimGroup([S.card.hide(), frame(ctx, FIG.fanBox(ctx.narrow), { bottom: w.inset().bottom }, 0.8)]));
    S.card = null;
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'one' });
    ctx.say(HOW_SAY[g], 'Exactly one: straight up.');
    const up = S.positions[FIG.POSITIONS.indexOf(90)];
    await ctx.play(AnimGroup([w.reveal('one'), E.Transform(up, { stroke: K.truth, width: 2.5 }, { runTime: 0.6 })]));
    // a tail after the reveal: the one upright position, then P at its foot, pulse
    await ctx.play(Indicate(up, { scale: 1.04, runTime: 0.7 }));
    await ctx.play(Indicate(S.Pdot, { scale: 2, runTime: 0.6 }));
  });

  // ================================================================== turn-tower: the explore
  const TURN_DONE = 'Only at 90° is the tower perpendicular to ℓ. The angle on its other side is 90° too, as the two add to 180°.';
  beat('turn-tower', {
    learn: 'Drag the white handle at the top of the tower to turn it around P. The gold number is its angle with the ground. Make it read 90°.',
    teach: 'Drag the white handle to turn the tower.',
    ask: 'Turn the tower around P. At which angle with the ground does it stand perpendicular to ℓ, and how many such positions are there?',
    answer: 'Only at 90°, and only one position: then the angle on the other side is 90° as well, since the two angles of a linear pair add to 180°.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store, fan = S.fan;
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll(S.positions), frame(ctx, FIG.fanBox(ctx.narrow), {}, 0.8)]));
    S.opts = null;
    const tip = () => fan.ray('tw').tip();
    S.arc = goldArc(ctx, FIG.P, [1, 0], tip, { label: 'measure', right: false, rpx: ctx.narrow ? 34 : 42 });
    S.arcL = goldArc(ctx, FIG.P, tip, [-1, 0], { label: 'measure', right: false, rpx: ctx.narrow ? 34 : 42 });
    S.knob = new Dot(tip(), { r: 8, z: 15 });
    S.knob.addUpdater((m) => { m.p = tip(); });
    const drag = (S.drag = fan.drag('tw', { range: [55, 125], snap: 1, label: 'The tower: drag the white handle to turn it around P' }));
    const doneSay = () => ctx.say(TURN_DONE, 'Only one position reads 90°.');
    if (ctx.rebuilding) {
      fan.set('tw', 90);
      drag.lock();
      await ctx.play(AnimGroup([S.arc.show(), FadeIn(S.knob), S.arcL.show()]));
      doneSay();
      return;
    }
    await ctx.play(AnimGroup([S.arc.show(), FadeIn(S.knob, { runTime: 0.4 })]));
    drag.on((p) => {
      if (Math.abs(p.deg - 90) < 0.01 && !st.hit) {
        st.hit = true;
        try { doneSay(); Promise.resolve(ctx.play(S.arcL.show())).catch(() => {}); } catch (e) { /* the beat changed */ }
      }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!st.hit, autoComplete: () => { fan.set('tw', 90); st.hit = true; doneSay(); ctx.scene.add(S.arcL); } });
    drag.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== protractor: lay one on P
  // The protractor: on a phone a tighter view, so it can be larger. Its teal numbers sit just inside the inner ring, clear of the
  // rings and of the upright ray: 0 and 180 above the base ends, 90 beside the ray under the top of the ring.
  const protR = (ctx) => (ctx.narrow ? 2.6 : 3.3);
  const protBox = (ctx) => (ctx.narrow ? [-2.9, -0.7, 2.9, 4.5] : FIG.fanBox(false));
  function protNums(ctx, r) {
    const ui = ctx.uiScale, size = ctx.narrow ? 15 : 17, k = 0.8 * r;
    const one = (s, at, sx, sy, gx, gy) => {
      const m = W.measure(s, { tex: true, size: size * ui });
      return tex(s, at, { size, color: K.teal, z: 14, dx: sx * (m.w / 2 + gx * ui), dy: sy * (m.h / 2 + gy * ui) });
    };
    return [one('0', polar(FIG.P, k, 0), -1, -1, 5, 3), one('90', polar(FIG.P, k, 90), 1, 1, 7, 4), one('180', polar(FIG.P, k, 180), 1, -1, 5, 3)];
  }
  beat('protractor', {
    learn: 'Why only one? Lay a protractor on P, with its 0 on the right half of ℓ. Each ray from P above ℓ lines up with exactly one number.',
    teach: 'A protractor on P, 0 along ℓ.',
    ask: 'With a protractor centered on P and its 0 along ℓ, what number does each ray from P above ℓ get?',
    answer: 'Exactly one number from 0 to 180: its coordinate on the protractor.',
  }, async (ctx) => {
    ctx.tint([['0', K.teal, 'text']]); // the protractor's teal 0, in the words too
    ctx.say();
    const fan = S.fan;
    if (S.drag) S.drag.lock();
    await ctx.play(AnimGroup([fadeAll([S.arc, S.arcL, S.knob, S.drag ? S.drag.mobs : []]), fan.turn('tw', 90, { runTime: 0.6 }), frame(ctx, protBox(ctx), {}, 0.8)]));
    const r = protR(ctx);
    S.prot = AN.protractor(ctx.scene, { at: FIG.P, kind: 'half', r, base: 0, dir: 1, ticks: { every: 10, minor: 0, label: [] }, id: 'prot' });
    S.protNums = protNums(ctx, r);
    await ctx.play(AnimGroup([S.prot.show(), new Succession([Wait(0.9), LaggedStart(S.protNums.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.35 })])]));
  });

  // ================================================================== why-one: the Protractor Postulate
  beat('why-one', {
    learn: 'The Protractor Postulate says each number has exactly one ray. So exactly one ray from P sits at 90. A small square marks its right angle.',
    teach: 'The postulate: one ray at 90.',
    ask: 'Why is there exactly one ray from P, above ℓ, that makes a right angle with ℓ?',
    answer: 'By the Protractor Postulate each number from 0 to 180 belongs to exactly one ray; a right angle is the ray at 90.',
  }, async (ctx) => {
    ctx.tint([['90', K.teal, 'text']]); // the protractor's teal 90, in the words too
    ctx.say();
    await ctx.play(Indicate(S.fan.ray('tw').mobs, { scale: 1.05, runTime: 0.7 }));
    S.sq = liveSquare(ctx, FIG.P, 0, 90);
    await ctx.play(Create(S.sq, { runTime: 0.6 }));
    await ctx.play(Indicate(S.sq, { scale: 1.4, runTime: 0.6 }));
  });

  // ================================================================== theorem-on: the first theorem
  const THM = {
    on: { name: 'Perpendicular Through a Point on a Line', text: 'In a plane, a line has exactly one perpendicular through each of its points.' },
    off: { name: 'Perpendicular Through a Point off a Line', text: 'A line has exactly one perpendicular through each point that is not on it.' },
  };
  beat('theorem-on', {
    learn: 'That ray and the opposite ray below P make one line. So we have a theorem, Perpendicular Through a Point on a Line, stated on the card.',
    teach: 'One perpendicular through P on ℓ.',
    ask: 'State the theorem about perpendiculars through a point on a line.',
    answer: 'Perpendicular Through a Point on a Line: in a plane, a line has exactly one perpendicular through each of its points.',
  }, async (ctx) => {
    ctx.tint([['0', null], ['90', null]]); // the protractor goes, and so does its teal
    ctx.say();
    const fb = FIG.fanBox(ctx.narrow), tb = [fb[0], -2.2, fb[2], fb[3]];
    const card = (S.card = CH6.card(ctx, THM.on));
    // room below P for the opposite ray, and room above for the card
    await ctx.play(AnimGroup([S.prot.hide(), fadeAll(S.protNums), frame(ctx, tb, { top: card.inset().top }, 0.8)]));
    S.vline = CH6.line(ctx.scene, FIG.P, [0, 1], { box: [tb[0], tb[1] + 0.1, tb[2], tb[3] - 0.3], z: 9 });
    await ctx.play(S.vline.show({ runTime: 0.9 }));
    ctx.scene.remove(...S.fan.mobs.filter(live));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  // ================================================================== wheel: why "in a plane"
  const WH = FIG.WHEEL;
  beat('wheel', {
    learn: 'Why does the theorem say “in a plane”? Here is a wheel on its axle, seen at a slant. Every spoke meets the axle line at the hub, at a right angle.',
    teach: 'A wheel on its axle.',
    ask: 'How does each spoke of the wheel meet the line of the axle?',
    answer: 'At the hub, at a right angle: the axle line is perpendicular to every spoke.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = ctx.narrow ? WH.narrowBox : WH.box;
    frameNow(ctx, box);
    S.axle = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [ctx.narrow ? box[0] + 0.1 : WH.span[0], -1, ctx.narrow ? box[2] - 0.1 : WH.span[1], 1], z: 5 });
    const Wl = (S.wheel = FIG.wheel(ctx));
    await ctx.play(S.axle.show({ runTime: 0.9 }));
    await ctx.play(AnimGroup([LaggedStart(Wl.rims.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.3 }), Create(Wl.hub, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(Wl.spokes.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.25 }));
    // spoke after spoke meets the axle at a right angle
    for (const i of [1, 2, 6, 5]) {
      const mk = FIG.wheelMark(Wl.spokeAngle(i), ctx.narrow ? 0.36 : 0.42);
      await ctx.play(AnimGroup([Create(mk, { runTime: 0.35 }), E.Transform(Wl.spokes[i], { stroke: K.white, width: 3 }, { runTime: 0.35 })]));
      await ctx.play(AnimGroup([FadeOut(mk, { runTime: 0.35 }), E.Transform(Wl.spokes[i], { width: 1.4 }, { runTime: 0.35 })]));
      ctx.scene.remove(mk);
    }
  });

  // ================================================================== spokes: how many in space?
  const SPOKE_SAY = {
    inf: 'Infinitely many: a spoke could point any way around the hub, square to the axle. That’s why the theorem says “in a plane”: there, just one.',
    eight: 'Eight are drawn, but a spoke could point any way around the hub, square to the axle: infinitely many. In one plane, just one.',
    one: 'In one flat plane, yes, one. But in space every spoke is a perpendicular through the hub, and there is room for infinitely many.',
  };
  beat('spokes', {
    learn: 'In space, not just on a flat page: how many lines through the hub are perpendicular to the axle? Tap one of the three boxes.',
    teach: 'Tap One, Eight or Infinitely many.',
    ask: 'In space, how many lines through the hub are perpendicular to the axle line?',
    answer: 'Infinitely many: every direction around the hub in the wheel’s plane. In one plane through the axle there is just one.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'one', text: 'One' }, { id: 'eight', text: 'Eight, one per spoke' }, { id: 'inf', text: 'Infinitely many' }]));
    await ctx.play(frame(ctx, ctx.narrow ? WH.narrowBox : WH.box, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'inf' });
    ctx.say(SPOKE_SAY[g], 'In space: infinitely many.');
    await ctx.play(w.reveal('inf'));
    // the wheel spins once: the spokes sweep through every direction around the hub
    const Wl = S.wheel;
    await ctx.play(new Anim({ runTime: 2.2 }, { update: (a) => { Wl.turn = 360 * a; Wl.update(); }, finish: () => { Wl.turn = 0; Wl.update(); } }));
    S.plane = FIG.wheelPlane();
    await ctx.play(Create(S.plane, { runTime: 1 }));
  });

  // ================================================================== off-line: the point leaves the line
  const OFF = FIG.OFF;
  const offBox = (ctx) => (ctx.narrow ? OFF.narrowBox : OFF.box);
  beat('off-line', {
    learn: 'Back to one flat plane. This time the point is not on the line: P sits above line ℓ.',
    teach: 'Point P is off line ℓ.',
    ask: 'Where is point P now?',
    answer: 'Above line ℓ, not on it.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = offBox(ctx);
    frameNow(ctx, box);
    S.ell = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [box[0] + 0.05, -1, box[2] - 0.05, 1], name: '\\ell', nameSide: 1 });
    await ctx.play(S.ell.show({ runTime: 0.9 }));
    S.Pdot = dot(OFF.P, { z: 14 });
    S.Plab = name(ctx, 'P', OFF.P, 0, -20);
    await ctx.play(AnimGroup([FadeIn(S.Pdot, { runTime: 0.4 }), Write(S.Plab, { runTime: 0.5 })]));
    await ctx.play(Indicate(S.Pdot, { scale: 2, runTime: 0.7 }));
  });

  // ================================================================== off-guess
  const OFF_SAY = {
    one: 'Exactly one, it seems. Check it next: slide a point along ℓ and watch the angle there.',
    many: 'A line through P that tilts meets ℓ at an angle other than 90°. Slide a point along ℓ next and watch: 90° comes only once.',
    two: 'A second line through P would also need 90° at ℓ. Slide a point along ℓ next: the angle passes 90° only once.',
    none: 'There is one. Slide a point along ℓ next and watch the angle there reach 90°.',
  };
  beat('off-guess', {
    learn: 'Through P, how many lines are perpendicular to ℓ? Tap None, Exactly one, Two or Many below.',
    teach: 'Tap None, Exactly one, Two or Many.',
    ask: 'Through a point P not on line ℓ, how many lines are perpendicular to ℓ?',
    answer: 'Exactly one.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, FOUR));
    await ctx.play(frame(ctx, offBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'one' });
    ctx.say(OFF_SAY[g], 'Next: slide a point along ℓ.');
    await ctx.play(w.reveal('one'));
    // a tail after the reveal: P, then the line it must reach, pulse
    await ctx.play(Indicate(S.Pdot, { scale: 2, runTime: 0.6 }));
    await ctx.play(Indicate(S.ell.path, { scale: 1.02, runTime: 0.7 }));
  });

  // ================================================================== slide-foot: the explore
  const SLIDE_DONE = 'Left of that spot the angle is under 90°; right of it, over 90°. It passes 90° just once, where F sits right under P.';
  beat('slide-foot', {
    learn: 'Slide the white dot F along ℓ. The gold angle at F changes as it goes. Find the one spot where PF meets ℓ at a right angle.',
    teach: 'Drag the white dot F along line ℓ.',
    ask: 'Slide F along ℓ. Where does segment PF meet ℓ at a right angle, and how many such spots are there?',
    answer: 'Only one: right under P. Left of it the angle is under 90° (39.8° at the start), right of it over 90°.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store, rg = OFF.range(ctx.narrow);
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, offBox(ctx), {}, 0.8)]));
    S.opts = null;
    const sl = (S.slider = CH6.slider(ctx.scene, [rg[0], 0], [rg[1], 0], { snap: 0.1, start: [OFF.start, 0], id: 'F', name: 'F', nameSide: -1, label: 'Point F: drag it along line ell' }));
    ctx.scene.remove(...sl.mobs);
    const F = () => sl.point();
    S.pf = new PathMob([OFF.P, F()], { stroke: K.white, width: 2, z: 8, cap: 'round' });
    S.pf.addUpdater((m) => { m.pts = [OFF.P, F()]; });
    S.fArc = goldArc(ctx, F, () => [F()[0] + 1, 0], OFF.P, { label: deg1, rpx: ctx.narrow ? 30 : 36 });
    const doneSay = () => ctx.say(SLIDE_DONE, 'One spot gives 90°.');
    const hitAt = (p) => Math.abs(p[0] - OFF.P[0]) < 0.05;
    if (ctx.rebuilding) {
      ctx.scene.add(...sl.mobs, S.pf);
      sl.set([OFF.P[0], 0]);
      sl.lock();
      await ctx.play(S.fArc.show());
      doneSay();
      return;
    }
    await ctx.play(AnimGroup([Create(S.pf, { runTime: 0.6 }), sl.show()]));
    await ctx.play(S.fArc.show());
    sl.on((d) => {
      if (hitAt(d.p) && !st.hit) { st.hit = true; try { doneSay(); } catch (e) { /* the beat changed */ } }
      ctx.poke();
    });
    await ctx.explore({ done: () => !!st.hit, autoComplete: () => { sl.set([OFF.P[0], 0]); st.hit = true; doneSay(); } });
    sl.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== two-halves: what "exactly one" takes
  beat('two-halves', {
    learn: 'It looks like exactly one. Proving it takes two parts: at least one (so not none) and no more than one (so not two or more).',
    teach: 'At least one + no more than one.',
    ask: 'What two things must be proved to show there is exactly one perpendicular?',
    answer: 'That there is at least one, and that there is no more than one.',
  }, async (ctx) => {
    ctx.say();
    S.halves = halves(ctx);
    await ctx.play(AnimGroup([frame(ctx, offBox(ctx), S.halves.inset(), 0.8), S.halves.show()]));
  });

  // ================================================================== aim: what "at least one" needs, and why a protractor falls short
  const PR = FIG.PROOF;
  // how far (degrees) the angle marks at A and at D stop short of their shared side, ℓ
  const GAP_A = 8, GAP_D = 14;
  const proofBox = (ctx) => (ctx.narrow ? PR.narrowBox : PR.box);
  // the pink linear pair at D: ∠ADP above ℓ and ∠ADQ below it, each stopping short of ℓ (their shared side DA) so they read as
  // two angles; right-at-d closes the gap for the squares
  function pairAtD(ctx) {
    const r = ctx.narrow ? 24 : 28, gD = (S.dGap = { g: GAP_D });
    S.dP = AN.arc(ctx.scene, PR.D, PR.P, () => polar(PR.D, 1, 180 - gD.g), { dir: 'ccw', right: false, color: K.pink, rpx: r, z: 12 });
    S.dQ = AN.arc(ctx.scene, PR.D, () => polar(PR.D, 1, 180 + gD.g), PR.Q, { dir: 'ccw', right: false, color: K.pink, rpx: r, z: 12 });
  }
  beat('aim', {
    learn: 'At least one: we must build it, not find it by eye as F did. A protractor can’t: its center would have to sit at the spot we seek.',
    teach: 'Goal: a line through P at 90° to ℓ.',
    ask: 'Why can’t a protractor alone give us a line through P perpendicular to ℓ?',
    answer: 'Sliding F only found the spot by eye; a proof has to build the line. A protractor measures angles at its center, a point on ℓ: to draw 90° through P it would have to sit at the foot of that line, the very point we are trying to find.',
  }, async (ctx) => {
    ctx.say();
    const box = proofBox(ctx), ui = ctx.uiScale;
    S.slider.lock();
    await ctx.play(AnimGroup([fadeAll([S.slider.mobs, S.pf, S.fArc]), S.halves.focus('least'), frame(ctx, box, S.halves.inset(), 0.9)]));
    // the line, clipped to the proof's (taller) view
    ctx.scene.remove(...S.ell.mobs.filter(live));
    S.ell = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [box[0] + 0.05, -1, box[2] - 0.05, 1], name: '\\ell', nameSide: 1 });
    ctx.scene.add(...S.ell.mobs);
    // the line we want: gray and dashed through P, with a question mark where it would meet ℓ
    S.want = new PathMob([PR.P, PR.Q], { stroke: K.muted, width: 1.6, dash: '6 5', z: 4, cap: 'round' });
    S.wantQ = Text('?', { at: PR.D, dx: 16 * ui, dy: 18 * ui, size: ctx.narrow ? 22 : 24, color: K.muted, z: 14 });
    await ctx.play(Create(S.want, { runTime: 1 }));
    await ctx.play(Write(S.wantQ, { runTime: 0.5 }));
    await ctx.play(Indicate(S.wantQ, { scale: 1.4, runTime: 0.7 }));
  });

  // ================================================================== idea: a right angle without measuring?
  beat('idea', {
    learn: 'So we need a right angle without measuring one. Think back to linear pairs: when must both angles of a linear pair be 90°?',
    teach: 'Ask: when is a linear pair two right angles?',
    ask: 'Where could a right angle come from without measuring? When are both angles of a linear pair right angles?',
    answer: 'When the two angles are equal: an equal linear pair is always two right angles (the Equal Pair Theorem).',
  }, async (ctx) => {
    ctx.say();
    // the linear pair where the wanted line would cross ℓ, in pink
    pairAtD(ctx);
    await ctx.play(LaggedStart([S.dP.show(), S.dQ.show()], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([S.dP.flash(), S.dQ.flash()]));
    await ctx.play(Indicate(S.wantQ, { scale: 1.4, runTime: 0.7 }));
  });

  // ================================================================== mirror: equal angles from congruent triangles
  beat('mirror', {
    learn: 'When they’re equal (Equal Pair Theorem). Congruent triangles can make them equal: one cornered at the crossing, and its copy below ℓ.',
    teach: 'Equal angles at the foot: copy a triangle.',
    ask: 'How could we make the two angles where the line crosses ℓ equal?',
    answer: 'With congruent triangles: a triangle above ℓ with a corner there, and an exact copy of it below ℓ. Their matching angles there are equal, so by the Equal Pair Theorem each is 90°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.wantQ, { runTime: 0.4 }));
    S.wantQ = null;
    // a faint triangle above ℓ, from a point on ℓ to P to the crossing; a copy of it folds down below ℓ
    const fill = (pts) => new PathMob(pts, { closed: true, stroke: K.muted, width: 1.2, z: 1, style: { fill: K.white, fillOpacity: 0.1 } });
    const top = [PR.A, PR.P, PR.D];
    S.ghost = [fill(top), fill(top)];
    await ctx.play(FadeIn(S.ghost[0], { runTime: 0.6 }));
    ctx.scene.add(S.ghost[1]);
    const fold = S.ghost[1];
    await ctx.play(new Anim({ runTime: 1.4 }, {
      update: (a) => { fold.pts = top.map(([x, y]) => [x, y * Math.cos(Math.PI * a)]); },
      finish: () => { fold.pts = top.map(([x, y]) => [x, -y]); },
    }));
    await ctx.play(AnimGroup([S.dP.flash(), S.dQ.flash()]));
  });

  // ================================================================== line-ap: start the construction
  beat('line-ap', {
    learn: 'The crossing is unknown, so start at a point A we pick on ℓ, with B beside it. Draw line AP; ∠PAB, in gold, is the first part to copy below ℓ.',
    teach: 'Points A, B on ℓ; draw line AP.',
    ask: 'Why does the triangle start at A, and which angle does line AP make with ℓ there?',
    answer: 'The crossing is not known yet, so the triangle starts at a point A we can pick on ℓ. The angle is ∠PAB, between ray AP and ray AB; we will copy it below ℓ to build the matching triangle.',
  }, async (ctx) => {
    ctx.say();
    const box = proofBox(ctx);
    // the sketch goes; the real construction starts
    await ctx.play(fadeAll([S.ghost, S.want, S.dP, S.dQ], 0.6));
    S.ghost = null; S.want = null; S.dP = null; S.dQ = null;
    S.A = dot(PR.A); S.B = dot(PR.B);
    S.Alab = ctx.narrow ? name(ctx, 'A', PR.A, -12, -14) : name(ctx, 'A', PR.A, -6, 18); S.Blab = name(ctx, 'B', PR.B, 0, 18);
    await ctx.play(AnimGroup([FadeIn([S.A, S.B], { runTime: 0.4 }), Write(S.Alab, { runTime: 0.5 }), Write(S.Blab, { runTime: 0.5 })]));
    S.ap = CH6.line(ctx.scene, PR.A, PR.P, { box: [box[0] + 0.05, box[1] + 0.3, box[2] - 0.05, box[3] - 0.05], z: 5 });
    await ctx.play(S.ap.show({ runTime: 0.9 }));
    // the arc stops a few degrees short of ℓ, so it and its copy below ℓ read as two angles, not one
    S.arcP = goldArc(ctx, PR.A, polar(PR.A, 1, GAP_A), PR.P, { rpx: ctx.narrow ? 34 : 44 });
    await ctx.play(S.arcP.show());
  });

  // ================================================================== copy-angle: ray AC below the line
  beat('copy-angle', {
    learn: 'Copy it below ℓ: draw ray AC with ∡CAB = ∡PAB (∡ means “the measure of”). The Protractor Postulate lets us draw it.',
    teach: 'Copy angle PAB below line ℓ.',
    ask: 'How is ray AC drawn, and what lets us draw it?',
    answer: 'Below ℓ, so that ∡CAB = ∡PAB; the Protractor Postulate gives a ray at any measure we choose.',
  }, async (ctx) => {
    ctx.say();
    const L = ctx.narrow ? 5.4 : 5.6;
    S.ac = ray(PR.A, -PR.ang, L);
    await ctx.play(S.ac.show(0.9));
    S.Clab = name(ctx, 'C', S.ac.tip, 14, 4);
    S.arcC = goldArc(ctx, PR.A, S.ac.tip, polar(PR.A, 1, -GAP_A), { rpx: ctx.narrow ? 34 : 44 });
    await ctx.play(AnimGroup([Write(S.Clab, { runTime: 0.5 }), S.arcC.show()]));
    await ctx.play(AnimGroup([S.arcP.flash(), S.arcC.flash()]));
  });

  // ================================================================== copy-length: Q with AQ = AP
  beat('copy-length', {
    learn: 'Copy side AP too: on ray AC, mark the point Q with AQ = AP. The Ruler Postulate lets us measure off any length along a ray.',
    teach: 'Mark Q on ray AC with AQ = AP.',
    ask: 'Where is Q, and why can we put it there?',
    answer: 'On ray AC with AQ = AP; the Ruler Postulate lets us measure off a given length along a ray.',
  }, async (ctx) => {
    ctx.say();
    S.tAP = CH6.ticks(ctx.scene, PR.A, PR.P, 1);
    await ctx.play(S.tAP.show());
    const st = { s: 0 };
    S.Q = dot(PR.A, { z: 14 });
    S.Q.addUpdater((m) => { m.p = polar(PR.A, PR.AP * st.s, -PR.ang); });
    await ctx.play(FadeIn(S.Q, { runTime: 0.3 }));
    await ctx.play(new Anim({ runTime: 1.2 }, { update: (a) => { st.s = a; }, finish: () => { st.s = 1; } }));
    S.Qlab = name(ctx, 'Q', PR.Q, -16, 10);
    S.tAQ = CH6.ticks(ctx.scene, PR.A, PR.Q, 1);
    await ctx.play(AnimGroup([Write(S.Qlab, { runTime: 0.5 }), S.tAQ.show()]));
  });

  // ================================================================== draw-pq: the crossing point D
  beat('draw-pq', {
    learn: 'Join P to its copy, Q. P is above ℓ and Q is below it, so segment PQ must cross ℓ. Call the crossing point D.',
    teach: 'Segment PQ crosses ℓ at D.',
    ask: 'Why must segment PQ cross line ℓ?',
    answer: 'P is on one side of ℓ and Q on the other, so the segment joining them crosses ℓ, at D.',
  }, async (ctx) => {
    ctx.say();
    S.pq = new PathMob([PR.P, PR.Q], { stroke: K.white, width: 2, z: 6, cap: 'round' });
    await ctx.play(Create(S.pq, { runTime: 0.9 }));
    S.D = dot(PR.D, { z: 14 });
    S.Dlab = name(ctx, 'D', PR.D, 14, -14);
    await ctx.play(AnimGroup([FadeIn(S.D, { runTime: 0.4 }), Write(S.Dlab, { runTime: 0.5 })]));
    await ctx.play(Indicate(S.D, { scale: 2, runTime: 0.6 }));
  });

  // ================================================================== two-triangles: the parts that match
  beat('two-triangles', {
    learn: 'Now look at two triangles, △APD above ℓ and △AQD below it. They share side AD, they have AP = AQ, and their angles at A are equal.',
    teach: '△APD and △AQD: three matching parts.',
    ask: 'Which parts of △APD and △AQD are known to be equal?',
    answer: 'AP = AQ (marked), AD = AD (shared), and ∡PAD = ∡QAD (the copied angle).',
  }, async (ctx) => {
    ctx.say();
    const fill = (pts) => new PathMob(pts, { closed: true, stroke: 'none', width: 0, z: 1, style: { fill: K.white, fillOpacity: 0.12 } });
    S.triP = fill([PR.A, PR.P, PR.D]); S.triQ = fill([PR.A, PR.Q, PR.D]);
    await ctx.play(FadeIn(S.triP, { runTime: 0.6 }));
    await ctx.play(FadeIn(S.triQ, { runTime: 0.6 }));
    await ctx.play(AnimGroup([flashLine(PR.A, PR.D), Indicate([...S.tAP.mobs, ...S.tAQ.mobs], { scale: 1.6, runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.arcP.flash(), S.arcC.flash()]));
  });

  // ================================================================== sas: which shortcut?
  const SAS_SAY = {
    sas: 'SAS: two sides, AP = AQ and AD = AD, and the angle between them, at A. So △APD ≅ △AQD.',
    asa: 'ASA needs two pairs of angles, and we know just one, at A, between two pairs of equal sides. That’s SAS: △APD ≅ △AQD.',
    sss: 'SSS needs all three sides, but we don’t know that PD = QD yet. Two sides and the angle between them: SAS.',
  };
  beat('sas', {
    learn: 'Which shortcut shows the two triangles are congruent (≅), the same size and shape? Tap SAS, ASA or SSS below.',
    teach: 'Tap SAS, ASA or SSS.',
    ask: 'Why is △APD ≅ △AQD?',
    answer: 'SAS: AP = AQ, ∡PAD = ∡QAD (the angle between those sides), and AD = AD.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'SAS (side, angle, side)' }, { id: 'asa', text: 'ASA (angle, side, angle)' }, { id: 'sss', text: 'SSS (side, side, side)' }]));
    await ctx.play(frame(ctx, proofBox(ctx), Object.assign(S.halves.inset(), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    ctx.say(SAS_SAY[g], 'SAS: △APD ≅ △AQD.');
    await ctx.play(w.reveal('sas'));
    // a tail after the reveal: side, angle, side, in that order
    await ctx.play(Indicate([...S.tAP.mobs, ...S.tAQ.mobs], { scale: 1.6, runTime: 0.6 }));
    await ctx.play(AnimGroup([S.arcP.flash(), S.arcC.flash()]));
    await ctx.play(flashLine(PR.A, PR.D));
  });

  // ================================================================== equal-at-d: matching angles
  const mADP = FIG.tc(K.pink, '\\measuredangle ADP'), mADQ = FIG.tc(K.pink, '\\measuredangle ADQ');
  const EQ_D = `${mADP} = ${mADQ}`, EQ_D90 = `${mADP} = ${mADQ} = 90^{\\circ}`;
  beat('equal-at-d', {
    learn: 'Matching parts of congruent triangles are equal, so the pink angles at D match: ∡ADP = ∡ADQ.',
    teach: 'Matching parts: ∡ADP = ∡ADQ.',
    ask: 'Since △APD ≅ △AQD, which angles at D are equal?',
    answer: '∠ADP and ∠ADQ: matching parts of congruent triangles.',
  }, async (ctx) => {
    ctx.say();
    // the row is laid out where its longer form (right-at-d) will be centered, so nothing slides when it grows
    S.eq = underRow(ctx, EQ_D, 0, EQ_D90);
    await ctx.play(AnimGroup([S.opts.hide(), fadeAll([S.triP, S.triQ]), frame(ctx, proofBox(ctx), rowInset(ctx, 1), 0.8)]));
    S.opts = null;
    pairAtD(ctx);
    await ctx.play(AnimGroup([S.dP.show(), S.dQ.show()]));
    await ctx.play(AnimGroup([S.dP.flash(), S.dQ.flash()]));
    await ctx.play(Write(S.eq, { runTime: 0.8 }));
  });

  // ================================================================== right-at-d: an equal linear pair
  beat('right-at-d', {
    learn: 'They form a linear pair, too. Just as planned: equal angles in a linear pair are 90° each (Equal Pair Theorem). So PQ ⊥ ℓ: at least one.',
    teach: 'An equal linear pair: two right angles.',
    ask: 'Why are ∠ADP and ∠ADQ right angles?',
    answer: 'They are equal and they form a linear pair, so by the Equal Pair Theorem each is a right angle (90°). Hence PQ ⊥ ℓ.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([flashLine(PR.P, PR.Q), S.dP.flash(), S.dQ.flash()]));
    // the row grows by "= 90°", in place: the two pink measures stay where they are
    const to = underRow(ctx, EQ_D90, 0, EQ_D90, S.eq.left);
    await ctx.play(TransformMatchingTex(S.eq, to, { runTime: 1.2 }));
    S.eq = to;
    S.dGap.g = 0;
    // right-angle squares are always white
    S.dP.set({ right: true, color: K.white }); S.dQ.set({ right: true, color: K.white });
    await ctx.play(AnimGroup([Indicate(S.eq, { scale: 1.1, runTime: 0.6 }), S.dP.flash(), S.dQ.flash()]));
  });

  // ================================================================== suppose-two: the indirect proof begins
  const supposed = (ctx, D) => {
    const box = proofBox(ctx);
    return CH6.line(ctx.scene, PR.P, D, { box: [box[0] + 0.05, box[1] + 0.3, box[2] - 0.05, box[3] - 0.05], dash: [7, 5], z: 6 });
  };
  beat('suppose-two', {
    learn: 'Now, no more than one. Prove it indirectly: suppose two different lines through P were both ⊥ ℓ, and find a contradiction.',
    teach: 'Suppose two perpendiculars.',
    ask: 'How does the indirect proof of “no more than one” begin?',
    answer: 'By supposing the opposite: that two different lines through P are both perpendicular to ℓ.',
  }, async (ctx) => {
    ctx.say();
    const keep = new Set([...S.ell.mobs, S.Pdot, S.Plab, ...S.halves.mobs]);
    await ctx.play(AnimGroup([fadeAll(ctx.scene.mobs.filter((m) => !keep.has(m))), S.halves.focus('most'), frame(ctx, proofBox(ctx), S.halves.inset(), 0.8)]));
    S.eq = null;
    S.s1 = supposed(ctx, FIG.D1); S.s2 = supposed(ctx, FIG.D2);
    await ctx.play(LaggedStart([S.s1.show({ runTime: 0.8 }), S.s2.show({ runTime: 0.8 })], { lagRatio: 0.5 }));
    const mk = (D, away) => liveSquare(ctx, D, away, heading(D, PR.P), { dash: '3 3', width: 1.6 });
    S.m1 = mk(FIG.D1, 180); S.m2 = mk(FIG.D2, 0);
    S.d1 = name(ctx, 'D_1', FIG.D1, 14, 16); S.d2 = name(ctx, 'D_2', FIG.D2, -14, 16);
    // both lines run on past P, so its name moves beside it
    const oldP = S.Plab;
    S.Plab = name(ctx, 'P', PR.P, 17, 0);
    // between the two dashed lines below ℓ, so it names both
    S.sup = Text('(supposed)', { at: [PR.D[0], -1.7], size: ctx.narrow ? 14 : 16, color: K.muted, z: 14 });
    await ctx.play(AnimGroup([Create(S.m1, { runTime: 0.5 }), Create(S.m2, { runTime: 0.5 }), Write(S.d1, { runTime: 0.5 }), Write(S.d2, { runTime: 0.5 }), Write(S.sup, { runTime: 0.6 }), FadeOut(oldP, { runTime: 0.3 }), Write(S.Plab, { runTime: 0.5 })]));
    ctx.scene.remove(oldP);
  });

  // ================================================================== no-more: the Two Perpendiculars Test
  const NOMORE_SAY = {
    par: 'Two lines of one plane, both perpendicular to a third line, are parallel. So these two would be parallel: they would never meet.',
    perp: 'Each one is perpendicular to ℓ, not to the other. The test says two lines perpendicular to the same line are parallel.',
    same: 'That is where this proof is heading. But the test itself says two lines perpendicular to the same line are parallel.',
  };
  beat('no-more', {
    learn: 'Recall the Two Perpendiculars Test from the last lesson. What does it say about these two lines? Tap one of the three answers below.',
    teach: 'Tap what the test says about the two lines.',
    ask: 'Two lines through P are both perpendicular to ℓ. What does the Two Perpendiculars Test say about them?',
    answer: 'They are parallel: two lines of one plane that are both perpendicular to a third line are parallel.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'par', text: 'They are parallel' }, { id: 'perp', text: 'They are perpendicular' }, { id: 'same', text: 'They are the same line' }]));
    await ctx.play(frame(ctx, proofBox(ctx), Object.assign(S.halves.inset(), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'par' });
    ctx.say(NOMORE_SAY[g], 'The test: they would be parallel.');
    await ctx.play(w.reveal('par'));
    // a tail after the reveal: a flash runs down each supposed line, then P, where both pass, pulses
    await ctx.play(LaggedStart([flashLine(PR.P, FIG.D1), flashLine(PR.P, FIG.D2)], { lagRatio: 0.4 }));
    await ctx.play(Indicate(S.Pdot, { scale: 2, runTime: 0.6 }));
  });

  // ================================================================== contradiction-p: they meet at P
  beat('contradiction-p', {
    learn: 'Parallel lines never meet. But both lines pass through P, so they do meet: a contradiction. So no more than one perpendicular.',
    teach: 'Both pass through P: a contradiction.',
    ask: 'What contradiction shows that P can’t have two perpendiculars to ℓ?',
    answer: 'The two lines would be parallel, so they could never meet, yet both pass through P. So the supposition is false.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    await ctx.play(AnimGroup([S.opts.hide(), frame(ctx, proofBox(ctx), rowInset(ctx, 1), 0.8)]));
    S.opts = null;
    // dotted parallel marks: what the test would give
    S.pm = [CH6.parallelMarks(ctx.scene, FIG.D1, PR.P, 1, { dash: true, at: 0.3 }), CH6.parallelMarks(ctx.scene, FIG.D2, PR.P, 1, { dash: true, at: 0.3 })];
    await ctx.play(AnimGroup(S.pm.map((m) => m.show())));
    await ctx.play(Indicate(S.Pdot, { scale: 2.4, runTime: 0.8 }));
    // the two facts side by side, with a zigzag between them
    const row = underRow(ctx, ''), y = row.at[1], cx = row.at[0], sz = ctx.narrow ? 16 : 19, sep = (ctx.narrow ? 70 : 96) * ui, zw = (ctx.narrow ? 13 : 18) * ui;
    const a = Text('never meet', { space: 'hud', at: [cx - sep, y], size: sz, z: 30 });
    const b = Text('meet at P', { space: 'hud', at: [cx + sep, y], size: sz, z: 30 });
    const zig = new PathMob(zigPts(cx - zw, cx + zw, y, 5 * ui, 3), { space: 'hud', stroke: K.white, width: 2, z: 31 });
    S.contra = [a, b, zig];
    await ctx.play(LaggedStart([Write(a, { runTime: 0.6 }), Write(b, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(Create(zig, { runTime: 0.6 }));
    // the supposed lines go; the one perpendicular, PD, stays
    await ctx.play(fadeAll([S.s1.mobs, S.s2.mobs, S.m1, S.m2, S.d1, S.d2, S.sup, S.pm.map((m) => m.mobs)], 0.7));
    S.pd = new PathMob([PR.P, PR.D], { stroke: K.white, width: 2, z: 6, cap: 'round' });
    S.D = dot(PR.D, { z: 14 });
    S.sqD = liveSquare(ctx, PR.D, 0, 90);
    await ctx.play(AnimGroup([Create(S.pd, { runTime: 0.8 }), FadeIn(S.D, { runTime: 0.4 }), new Succession([Wait(0.5), Create(S.sqD, { runTime: 0.4 })])]));
  });

  // ================================================================== theorem-off: the second theorem
  beat('theorem-off', {
    learn: 'Both parts are proved: a line has exactly one perpendicular through each point off it, as the card says.',
    teach: 'One perpendicular through P off ℓ.',
    ask: 'State the theorem about perpendiculars through a point not on a line.',
    answer: 'Perpendicular Through a Point off a Line: a line has exactly one perpendicular through each point that is not on it.',
  }, async (ctx) => {
    ctx.say();
    const H = S.halves;
    await ctx.play(AnimGroup([H.focus('both'), Indicate([H.labels.least, H.labels.most], { scale: 1.1, runTime: 0.6 })]));
    await ctx.play(AnimGroup([E.Transform(H.labels.eq, { opacity: 1 }, { runTime: 0.1 }), Indicate(H.labels.eq, { scale: 1.25, runTime: 0.7 })]));
    await ctx.play(fadeAll([H.mobs, S.contra]));
    S.halves = null;
    const card = (S.card = CH6.card(ctx, THM.off));
    await ctx.play(AnimGroup([frame(ctx, proofBox(ctx), { top: card.inset().top }, 0.8), card.show()]));
    await ctx.play(card.flash());
  });

  // ================================================================== tools: compass and straightedge
  const ON = FIG.ON;
  const onBox = (ctx) => (ctx.narrow ? ON.narrowBox : ON.box);
  beat('tools', {
    learn: 'Now to draw these perpendiculars with only the tools from the lesson on constructions: a straightedge for lines, a compass for circles.',
    teach: 'Compass and straightedge.',
    ask: 'Which two tools are used for constructions, and what does each draw?',
    answer: 'A straightedge (a ruler with no marks), which draws lines, and a compass, which draws circles and arcs.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = onBox(ctx);
    frameNow(ctx, box);
    S.ell = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [box[0] + 0.05, -1, box[2] - 0.05, 1], name: '\\ell', nameSide: 1 });
    S.Pdot = dot(ON.P, { z: 14 });
    S.Plab = name(ctx, 'P', ON.P, -14, 18);
    await ctx.play(AnimGroup([S.ell.show({ runTime: 0.8 }), FadeIn(S.Pdot, { runTime: 0.4 }), Write(S.Plab, { runTime: 0.5 })]));
    S.comp = CH6.compass(ctx.scene);
    const n = ctx.narrow;
    // the compass stands with its legs about 60 degrees apart, so it reads as a compass at both sizes; on a phone it stands
    // higher and farther right, and the straightedge farther left, so the compass's name stays clear of the name of line ℓ and
    // con-idea's dashed line and question mark have room between the two tools
    const gAt = n ? [1.5, 2.2] : [2.4, 1.2], gR = n ? 1.0 : 0.8, r0 = n ? [-3.1, 2.9] : [-4.2, 2.4], r1 = n ? [-0.95, 2.9] : [-1.4, 2.4];
    S.glyph = S.comp.glyph(gAt, gR, 0);
    S.ruler = S.comp.ruler(r0, r1);
    // small gray names under the two drawings
    const ui = ctx.uiScale, tsz = n ? 14 : 15;
    S.toolNames = [
      Text('straightedge', { at: [(r0[0] + r1[0]) / 2, r0[1]], dy: (16 + 6 + tsz * 0.65) * ui, size: tsz, color: K.muted, z: 14 }),
      Text('compass', { at: [gAt[0] + gR / 2, gAt[1]], dy: (6 + tsz * 0.65) * ui, size: tsz, color: K.muted, z: 14 }),
    ];
    await ctx.play(LaggedStart([S.ruler.show({ runTime: 0.6 }), FadeIn(S.toolNames[0], { runTime: 0.5 }), S.glyph.show({ runTime: 0.6 }), FadeIn(S.toolNames[1], { runTime: 0.5 })], { lagRatio: 0.5 }));
  });

  // ================================================================== con-idea: no tool measures an angle
  beat('con-idea', {
    learn: 'Neither tool measures angles, but a compass makes equal lengths. Which earlier idea turns equal lengths into a perpendicular?',
    teach: 'How can equal lengths give 90°?',
    ask: 'Neither tool measures angles. Which earlier idea could turn equal lengths into a line perpendicular to ℓ?',
    answer: 'The perpendicular bisector: two points, each as far from one end of a segment as from the other, fix its perpendicular bisector (Equidistant Points Theorem). The steps below make those equal lengths.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    await ctx.play(Indicate([...S.glyph.mobs, S.toolNames[1]].filter(live), { scale: 1.15, runTime: 0.8 }));
    // the line we want: gray and dashed up from P, with a question mark
    const top = [ON.P[0], onBox(ctx)[3] - 0.5];
    S.want = new PathMob([ON.P, top], { stroke: K.muted, width: 1.6, dash: '6 5', z: 4, cap: 'round' });
    S.wantQ = Text('?', { at: top, dx: 16 * ui, dy: 6 * ui, size: ctx.narrow ? 22 : 24, color: K.muted, z: 14 });
    await ctx.play(Create(S.want, { runTime: 0.9 }));
    await ctx.play(Write(S.wantQ, { runTime: 0.5 }));
    await ctx.play(Indicate(S.wantQ, { scale: 1.4, runTime: 0.7 }));
  });

  // ================================================================== on-arc1: an arc around P
  beat('on-arc1', {
    learn: 'Start with equal lengths. Swing an arc around P so it crosses ℓ twice, at A and B. All its points are equally far from P, so PA = PB.',
    teach: 'An arc around P cuts ℓ at A and B.',
    ask: 'Why is PA = PB?',
    answer: 'A and B lie on one arc around P, and every point of that arc is the same distance from P.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.glyph.hide(), S.ruler.hide(), fadeAll([S.toolNames, S.want, S.wantQ])]));
    S.want = null; S.wantQ = null;
    await ctx.play(S.comp.arc(ON.P, ON.r1, -18, 198, { runTime: 1.4 }));
    await ctx.play(AnimGroup([S.comp.dot(ON.A, 'A', { dir: 215 }), S.comp.dot(ON.B, 'B', { dir: 325 })]));
    S.tk = [CH6.ticks(ctx.scene, ON.P, ON.A, 1, { color: K.muted }), CH6.ticks(ctx.scene, ON.P, ON.B, 1, { color: K.muted })];
    await ctx.play(AnimGroup(S.tk.map((t) => t.show())));
  });

  // ================================================================== on-arc2: equal arcs from A and B
  beat('on-arc2', {
    learn: 'P is as far from A as from B. Find a second such point: equal arcs from A and B, wider than PA (at PA they’d just touch at P), cross at C.',
    teach: 'Equal arcs from A and B cross at C.',
    ask: 'Why is C as far from A as from B, and why are the arcs wider than PA?',
    answer: 'The two arcs, from A and from B, have the same radius, and C lies on both. At radius PA they would only touch at P, so a wider opening is needed for a second point.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.comp.measure(ON.A, [ON.A[0] + ON.r2 * 0.6, ON.A[1] + ON.r2 * 0.8], { runTime: 0.8 }));
    await ctx.play(S.comp.arc(ON.A, ON.r2, 36, 66, { runTime: 1 }));
    await ctx.play(S.comp.arc(ON.B, ON.r2, 114, 144, { runTime: 1 }));
    await ctx.play(S.comp.dot(ON.C, 'C', { dir: 0 }));
  });

  // ================================================================== on-why: why CP is perpendicular
  const ONWHY_SAY = {
    eq: 'The Equidistant Points Theorem: two points each as far from A as from B fix AB’s perpendicular bisector. AB is on ℓ, so CP ⊥ ℓ.',
    look: 'Looks can’t prove a right angle. P and C are each as far from A as from B, so CP is AB’s perpendicular bisector: CP ⊥ ℓ.',
  };
  beat('on-why', {
    learn: 'Use the straightedge to draw line CP. Why must line CP be perpendicular to ℓ? Tap one of the two reasons below.',
    teach: 'Tap the reason line CP ⊥ ℓ.',
    ask: 'Why is line CP perpendicular to ℓ?',
    answer: 'P and C are each as far from A as from B, and two such points fix the perpendicular bisector of AB; so CP ⊥ AB, which lies on ℓ.',
  }, async (ctx) => {
    ctx.say();
    const box = onBox(ctx);
    const se = S.comp.straightedge(ON.P, ON.C, { box: [box[0], box[1] + 0.1, box[2], box[3] - 0.1] });
    S.cp = se.line;
    await ctx.play(se.anim);
    const w = (S.opts = options(ctx, [{ id: 'eq', text: 'P, C each as far from A as from B' }, { id: 'look', text: 'Line CP looks straight up' }]));
    await ctx.play(frame(ctx, box, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    ctx.say(ONWHY_SAY[g], 'So line CP ⊥ AB, and AB is on ℓ.');
    S.sqP = liveSquare(ctx, ON.P, 0, 90);
    await ctx.play(AnimGroup([w.reveal('eq'), Create(S.sqP, { runTime: 0.5 })]));
    // a tail after the reveal: the right angle at P pulses
    await ctx.play(Indicate(S.sqP, { scale: 1.5, runTime: 0.7 }));
  });

  // ================================================================== off-arc1: P off the line
  const OC = FIG.OFFC;
  const ocBox = (ctx) => (ctx.narrow ? OC.narrowBox : OC.box);
  beat('off-arc1', {
    learn: 'With P off the line, the same moves work. Swing an arc around P that crosses ℓ at two points, A and B. Again PA = PB.',
    teach: 'An arc around P cuts ℓ at A and B.',
    ask: 'With P not on ℓ, how do you find A and B?',
    answer: 'Swing an arc around P, wide enough to cross ℓ twice; it crosses at A and B, and PA = PB.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = ocBox(ctx);
    frameNow(ctx, box);
    S.ell = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [box[0] + 0.05, -1, box[2] - 0.05, 1], name: '\\ell', nameSide: 1 });
    S.Pdot = dot(OC.P, { z: 14 });
    S.Plab = name(ctx, 'P', OC.P, 14, -14);
    await ctx.play(AnimGroup([S.ell.show({ runTime: 0.8 }), FadeIn(S.Pdot, { runTime: 0.4 }), Write(S.Plab, { runTime: 0.5 })]));
    S.comp = CH6.compass(ctx.scene);
    await ctx.play(ctx.narrow ? S.comp.arc(OC.P, OC.r1, 222, 318, { runTime: 1.3 }) : S.comp.arc(OC.P, OC.r1, 212, 328, { runTime: 1.3 }));
    await ctx.play(AnimGroup([S.comp.dot(OC.A, 'A', { dir: 215 }), S.comp.dot(OC.B, 'B', { dir: 325 })]));
  });

  // ================================================================== off-arc2: equal arcs below, then line PC
  beat('off-arc2', {
    learn: 'Equal arcs from A and B cross at C, here below ℓ (above works too). P and C are each as far from A as from B, so line PC ⊥ ℓ.',
    teach: 'Equal arcs cross at C. Draw line PC.',
    ask: 'Why is line PC perpendicular to ℓ?',
    answer: 'P and C are each as far from A as from B, so PC is the perpendicular bisector of AB, which lies on ℓ.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.comp.arc(OC.A, OC.r2, -60, -29, { runTime: 0.9 }));
    await ctx.play(S.comp.arc(OC.B, OC.r2, 209, 240, { runTime: 0.9 }));
    await ctx.play(S.comp.dot(OC.C, 'C', { dir: 0 }));
    const box = ocBox(ctx);
    const se = S.comp.straightedge(OC.P, OC.C, { box: [box[0], box[1] + 0.1, box[2], box[3] - 0.1] });
    await ctx.play(se.anim);
    S.sqF = liveSquare(ctx, [OC.P[0], 0], 0, 90);
    await ctx.play(Create(S.sqF, { runTime: 0.5 }));
  });

  // ================================================================== your-turn: two perpendiculars to BY
  const YT = FIG.YT;
  const ytBox = (ctx) => (ctx.narrow ? YT.narrowBox : YT.box);
  const YT_SAY = {
    par: 'Parallel. Both are perpendicular to BY, and two lines of one plane that are both perpendicular to a third line are parallel.',
    perp: 'Each was drawn perpendicular to BY, not to the other. Two lines perpendicular to the same line, in a plane, are parallel.',
    meet: 'To meet, they would have to lean toward each other. Both stand square on BY, so by the Two Perpendiculars Test they are parallel.',
  };
  beat('your-turn', {
    learn: 'Your turn. Lines through B and through A are each perpendicular to line BY. How are the two related? Tap one of the boxes below.',
    teach: 'Your turn: tap how the two lines relate.',
    ask: 'Lines are constructed through B (on line BY) and through A (off it), each perpendicular to BY. How are the two lines related?',
    answer: 'They are parallel: two lines of one plane that are both perpendicular to a third line are parallel (the Two Perpendiculars Test). The tempting answer is “perpendicular”.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = ytBox(ctx), inner = [box[0] + 0.05, box[1] + 0.1, box[2] - 0.05, box[3] - 0.1];
    frameNow(ctx, box);
    S.by = CH6.line(ctx.scene, YT.B, YT.Y, { box: [box[0] + 0.05, -1, box[2] - 0.05, 1] });
    const lab = (s, p, dx, dy) => name(ctx, s, p, dx, dy);
    S.pts = [dot(YT.B), dot(YT.Y), dot(YT.A)];
    S.labs = [lab('B', YT.B, -14, 18), lab('Y', YT.Y, 0, 18), lab('A', YT.A, 14, -14)];
    await ctx.play(AnimGroup([S.by.show({ runTime: 0.8 }), FadeIn(S.pts, { runTime: 0.4 }), LaggedStart(S.labs.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.4 })]));
    const C = (S.comp = CH6.compass(ctx.scene));
    const q = 0.55;
    // through B, on the line
    await ctx.play(C.arc(YT.B, 1.2, 0, 180, { runTime: 0.8 }));
    await ctx.play(C.arc(YT.b1, 2, 40, 66, { runTime: q }));
    await ctx.play(C.arc(YT.b2, 2, 114, 140, { runTime: q }));
    const s1 = C.straightedge(YT.B, YT.bC, { box: inner });
    await ctx.play(s1.anim);
    // through A, off the line
    await ctx.play(C.arc(YT.A, 2.8, 214, 326, { runTime: 0.8 }));
    await ctx.play(C.arc(YT.a1, 2.4, -58, -30, { runTime: q }));
    await ctx.play(C.arc(YT.a2, 2.4, 210, 238, { runTime: q }));
    const s2 = C.straightedge(YT.A, YT.aC, { box: inner });
    await ctx.play(s2.anim);
    S.yl = [s1.line, s2.line];
    S.ysq = [liveSquare(ctx, YT.B, 0, 90), liveSquare(ctx, [YT.A[0], 0], 0, 90)];
    await ctx.play(AnimGroup([C.clear(), ...S.ysq.map((m) => Create(m, { runTime: 0.5 }))]));
    const w = (S.opts = options(ctx, [{ id: 'par', text: 'They are parallel' }, { id: 'perp', text: 'They are perpendicular' }, { id: 'meet', text: 'They meet above BY' }], { markWrong: true }));
    await ctx.play(frame(ctx, box, { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'par' });
    ctx.say(YT_SAY[g], 'Both ⊥ BY: parallel.');
    await ctx.play(w.reveal('par'));
    const yTop = box[3] - 0.9;
    S.ypm = [CH6.parallelMarks(ctx.scene, [YT.B[0], -1], [YT.B[0], yTop], 1, { at: 0.75 }), CH6.parallelMarks(ctx.scene, [YT.A[0], -1], [YT.A[0], yTop], 1, { at: 0.75 })];
    await ctx.play(AnimGroup(S.ypm.map((m) => m.show())));
  });

  // ================================================================== resolve: back to Pisa
  beat('resolve', {
    learn: 'Back to Pisa. Through the tower’s foot there is exactly one upright line, and the tower isn’t on it. For centuries it tipped farther from it.',
    teach: 'Exactly one upright line through P.',
    ask: 'What does this lesson say about the tower and the ground?',
    answer: 'Exactly one line through the tower’s foot P is perpendicular to the ground, and the leaning tower is not on it.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const fb = FIG.fanBox(ctx.narrow);
    frameNow(ctx, fb);
    S.ground = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [fb[0], -1, fb[2], 1], name: '\\ell', nameSide: 1 });
    S.sand = FIG.sand(fb[0], fb[2]);
    const T = (S.tower = FIG.tower(ctx, FIG.P, FIG.LEAN));
    await ctx.play(AnimGroup([S.ground.show({ runTime: 0.7 }), FadeIn(S.sand, { runTime: 0.6 }), LaggedStart(T.floors.map((fl) => FadeIn(fl, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    S.Pdot = dot(FIG.P, { z: 14 });
    await ctx.play(FadeIn(S.Pdot, { runTime: 0.3 }));
    S.up = CH6.line(ctx.scene, FIG.P, [0, 1], { box: [fb[0], fb[1] + 0.05, fb[2], fb[3] - 0.3], dash: [7, 5], z: 9 });
    S.upSq = liveSquare(ctx, FIG.P, 0, 90);
    await ctx.play(AnimGroup([S.up.show({ runTime: 0.9 }), new Succession([Wait(0.5), Create(S.upSq, { runTime: 0.4 })])]));
    S.axis = new PathMob([FIG.P, polar(FIG.P, FIG.TOWER_LEN + 0.3, FIG.LEAN)], { stroke: K.gold, width: 2.5, z: 10, cap: 'round' });
    await ctx.play(Create(S.axis, { runTime: 0.8 }));
    // the tower dims behind its gold axis, which leans off the one upright line
    await ctx.play(E.Transform(T.mobs, { opacity: 0.35 }, { runTime: 0.7 }));
    await ctx.play(Indicate(S.axis, { scale: 1.03, runTime: 0.6 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    { row: 'In a plane, through a point on a line: exactly one perpendicular.', icon: (b) => FIG.icon(b, 'on') },
    { row: 'Through a point off a line: exactly one perpendicular.', icon: (b) => FIG.icon(b, 'off') },
    { row: 'In space, a line has infinitely many perpendiculars through one of its points.', icon: (b) => FIG.icon(b, 'space') },
    { row: 'Construct either one with an arc around P and two equal arcs.', icon: (b) => FIG.icon(b, 'arcs') },
  ];
  beat('takeaway', {
    learn: 'What to keep: through any point, on a line or off it, there is exactly one perpendicular to the line in a plane, and compass arcs can draw it.',
    teach: 'One perpendicular through any point.',
    ask: 'What are the two theorems of this lesson, and how is each perpendicular constructed?',
    answer: 'In a plane, through a point on a line, and through a point off a line, there is exactly one perpendicular. Construct it with an arc around P, then two equal arcs from where it crosses the line, and join P to their crossing.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: lines through P that never meet
  beat('teaser', {
    learn: 'Next: through a point off a line, how many lines never meet it at all? Mathematicians argued about this for over 2,000 years.',
    teach: 'Next: The Parallel Postulate.',
    ask: 'Through a point not on a line, how many lines never meet the line?',
    answer: 'The next lesson takes this up: the Parallel Postulate.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = offBox(ctx), P = [0, 2.6];
    frameNow(ctx, box);
    const ell = CH6.line(ctx.scene, [-1, 0], [1, 0], { box: [box[0] + 0.05, -1, box[2] - 0.05, 1], name: '\\ell', nameSide: 1 });
    const Pd = dot(P, { z: 14 }), Pl = name(ctx, 'P', P, -14, -16);
    await ctx.play(AnimGroup([ell.show({ runTime: 0.8 }), FadeIn(Pd, { runTime: 0.4 }), Write(Pl, { runTime: 0.5 })]));
    const st = { h: 60 };
    const L = CH6.line(ctx.scene, P, () => polar(P, 1, st.h), { box: [box[0] + 0.05, box[1] + 0.05, box[2] - 0.05, box[3] - 0.05], color: K.muted, z: 6 });
    const meet = new Dot([0, 0], { r: 4.5, style: { fill: K.muted, stroke: 'none' }, z: 13 });
    meet.addUpdater((m) => {
      const c = CH6.meet(P, polar(P, 1, st.h), [0, 0], [1, 0]);
      const inside = c && c[0] > box[0] + 0.3 && c[0] < box[2] - 0.3;
      m.p = inside ? c : [0, 0]; m.style.opacity = inside ? 1 : 0;
    });
    await ctx.play(L.show({ runTime: 0.7 }));
    ctx.scene.add(meet);
    await ctx.play(new Anim({ runTime: 3.2, rateFunc: E.rate.linear }, { update: (a) => { st.h = 60 + 118 * a; }, finish: () => { st.h = 178; } }));
    const q = Text('?', { at: ctx.narrow ? [1.6, 1.45] : [box[2] - 0.8, 1.3], size: ctx.narrow ? 28 : 34, color: K.muted, z: 9 });
    await ctx.play(Write(q, { runTime: 0.5 }));
  });

  // the words take the figure's colors: the gold angle at A and its copy, the pink linear pair at D
  const angTint = (names, color) => names.flatMap((n) => [[`∠${n}`, color, 'text'], [`∡${n}`, color, 'text'], [`\\angle ${n}`, color, 'tex'], [`\\measuredangle ${n}`, color, 'tex']]);
  root.LESSON = { title: 'Perpendicular Lines', beats, tint: [...angTint(['PAB', 'CAB'], K.gold), ...angTint(['ADP', 'ADQ'], K.pink)] };
})(window);
