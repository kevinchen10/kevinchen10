// "Limits": the opening quote, then the beats, written for someone meeting the topic for the first time: every figure is on
// screen before it is named or asked about, one idea per beat, and a reason after each reveal. Every beat carries its own
// guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real
// beat (mirrors) resets it, and every new picture starts from a cleared stage, so replaying the beats up to any step
// rebuilds the same picture. S.hookGuess keeps the held guess (hook-q), judged in resolve.
// Colors (figures.js): rectangles, terms, dots, names, N and π white; the gap between a term and its limit teal; a polygon's
// perimeter ρ pink; circles, notes, targets and counters gray. The learner's guess is yellow and the truth blue; green and
// red only mean right and wrong. Captions take the colors of what they name (tint), never more than three tinted symbols.
(function (root) {
  const { Label, Text, PathMob, Dot, Arc, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait } = E;
  const FIG = root.FIG, K = FIG.K;
  const { ROW, LINE, TERM, TARGETS, CIRCLE, NSTOPS } = FIG;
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
    const g = S.hookGuess;
    reset();
    S.hookGuess = g;
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = [...new Set(flat(ms))]; return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, i) => ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) });
  const frame = (ctx, region, i, runTime = 0.8) => ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime });
  const merge = (...ins) => { const o = {}; for (const i of ins) for (const k in (i || {})) o[k] = (o[k] || 0) + i[k]; return o; };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const since = (ctx, before) => ctx.scene.mobs.filter((m) => !before.has(m));
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const lw = (ctx) => (ctx.narrow ? 1.6 : 2);
  const seg = (p, q, o = {}) => new PathMob([p, q], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
  const poly = (pts, o = {}) => new PathMob(pts, Object.assign({ closed: true, stroke: K.white, width: 2, z: 6, join: 'miter' }, o));
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || (ctx.narrow ? 15 : 18), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const tc = (color, tex) => `\\textcolor{${color}}{${tex}}`;
  const LIM = '\\displaystyle\\lim_{n\\to\\infty}';
  const HALF_EQ = '\\dfrac{180^\\circ}{n}';
  // after an explore, Continue moves on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---------------------------------------------------------------- caption colors (on top of LESSON.tint)
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const off = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...off, ...list]);
  }

  // ---------------------------------------------------------------- the equation stack (always on top here)
  const eqsAt = (ctx, o = {}) => CH8.eqs(ctx.scene, { place: 'top', width: ctx.narrow ? Math.min(320, (ctx.size.w - 112) / ctx.uiScale) : (o.width || 560), size: ctx.narrow ? 16 : 19 });

  // ---------------------------------------------------------------- a camera move that keeps one point steady on screen
  // (a deep zoom with the stage's own frame() slides its target off the screen half way; this one keeps `anchor` in view)
  function zoomAbout(ctx, region, anchor, ins, runTime = 1.6) {
    const sc = ctx.scene, opts = { insets: ins || {}, pad: pad(ctx) };
    const target = () => sc.cam.fit(region, sc.size, sc.fitOpts(opts));
    if (sc.instant) { sc.frameNow(region, opts); return Wait(0); }
    let from = null, to = null;
    return new E.Anim({ runTime }, {
      begin: () => {
        const c = sc.cam;
        from = { s: c.s, ox: c.ox, oy: c.oy, p: c.toScreen(anchor) };
        to = target();
        to.p = [to.ox + (anchor[0] - to.cx) * to.s, to.oy - (anchor[1] - to.cy) * to.s];
        c.spec = { region, opts };
      },
      update: (a) => {
        const c = sc.cam;
        c.s = Math.exp(E.lerp(Math.log(from.s), Math.log(to.s), a));
        c.ox = E.lerp(from.ox, to.ox, a); c.oy = E.lerp(from.oy, to.oy, a);
        const px = E.lerp(from.p[0], to.p[0], a), py = E.lerp(from.p[1], to.p[1], a);
        c.cx = anchor[0] - (px - c.ox) / c.s;
        c.cy = anchor[1] + (py - c.oy) / c.s;
      },
      finish: () => { Object.assign(sc.cam, target()); sc.cam.spec = { region, opts }; },
    });
  }

  // ---------------------------------------------------------------- the row of rectangles
  const RL = (ctx) => (ctx.narrow ? ROW.narrow : ROW.wide);
  const rowMobs = (ctx) => RL(ctx).rects.map((r) => poly(r.pts, { width: r.k <= 5 ? lw(ctx) : 1.4, z: 6 - Math.min(5, r.k) / 10 }));
  const HEIGHT_TEX = ['1', '\\dfrac12', '\\dfrac14', '\\dfrac18', '\\dfrac1{16}'];
  const TERM_TEX = ['1', '\\tfrac12', '\\tfrac14', '\\tfrac18', '\\tfrac1{16}'];
  // each label hangs a fixed number of px under the base (row 0) or lower (row 1), so it never touches its rectangle
  const LAB_DROP = (ctx, row) => ((ctx.narrow ? 21 : 25) + row * (ctx.narrow ? 36 : 42)) * ctx.uiScale;
  const LAB_HALF = (ctx) => (ctx.narrow ? 16 : 19) * ctx.uiScale;
  function heightLabels(ctx) {
    const L = RL(ctx);
    const out = { labs: [], leaders: [] };
    L.labels.forEach((l, i) => {
      const dy = LAB_DROP(ctx, l.row);
      out.labs.push(label(ctx, HEIGHT_TEX[i], [l.x, L.base], K.white, { size: ctx.narrow ? 14 : 17, dy }));
      if (Math.abs(l.x - l.cx) > 1e-6) {
        // a gray leader from the foot of the rectangle to the top of its moved label
        const m = new PathMob([[0, 0], [0, 0]], { space: 'hud', stroke: K.muted, width: 1.2, z: 5 });
        m.addUpdater(() => {
          const a = ctx.scene.cam.toScreen([l.cx, L.base]), b = ctx.scene.cam.toScreen([l.x, L.base]);
          m.pts = [[a[0], a[1] + 4 * ctx.uiScale], [b[0], b[1] + dy - LAB_HALF(ctx)]];
        });
        out.leaders.push(m);
      }
    });
    out.mobs = [...out.labs, ...out.leaders];
    out.show = () => AnimGroup([LaggedStart(out.labs.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }), ...out.leaders.map((m) => Create(m, { runTime: 0.6 }))]);
    return out;
  }
  // a curved arrow from p to q bending through c, with its head in screen px, and a small "÷ 2" at its top
  function halfArrow(ctx, p, c, q) {
    const bz = (t) => [(1 - t) ** 2 * p[0] + 2 * (1 - t) * t * c[0] + t * t * q[0], (1 - t) ** 2 * p[1] + 2 * (1 - t) * t * c[1] + t * t * q[1]];
    const pts = Array.from({ length: 25 }, (_, i) => bz(i / 24));
    const path = new PathMob(pts, { stroke: K.muted, width: 1.5, z: 8 });
    const head = new PathMob([[0, 0], [0, 0], [0, 0]], { space: 'hud', stroke: K.muted, width: 1.5, z: 8 });
    head.addUpdater(() => {
      const a = ctx.scene.cam.toScreen(pts[21]), b = ctx.scene.cam.toScreen(q);
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, s = 7 * ctx.uiScale;
      head.pts = [[b[0] - s * ux - 0.6 * s * uy, b[1] - s * uy + 0.6 * s * ux], b, [b[0] - s * ux + 0.6 * s * uy, b[1] - s * uy - 0.6 * s * ux]];
    });
    const lab = label(ctx, '\\div 2', bz(0.5), K.muted, { size: ctx.narrow ? 12 : 14, dy: -12 * ctx.uiScale });
    return { mobs: [path, head, lab], show: () => Succession([Create(path, { runTime: 0.5 }), AnimGroup([Create(head, { runTime: 0.2 }), Write(lab, { runTime: 0.3 })])]) };
  }

  // ---------------------------------------------------------------- a number line that can zoom
  // values lo..hi lie from x = 0 to x = 10 on y = 0. Ticks, dots, names, gaps and the limit's dashed mark follow the
  // numbering every frame, so zoomTo() rescales the line itself: the old ticks fade as the new ones arrive. Sizes are px.
  function numLine(ctx, o) {
    const sc = ctx.scene, { x0, x1, y } = LINE, k = ctx.uiScale;
    const M = { lo: o.lo, hi: o.hi };
    const X = (v) => x0 + (v - M.lo) / (M.hi - M.lo) * (x1 - x0);
    const inRange = (x) => x >= x0 - 1e-6 && x <= x1 + 1e-6;
    const clampX = (x) => Math.max(x0 - 0.35, Math.min(x1 + 0.35, x));
    const scr = (p) => sc.cam.toScreen(p);
    const fn = (v) => (typeof v === 'function' ? v : () => v);
    const axis = seg([x0 - 0.35, y], [x1 + 0.35, y], { width: 2, z: 5 });
    const extra = [];
    const tickSize = ctx.narrow ? 12 : 14;
    function makeSet(spec) {
      const set = { alpha: 0, mobs: [] };
      for (const t of spec) {
        const m = new PathMob([[0, 0], [0, 0]], { space: 'hud', stroke: K.white, width: 1.5, z: 6 });
        m.addUpdater(() => { const p = scr([X(t.v), y]), h = (t.lab != null ? 7 : 4) * k; m.pts = [[p[0], p[1] - h], [p[0], p[1] + h]]; m.style.strokeOpacity = inRange(X(t.v)) ? set.alpha : 0; });
        set.mobs.push(m);
        if (t.lab != null) {
          const lab = new Label(t.lab, { at: () => [X(t.v), y], dy: 19 * k, size: tickSize, color: K.muted, z: 6 });
          lab.addUpdater(() => { lab.color = `rgba(136,136,136,${(inRange(X(t.v)) ? set.alpha : 0).toFixed(3)})`; });
          set.mobs.push(lab);
        }
      }
      return set;
    }
    let cur = makeSet(o.ticks);
    const NLn = { M, X, axis };
    Object.defineProperty(NLn, 'mobs', { get: () => [axis, ...cur.mobs, ...extra].filter(live) });
    NLn.show = (rt = 0.8) => AnimGroup([Create(axis, { runTime: rt }), new E.Anim({ runTime: rt }, {
      begin: () => sc.add(...cur.mobs), update: (a) => { cur.alpha = a; }, finish: () => { cur.alpha = 1; } })]);
    // rescale to lo2..hi2: the value `anchor` glides from its old place to its new one while the scale changes evenly
    NLn.zoomTo = (lo2, hi2, spec, zo = {}) => {
      let from, old, nw;
      const A = zo.anchor ?? 0;
      return new E.Anim({ runTime: zo.runTime ?? 1.6 }, {
        begin: () => { from = { lo: M.lo, hi: M.hi }; old = cur; nw = makeSet(spec); cur = nw; sc.add(...nw.mobs); },
        update: (a) => {
          const s0 = from.hi - from.lo, s1 = hi2 - lo2;
          const span = Math.exp(E.lerp(Math.log(s0), Math.log(s1), a));
          const f = E.lerp((A - from.lo) / s0, (A - lo2) / s1, a);
          M.lo = A - f * span; M.hi = M.lo + span;
          old.alpha = 1 - a; nw.alpha = a;
        },
        finish: () => { M.lo = lo2; M.hi = hi2; old.alpha = 0; nw.alpha = 1; sc.remove(...old.mobs.filter(live)); },
      });
    };
    NLn.set = (lo2, hi2, spec) => { M.lo = lo2; M.hi = hi2; sc.remove(...cur.mobs.filter(live)); cur = makeSet(spec); cur.alpha = 1; sc.add(...cur.mobs); };
    // a dot at value v (a number or a function), hidden while it is off the line
    NLn.dot = (v, d = {}) => {
      const val = fn(v);
      const m = new Dot([X(val()), y], { r: d.r || 5, style: { fill: d.color || K.white, stroke: 'none' }, z: 20 });
      m.addUpdater(() => { const x = X(val()); m.p = [x, y]; m.style.fillOpacity = inRange(x) ? 1 : 0; });
      extra.push(m);
      return m;
    };
    // a name over the dot, in row 0 (nearest the line) or higher rows
    NLn.name = (v, tex, row = 0) => {
      const val = fn(v);
      const m = new Label(tex, { at: () => [X(val()), y], dy: -(20 + 19 * row) * k, size: ctx.narrow ? 14 : 16, color: K.white, z: 21 });
      m.addUpdater(() => { m.color = inRange(X(val())) ? K.white : 'rgba(255,255,255,0)'; });
      extra.push(m);
      return m;
    };
    // the limit: a white dashed mark across the line, with an optional name over it
    NLn.limit = (L, tex) => {
      const m = new PathMob([[0, 0], [0, 0]], { space: 'hud', stroke: K.white, width: 2, dash: '4 3', z: 7 });
      m.addUpdater(() => { const p = scr([X(L), y]); m.pts = [[p[0], p[1] - 17 * k], [p[0], p[1] + 9 * k]]; m.style.strokeOpacity = inRange(X(L)) ? 1 : 0; });
      extra.push(m);
      const out = [m];
      if (tex) { const lab = new Label(tex, { at: () => [X(L), y], dy: -30 * k, size: ctx.narrow ? 14 : 16, color: K.white, z: 21 }); extra.push(lab); out.push(lab); }
      return out;
    };
    // the gap from the limit L to a term: teal, on the line (row 0) or in a row under the numbers, with its size beside it
    NLn.gap = (v, L, g = {}) => {
      const val = fn(v), row = g.row || 0, dy = row ? (20 + 16 * row) * k : 0;
      const m = new PathMob([[0, 0], [0, 0]], { space: 'hud', stroke: K.teal, width: row ? 4 : 5, z: row ? 9 : 8, cap: 'butt' });
      m.addUpdater(() => {
        const pa = scr([clampX(X(L)), y]), pb = scr([clampX(X(val())), y]);
        m.pts = [[pa[0], pa[1] + dy], [pb[0], pb[1] + dy]];
      });
      extra.push(m);
      const out = [m];
      if (g.label) {
        const right = g.side === 'right'; // the size after the bar's right end instead of before its left end
        const lab = new Label(g.label, { at: () => [clampX((right ? Math.max : Math.min)(X(L), X(val()))), y], dx: (right ? 7 : -7) * k, dy,
          align: right ? 'left' : 'right', size: ctx.narrow ? 12 : 14, color: K.teal, z: 21 });
        extra.push(lab); out.push(lab);
      }
      return out;
    };
    // the term's rectangle over its dot: 1.6 units tall for a term of 1 while the line shows 0 to 1, larger when zoomed in
    NLn.rect = (v) => {
      const val = fn(v);
      const m = new PathMob([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: K.white, width: lw(ctx), z: 10, join: 'miter' });
      m.addUpdater(() => {
        const t = val(), h = TERM.tall * t / (M.hi - M.lo), w = h * TERM.ratio, x = X(t), b = y + TERM.lift;
        m.pts = [[x - w / 2, b], [x + w / 2, b], [x + w / 2, b + h], [x - w / 2, b + h]];
        m.style.strokeOpacity = inRange(x) && h > 0.02 ? 1 : 0;
      });
      extra.push(m);
      return m;
    };
    // a gray band over the line from 0 to a target (a function)
    NLn.zone = (v) => {
      const val = fn(v);
      const m = new PathMob([[0, 0], [0, 0], [0, 0], [0, 0]], { space: 'hud', closed: true, stroke: 'none', width: 0, z: 4, style: { fill: K.muted, fillOpacity: 0.35 } });
      m.addUpdater(() => {
        const pa = scr([clampX(X(0)), y]), pb = scr([clampX(X(val())), y]);
        m.pts = [[pa[0], pa[1] - 3 * k], [pb[0], pb[1] - 3 * k], [pb[0], pb[1] - 13 * k], [pa[0], pa[1] - 13 * k]];
      });
      extra.push(m);
      return m;
    };
    return NLn;
  }
  // tick lists: every value gets a tick; the labeled ones get a number under it
  const ticks = (vals, labeled) => vals.map((v) => ({ v, lab: labeled(v) }));
  const tenths = (ctx) => ticks([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], (v) => ([0, 0.5, 1].includes(v) || !ctx.narrow ? FIG.dec(v, 1) : null));

  // a value that glides to a new number; a newer move wins over an older one still running
  const glide = (T, key, v, rt = 0.5) => {
    const g = (T.gen = (T.gen || 0) + 1);
    let from;
    return new E.Anim({ runTime: rt }, { begin: () => { from = T[key]; }, update: (a) => { if (T.gen === g) T[key] = E.lerp(from, v, a); }, finish: () => { if (T.gen === g) T[key] = v; } });
  };

  // ================================================================== the mirrors (hook)
  beat('mirrors', {
    learn: 'Two facing mirrors bounce a boy’s image back and forth, again and again. Each rectangle is one image.',
    teach: 'Two mirrors: images in images.',
    ask: 'What does a photograph taken between two facing mirrors show?',
    answer: 'The boy’s image bounces back and forth between the mirrors, so the picture shows an image inside an image inside an image, each smaller than the last. The rectangles stand for those images.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    tints(ctx, []);
    ctx.say();
    const L = RL(ctx);
    frameNow(ctx, L.box);
    S.rects = rowMobs(ctx);
    await ctx.play(LaggedStart(S.rects.map((m, i) => Create(m, { runTime: i < 6 ? 0.7 : 0.3 })), { lagRatio: 0.32 }));
    S.note = words(ctx, ROW.note, L.noteAt, K.muted, { size: ctx.narrow ? 12 : 14, width: ctx.narrow ? 250 : null });
    await ctx.play(Write(S.note, { runTime: 0.8 }));
  });

  beat('halves', {
    learn: 'Each image is half as tall as the one before. If the first is 1 unit tall, the heights are 1, ½, ¼, ⅛, 1/16, and so on.',
    teach: 'Each height is half the one before.',
    ask: 'How do the heights of the images compare?',
    answer: 'Each is half the one before: 1, ½, ¼, ⅛, 1/16, and so on, when the first is 1 unit tall.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.note], 0.4));
    S.note = null;
    S.hl = heightLabels(ctx);
    await ctx.play(S.hl.show());
    const R = RL(ctx).rects, s = RL(ctx).s;
    S.arrows = [0, 1, 2].map((i) => {
      const a = R[i], b = R[i + 1];
      const p = [a.x0 + 0.78 * a.w, RL(ctx).base + a.h + 0.1 * s], q = [b.cx, RL(ctx).base + b.h + 0.12 * s];
      return halfArrow(ctx, p, [q[0], p[1] + 0.25 * s * (3 - i) / 3], q);
    });
    await ctx.play(LaggedStart(S.arrows.map((a) => a.show()), { lagRatio: 0.6 }));
  });

  // ================================================================== the held guess
  const HOOK_OPTS = [
    { id: 'zero', text: 'Shrink until one has height 0' },
    { id: 'approach', text: 'Get ever closer to 0, never reaching it' },
    { id: 'stop', text: 'Stop shrinking at some small height' },
  ];
  // in a row on a wide stage, so the row of rectangles keeps its room
  const hookOptions = (ctx) => options(ctx, HOOK_OPTS, { layout: ctx.narrow ? 'column' : 'row' });
  beat('hook-q', {
    learn: 'Suppose the images went on forever. What would their heights do? Tap a box below. We come back to your answer at the end.',
    teach: 'Tap a box for what the heights do.',
    ask: 'If the images went on forever, what would their heights do?',
    answer: 'Any answer for now; the lesson comes back to it at the end. (They get closer and closer to 0 without ever reaching it.)',
  }, async (ctx) => {
    ctx.say();
    const before = new Set(ctx.scene.mobs);
    const w = hookOptions(ctx);
    await ctx.play(frame(ctx, RL(ctx).box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(AnimGroup([w.show(), Indicate(S.rects.slice(3, 9), { scale: 1.15, runTime: 1 })]));
    S.hookGuess = await ctx.ask(w, { default: 'approach' });
    say(ctx, 'Your guess is saved. Now let’s look closely at the heights, far down the row.', 'Guess saved; we return to it later.');
    S.opts = since(ctx, before);
    // a pause while the caption is read: with nothing animating, a quick second tap on Continue would count as a double click and be dropped
    await ctx.wait(3);
  });

  beat('hard-to-draw', {
    learn: 'Soon they are too small to draw. Zooming in on the end of the row shows still more, each half as tall as the one before.',
    teach: 'Too small to draw, but always more.',
    ask: 'What happens far down the row?',
    answer: 'The rectangles become too small to draw or see, yet there are always more, each half as tall as the one before.',
  }, async (ctx) => {
    ctx.say();
    const L = RL(ctx);
    // the height labels step aside while the view zooms in (they would sit under the wrong rectangles there)
    await ctx.play(fadeAll([...S.opts, ...S.arrows.flatMap((a) => a.mobs), ...S.hl.mobs], 0.5));
    S.opts = S.arrows = null;
    S.dots = label(ctx, '\\cdots', L.end, K.muted, { size: ctx.narrow ? 16 : 20, dx: 20 * ctx.uiScale, dy: -6 * ctx.uiScale });
    await ctx.play(zoomAbout(ctx, FIG.zoomBox(L, 6), L.end, {}, 1.8));
    await ctx.play(FadeIn(S.dots, { runTime: 0.4 }));
    await ctx.wait(0.4);
    await ctx.play(zoomAbout(ctx, FIG.zoomBox(L, 10), L.end, {}, 1.6));
    await ctx.wait(0.4);
  });

  // ================================================================== the tenth and the hundredth
  const TENTH_SAY = {
    t512: 'Yes. The first is 1, and each later one halves it, so the tenth has been halved nine times: $\\tfrac{1}{2^9} = \\tfrac{1}{512}$, about 0.002.',
    t1024: 'That halves ten times, but the first rectangle is not halved at all. The tenth has been halved nine times: $\\tfrac{1}{2^9} = \\tfrac{1}{512}$.',
    t20: 'Halving again and again shrinks much faster than that. Nine halvings give $\\tfrac{1}{2^9} = \\tfrac{1}{512}$, about 0.002.',
  };
  beat('tenth-q', {
    learn: 'Back to the whole row. How tall is the tenth rectangle? Tap a box below.',
    teach: 'Tap the tenth rectangle’s height.',
    ask: 'How tall is the tenth rectangle?',
    answer: '1/512, about 0.002 unit: the first rectangle is 1 unit tall and each later one halves it, so the tenth has been halved nine times, 1/2⁹ = 1/512.',
  }, async (ctx) => {
    ctx.say();
    const L = RL(ctx);
    await ctx.play(AnimGroup([fadeAll([S.dots], 0.4), zoomAbout(ctx, L.box, L.end, {}, 1.4), FadeIn(S.hl.mobs, { runTime: 0.6 })]));
    S.dots = null;
    const r10 = L.rects[9], top = L.base + 0.62 * L.rects[0].h;
    S.tenth = [seg([r10.cx, L.base + 0.08 * L.s], [r10.cx, top - 0.25 * L.s], { stroke: K.muted, width: 1.2, z: 5 }),
      words(ctx, '10th: ?', [r10.cx, top], K.muted, { size: ctx.narrow ? 13 : 15 })];
    await ctx.play(AnimGroup([Create(S.tenth[0], { runTime: 0.5 }), Write(S.tenth[1], { runTime: 0.5 })]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 't1024', text: '\\dfrac{1}{1024}', tex: true }, { id: 't512', text: '\\dfrac{1}{512}', tex: true },
      { id: 't20', text: '\\dfrac{1}{20}', tex: true }], { layout: 'row' });
    await ctx.play(frame(ctx, L.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 't512' });
    say(ctx, TENTH_SAY[g] || TENTH_SAY.t512, 'The tenth: $\\tfrac{1}{2^9} = \\tfrac{1}{512}$.');
    await ctx.play(w.reveal('t512'));
    S.opts = since(ctx, before);
    const q = (S.eq = eqsAt(ctx));
    q.add('h10', '1 \\cdot \\underbrace{\\tfrac12 \\cdot \\tfrac12 \\cdots \\tfrac12}_{9\\text{ halvings}} = \\dfrac{1}{2^9} = \\dfrac{1}{512} \\approx 0.002');
    await ctx.play(frame(ctx, L.box, merge(q.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(q.show(['h10']));
  });

  beat('hundredth', {
    learn: 'The hundredth rectangle is about 0.000…0002 unit tall, with 29 zeros after the point: far too small to draw, or even to see.',
    teach: 'The hundredth: 29 zeros, then a 2.',
    ask: 'How tall is the hundredth rectangle?',
    answer: 'About 0.000000000000000000000000000002 unit (29 zeros after the point, then a 2): far too small to draw or see.',
  }, async (ctx) => {
    ctx.say();
    const L = RL(ctx);
    await ctx.play(fadeAll(S.opts, 0.4));
    S.opts = null;
    S.eq.add('h100', `0.\\underbrace{${'0'.repeat(29)}}_{29\\text{ zeros}}2`);
    await ctx.play(frame(ctx, L.box, S.eq.inset(), 0.6));
    await ctx.play(S.eq.show(['h100']));
  });

  // ================================================================== sequence, terms, nth term
  const termAt = (ctx, i) => { const T = RL(ctx).terms; return [T.x0 + T.dx * i, T.y]; };
  const termsBox = (ctx) => (ctx.narrow ? ROW.narrow.termsBox : RL(ctx).box);
  beat('sequence', {
    learn: 'Numbers listed in order, like these heights, form a *sequence*. Each number in it is a *term* of the sequence.',
    teach: 'A sequence and its terms.',
    ask: 'What are a sequence and its terms?',
    answer: 'A sequence is a list of numbers in order, like the heights 1, ½, ¼, ⅛, 1/16, …; each number in it is a term of the sequence.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.eq.mobs, ...S.tenth], 0.5), frame(ctx, termsBox(ctx), {}, 0.8)]));
    S.eq = S.tenth = null;
    const T = RL(ctx).terms, hb = T.box / 2;
    // copies of the height labels lift off into a row of boxes
    // (in the small boxes the fractions are set compactly; each copy fades in as it lifts off its label)
    S.terms = TERM_TEX.map((tex, i) => label(ctx, tex, S.hl.labs[i].at.slice(), K.white, { size: ctx.narrow ? 15 : 18, dy: S.hl.labs[i].dy }));
    S.terms.forEach((m) => { m.style.opacity = 0; });
    ctx.scene.add(...S.terms);
    await ctx.play(LaggedStart(S.terms.map((m, i) => {
      const a = m.at.slice(), b = termAt(ctx, i), d = m.dy;
      return new E.Anim({ runTime: 0.8 }, {
        update: (t) => { m.at = [E.lerp(a[0], b[0], t), E.lerp(a[1], b[1], t)]; m.dy = E.lerp(d, 0, t); m.style.opacity = Math.min(1, 3 * t); },
        finish: () => { m.at = b; m.dy = 0; m.style.opacity = 1; } });
    }), { lagRatio: 0.2 }));
    S.boxes = S.terms.map((m, i) => { const [x, y] = termAt(ctx, i); return poly([[x - hb, y - hb], [x + hb, y - hb], [x + hb, y + hb], [x - hb, y + hb]], { stroke: K.muted, width: 1.3, z: 5 }); });
    S.more = label(ctx, '\\cdots', termAt(ctx, 5), K.white, { size: ctx.narrow ? 15 : 18 });
    S.more.at[0] -= T.dx * 0.15;
    await ctx.play(AnimGroup([LaggedStart(S.boxes.map((b) => Create(b, { runTime: 0.4 })), { lagRatio: 0.2 }), Write(S.more, { runTime: 0.5 })]));
  });

  beat('subscripts', {
    learn: 'We name the terms $a_1, a_2, a_3$, and so on, said “a sub 1, a sub 2, a sub 3”. The small number tells each term’s place in line.',
    teach: 'Terms $a_1, a_2, a_3, \\ldots$',
    ask: 'How are the terms of a sequence named?',
    answer: 'a₁, a₂, a₃, … (“a sub 1, a sub 2, …”): the small number, the subscript, is the term’s place in the list. Here a₁ = 1, a₂ = ½, a₃ = ¼, a₄ = ⅛, a₅ = 1/16.',
  }, async (ctx) => {
    ctx.say();
    const T = RL(ctx).terms;
    S.subs = S.terms.map((m, i) => { const [x, y] = termAt(ctx, i); return label(ctx, `a_{${i + 1}}`, [x, y + T.box / 2 + 0.28 * (ctx.narrow ? 1.2 : 1)], K.white, { size: ctx.narrow ? 15 : 17 }); });
    await ctx.play(LaggedStart(S.subs.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.35 }));
  });

  beat('powers', {
    learn: 'With powers of 2: $a_1 = 1$ is halved 0 times, $a_2 = \\tfrac{1}{2^1}$ once, $a_3 = \\tfrac{1}{2^2}$ twice. The power counts the halvings: one less than the place.',
    teach: 'The power is one less than the place.',
    ask: 'How can each term be written with a power of 2?',
    answer: 'a₁ = 1 is halved 0 times (1/2⁰, since 2⁰ = 1), a₂ = 1/2¹, a₃ = 1/2², a₄ = 1/2³, a₅ = 1/2⁴: the power counts the halvings, which is one less than the term’s place in line.',
  }, async (ctx) => {
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    // the first four terms fly up from their boxes, then each fraction is rewritten with a power of 2
    q.add('pw', 'a_1 = 1,\\quad a_2 = \\dfrac12,\\quad a_3 = \\dfrac14,\\quad a_4 = \\dfrac18');
    await ctx.play(frame(ctx, termsBox(ctx), q.inset(), 0.6));
    await ctx.play(E.TransformMatchingTex(new Label('', {}), q.line('pw'), { extra: S.terms.slice(0, 4), runTime: 1.3 }));
    await ctx.wait(0.4);
    await ctx.play(q.morph('pw', 'a_1 = 1,\\quad a_2 = \\dfrac{1}{2^1},\\quad a_3 = \\dfrac{1}{2^2},\\quad a_4 = \\dfrac{1}{2^3}', { key: [['4', '2^2'], ['8', '2^3']], runTime: 1.2 }));
    await ctx.play(Indicate([S.subs[1], S.subs[2], S.subs[3]], { scale: 1.2, runTime: 0.9 }));
    // the first term fits too: 0 halvings
    q.add('zero', 'a_1 = \\dfrac{1}{2^0},\\ \\text{since } 2^0 = 1 \\text{ (no halvings)}', { color: K.muted });
    await ctx.play(frame(ctx, termsBox(ctx), q.inset(), 0.4));
    await ctx.play(q.show(['zero']));
  });

  beat('nth', {
    learn: 'So the tenth term is $a_{10} = \\tfrac{1}{2^9}$. For any place n, the *nth term* is $a_n = \\tfrac{1}{2^{n-1}}$, said “a sub n”.',
    teach: 'The nth term: $a_n = \\tfrac{1}{2^{n-1}}$.',
    ask: 'What is the nth term of the sequence of heights?',
    answer: 'aₙ = 1/2ⁿ⁻¹: the term in place n has been halved n − 1 times. The tenth is a₁₀ = 1/2⁹ = 1/512.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    q.add('nth', 'a_{10} = \\dfrac{1}{2^{9}}');
    await ctx.play(frame(ctx, termsBox(ctx), q.inset(), 0.4));
    await ctx.play(q.show(['nth']));
    await ctx.wait(0.4);
    await ctx.play(q.morph('nth', 'a_{n} = \\dfrac{1}{2^{n-1}}', { key: [['10', 'n'], ['9', 'n-1']], runTime: 1.3 }));
  });

  // ================================================================== closing in on 0 (live)
  const heightRow = (T) => [
    { id: 'n', text: () => `$n = ${T.n}$` },
    { id: 'a', text: () => `$a_{${T.n}} = ${FIG.dec(FIG.height(T.n))}$` },
    { id: 'gap', text: () => `gap $= ${FIG.dec(FIG.height(T.n))}$`, color: K.teal },
  ];
  const readIns = (ctx, rd) => rd.inset();
  // the term line: 0 to 1, the dot of the term, its rectangle, its teal gap to 0, and the dashed mark at 0
  function termLine(ctx, n) {
    const T = (S.T = { n, v: FIG.height(n) });
    const nl = (S.nl = numLine(ctx, { lo: 0, hi: 1, ticks: tenths(ctx) }));
    S.gap = nl.gap(() => T.v, 0);
    S.dot = nl.dot(() => T.v);
    S.rect = nl.rect(() => T.v);
    S.lim = nl.limit(0);
    return { T, nl };
  }
  const APPROACH_DONE = 'The gap closes fast: the 20th term is about 0.0000019. The terms come closer and closer to 0.';
  beat('approach', {
    learn: 'Here is the sequence on a number line. Slide the white dot on the n scale below; a term’s distance from 0 is its gap.',
    teach: 'Slide the white dot on the n scale below.',
    ask: 'What happens to the terms 1/2ⁿ⁻¹ as n grows?',
    answer: 'They come closer and closer to 0, and fast: the 20th term is about 0.0000019. The gap between a term and 0 shrinks toward nothing.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const st = ctx.store;
    const { T, nl } = termLine(ctx, 1);
    const sl = (S.slider = CH14.slider(ctx.scene, { id: 'n', values: TERM.stops, start: 1, label: 'Slide to choose the term number n' }));
    const rd = (S.read = CH7.readout(ctx.scene, heightRow(T), { place: ctx.narrow ? 'top' : 'top-right' }));
    S.count = words(ctx, 'goal: reach the 20th term', [5, 2.05], K.muted, { size: ctx.narrow ? 13 : 15 });
    frameNow(ctx, LINE.box, merge(sl.inset(), readIns(ctx, rd)));
    await ctx.play(nl.show());
    ctx.scene.add(S.gap, S.dot, S.rect, ...S.lim);
    await ctx.play(AnimGroup([FadeIn([S.gap, S.dot, ...S.lim], { runTime: 0.5 }), Create(S.rect, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([sl.show(), rd.show(), Write(S.count, { runTime: 0.5 })]));
    if (ctx.rebuilding) {
      const v = st.n || 20;
      T.n = v; T.v = FIG.height(v);
      sl.setDraft(v); sl.lock();
      S.count.setContent('20th term reached');
      say(ctx, APPROACH_DONE, 'The terms close in on 0.');
      return;
    }
    let reached = false;
    sl.on(({ value }) => {
      st.n = value;
      T.n = value;
      ctx.scene.play(glide(T, 'v', FIG.height(value), 0.5));
      if (value >= 20 && !reached) { reached = true; S.count.setContent('20th term reached'); say(ctx, APPROACH_DONE, 'The terms close in on 0.'); }
      ctx.poke();
    });
    await ctx.explore({ done: () => reached });
    sl.lock();
    await leave(ctx);
  });

  const MICRO = (ctx) => ticks([0, 0.000001, 0.000002, 0.000003, 0.000004], (v) => (ctx.narrow && (v === 0.000001 || v === 0.000003) ? null : FIG.dec(v, 6)));
  beat('never-zero', {
    learn: 'Yet no term is ever 0. Half of a positive number is still positive, so every term stays a little above 0, however far along.',
    teach: 'No term reaches 0.',
    ask: 'Does any term of 1, ½, ¼, … equal 0?',
    answer: 'No. Each term is half the one before, and half of a positive number is still positive, so every term is above 0. Zooming in on the 20th term shows its gap again.',
  }, async (ctx) => {
    ctx.say();
    const T = S.T;
    await ctx.play(fadeAll([...S.slider.mobs, S.count], 0.5));
    S.slider = S.count = null;
    T.n = 20;
    await ctx.play(AnimGroup([glide(T, 'v', FIG.height(20), 0.5), frame(ctx, LINE.boxTall, readIns(ctx, S.read), 0.6)]));
    await ctx.wait(0.3);
    await ctx.play(S.nl.zoomTo(0, 0.000004, MICRO(ctx), { anchor: 0, runTime: 2.2 }));
    S.half = words(ctx, 'half of a positive number is positive', [5, 2.45], K.muted, { size: ctx.narrow ? 13 : 15 });
    await ctx.play(Write(S.half, { runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- as small as we wish
  const TICKS_FOR = (ctx, t) => (t === 0
    ? ticks([0, 0.0005, 0.001, 0.0015, 0.002], (v) => ([0, 0.001, 0.002].includes(v) ? FIG.dec(v, 4) : null))
    : ticks([0, 0.0000005, 0.000001, 0.0000015, 0.000002], (v) => ([0, 0.000001, 0.000002].includes(v) ? FIG.dec(v, 7) : null)));
  const AS_DONE = 'Whatever target you name, a term far enough along beats it, and so do all the terms after it.';
  beat('as-small', {
    learn: 'Can the gap get as small as we like? Step n with the arrow buttons until a term’s gap is under 0.001, the gray band.',
    teach: 'Tap the arrows to beat each gray target.',
    ask: 'Can the gap between a term and 0 be made smaller than 0.001? Smaller than 0.000001?',
    answer: 'Yes: from the 11th term on, the gap is under 0.001 (a₁₁ ≈ 0.00098), and from the 21st on it is under 0.000001 (a₂₁ ≈ 0.00000095). Any target can be beaten by going far enough along.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store, T = S.T, nl = S.nl;
    st.met = st.met || 0;
    await ctx.play(fadeAll([S.half], 0.4));
    S.half = null;
    S.zoneV = { v: TARGETS[0].gap };
    const zone = (S.zone = nl.zone(() => S.zoneV.v));
    T.n = 1;
    const sl = (S.slider = CH14.slider(ctx.scene, { id: 'n', values: Array.from({ length: 30 }, (_, i) => i + 1), start: 1, arrows: true, label: 'Slide or step to choose the term number n' }));
    const rows = [...heightRow(T),
      { id: 'target', text: () => `target: gap $< ${TARGETS[Math.min(st.met, 1)].tex}$`, color: K.muted },
      { id: 'count', text: () => `targets met: ${st.met} of 2`, color: K.muted }];
    const rdOld = S.read;
    const rd = (S.read = CH7.readout(ctx.scene, rows, { place: ctx.narrow ? 'top' : 'top-right' }));
    await ctx.play(AnimGroup([fadeAll(rdOld.mobs, 0.3), glide(T, 'v', 1, 0.8), nl.zoomTo(0, TARGETS[0].hi, TICKS_FOR(ctx, 0), { anchor: 0, runTime: 1.6 }),
      frame(ctx, LINE.box, merge(sl.inset(), rd.inset()), 0.8)]));
    ctx.scene.add(zone);
    await ctx.play(AnimGroup([FadeIn(zone, { runTime: 0.5 }), sl.show(), rd.show()]));
    const second = (instantly) => {
      const a = AnimGroup([nl.zoomTo(0, TARGETS[1].hi, TICKS_FOR(ctx, 1), { anchor: 0, runTime: instantly ? 0 : 1.4 }), glide(S.zoneV, 'v', TARGETS[1].gap, instantly ? 0 : 1.4)]);
      return a;
    };
    if (ctx.rebuilding) {
      st.met = 2;
      await ctx.play(second(true));
      const v = st.n || 21;
      T.n = v; T.v = FIG.height(v);
      sl.setDraft(v); sl.lock();
      say(ctx, AS_DONE, 'Any target can be beaten.');
      return;
    }
    const check = () => {
      if (st.met >= 2 || !(FIG.height(T.n) < TARGETS[st.met].gap)) return;
      st.met += 1;
      ctx.scene.play(rd.flash('target'));
      if (st.met === 1) {
        ctx.scene.play(second(false));
        setTimeout(() => { if (ctx.scene && st.met === 1) { check(); ctx.poke(); } }, 1600);
      } else say(ctx, AS_DONE, 'Any target can be beaten.');
    };
    sl.on(({ value }) => {
      st.n = value;
      T.n = value;
      ctx.scene.play(glide(T, 'v', FIG.height(value), 0.5));
      check();
      ctx.poke();
    });
    await ctx.explore({ done: () => st.met >= 2 });
    sl.lock();
    await leave(ctx);
  });

  // ================================================================== the meaning of “limit”
  beat('limit-def', {
    learn: 'So 0 is the *limit* of the heights. A number L is the limit when going far enough along makes the gap from L as small as we wish.',
    teach: 'Limit: the gap beats any target.',
    ask: 'What does it mean for L to be the limit of a sequence?',
    answer: 'By going far enough along the sequence, the gap between L and the terms becomes smaller than any target we name. The heights 1, ½, ¼, … have limit 0.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([...S.slider.mobs, ...S.read.mobs], 0.5));
    S.slider = S.read = null;
    const card = (S.card = CH8.card(ctx.scene, {
      title: 'Limit',
      text: 'A number $L$ is the *limit* of $a_1, a_2, a_3, \\ldots$ when, by going far enough along, the gap between $L$ and the terms becomes as small as we wish.',
      place: ctx.narrow ? 'bottom' : 'right', width: ctx.narrow ? undefined : 320,
    }));
    await ctx.play(frame(ctx, LINE.box, card.inset(), 0.8));
    await ctx.play(card.show());
    await ctx.play(Indicate(S.lim, { scale: 1.3, runTime: 0.9 }));
  });

  // ================================================================== sequences with and without limits
  const seqBox = (ctx, wide) => (wide ? [-0.9, -1.25, 13.4, 2.2] : LINE.box);
  // a new sequence line with its stack on top
  async function seqLine(ctx, lo, hi, spec, lines, o = {}) {
    const q = (S.eq = eqsAt(ctx));
    for (const [id, tex, color] of lines) q.add(id, tex, color ? { color } : {});
    const nl = (S.nl = numLine(ctx, { lo, hi, ticks: spec }));
    frameNow(ctx, o.box || LINE.box, q.inset());
    await ctx.play(q.show(lines.map((l) => l[0])));
    await ctx.play(nl.show());
    return { q, nl };
  }
  async function showDots(ctx, nl, list, o = {}) {
    const dots = list.map(([v, tex, row]) => ({ d: nl.dot(v), n: tex ? nl.name(v, tex, row || 0) : null }));
    const all = dots.flatMap((x) => [x.d, x.n]).filter(Boolean);
    ctx.scene.add(...all);
    await ctx.play(LaggedStart(dots.map((x) => AnimGroup([FadeIn(x.d, { runTime: 0.35 }), ...(x.n ? [Write(x.n, { runTime: 0.4 })] : [])])), { lagRatio: o.lag ?? 0.45 }));
    return all;
  }

  const ONES_SAY = {
    l0: 'Yes, 0. The terms crowd toward 0, and going far enough makes $\\tfrac1n$ as close to 0 as we wish: $\\tfrac{1}{1000}$ is only 0.001 away.',
    l1: '1 is the first term, but the terms move away from it. They crowd toward 0: $\\tfrac{1}{1000}$ is only 0.001 from 0.',
    none: 'The terms do settle down: they crowd toward 0, and $\\tfrac1n$ comes as close to 0 as we wish. The limit is 0.',
  };
  beat('ones', {
    learn: 'A new sequence: 1, ½, ⅓, ¼, ⅕, … Its nth term is $\\tfrac1n$. What is its limit? Tap a box below.',
    teach: 'Tap the limit of 1, ½, ⅓, ¼, …',
    ask: 'What is the limit of the sequence 1, ½, ⅓, ¼, ⅕, …, whose nth term is 1/n?',
    answer: '0. The terms crowd toward 0, and by going far enough along, 1/n gets as close to 0 as we wish (1/1000 is 0.001 away), though no term is 0.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const { nl } = await seqLine(ctx, 0, 1, tenths(ctx), [['seq', '1,\\ \\tfrac12,\\ \\tfrac13,\\ \\tfrac14,\\ \\tfrac15,\\ \\ldots'], ['nth', 'a_n = \\dfrac1n']]);
    const names = ctx.narrow ? [1, 2, 3] : [1, 2, 3, 4, 5];
    S.pts = await showDots(ctx, nl, [1, 2, 3, 4, 5].map((n) => [1 / n, names.includes(n) ? `a_{${n}}` : null, n === 4 ? 1 : 0]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'l1', text: '1' }, { id: 'none', text: 'It has no limit' }, { id: 'l0', text: '0' }], { layout: ctx.narrow ? 'column' : 'row' });
    await ctx.play(frame(ctx, LINE.box, merge(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'l0' });
    say(ctx, ONES_SAY[g] || ONES_SAY.l0, 'The limit of $\\tfrac1n$ is 0.');
    await ctx.play(w.reveal('l0'));
    S.opts = since(ctx, before);
    S.more = await showDots(ctx, nl, [6, 8, 10, 20, 50, 100].map((n) => [1 / n]), { lag: 0.3 });
    S.lim = nl.limit(0);
    ctx.scene.add(...S.lim);
    await ctx.play(Create(S.lim[0], { runTime: 0.5 }));
  });

  beat('symbols', {
    learn: 'In symbols: $\\lim_{n\\to\\infty} \\tfrac1n = 0$, said “the limit of $\\tfrac1n$ as n approaches infinity is 0”. *Infinity*, ∞, means n keeps growing without end.',
    teach: 'Read: limit as n goes to infinity.',
    ask: 'How is “the limit of 1/n is 0” written in symbols, and how is it read?',
    answer: 'lim (n→∞) 1/n = 0, read “the limit of 1/n as n approaches infinity is 0”. ∞ (infinity) is not a number to put in for n: n → ∞ means n keeps growing without end.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.opts, 0.4));
    S.opts = null;
    const q = S.eq;
    q.add('lim', '\\text{limit of } \\dfrac1n = 0');
    await ctx.play(frame(ctx, LINE.box, q.inset(), 0.5));
    await ctx.play(q.show(['lim']));
    await ctx.wait(0.4);
    await ctx.play(q.morph('lim', `${LIM} \\dfrac1n = 0`, { runTime: 1.3 }));
    q.add('inf', 'n \\to \\infty:\\ n \\text{ grows without end}', { color: K.muted });
    await ctx.play(frame(ctx, LINE.box, q.inset(), 0.4));
    await ctx.play(q.show(['inf']));
  });

  const GROW_SAY = {
    none: 'No limit. The terms run off past every number, so there is no number L that they all stay close to.',
    l3: '3 is the first term, and the others move away from it. They grow past every number: no limit.',
    l30: '30 is just where the line ends. The terms pass it (33, 36, …) and keep going, so there is no limit.',
  };
  beat('grow', {
    learn: 'What about 3, 6, 9, 12, …? Does it have a limit? Tap a box below.',
    teach: 'Tap whether 3, 6, 9, … has a limit.',
    ask: 'Does the sequence 3, 6, 9, 12, … have a limit?',
    answer: 'No. Its terms grow without end (the nth term is 3n), passing every number, so no number L has the terms staying close to it.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const sp = ticks([0, 5, 10, 15, 20, 25, 30], (v) => (v % 10 === 0 ? String(v) : null));
    const box = seqBox(ctx, true);
    const { nl } = await seqLine(ctx, 0, 30, sp, [['seq', '3,\\ 6,\\ 9,\\ 12,\\ \\ldots'], ['nth', 'a_n = 3n']], { box });
    S.pts = await showDots(ctx, nl, [1, 2, 3, 4].map((n) => [3 * n, `a_{${n}}`, ctx.narrow ? (n + 1) % 2 : 0]));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'none', text: 'No: the terms grow without end' }, { id: 'l3', text: 'Yes: 3' }, { id: 'l30', text: 'Yes: 30' }],
      { layout: 'column' });
    await ctx.play(frame(ctx, box, merge(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'none' });
    say(ctx, GROW_SAY[g] || GROW_SAY.none, '3, 6, 9, … has no limit.');
    await ctx.play(w.reveal('none'));
    S.opts = since(ctx, before);
    // the terms march on, past 30 and off the end of the line
    const on = [];
    for (let n = 5; n <= 13; n++) on.push(n);
    S.marching = on.map((n) => new Dot([nl.X(3 * n), LINE.y], { r: 5, style: { fill: K.white, stroke: 'none' }, z: 20 }));
    await ctx.play(LaggedStart(S.marching.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.5 }));
    S.on = words(ctx, 'and on, without end', [ctx.narrow ? 10.9 : 12.2, 0.75], K.muted, { size: ctx.narrow ? 12 : 14 });
    await ctx.play(Write(S.on, { runTime: 0.6 }));
  });

  const THREES_SAY = {
    third: 'Yes, ⅓. The gap from ⅓ is a tenth as big at each step, so it gets as small as we wish.',
    l0333: '0.333 is only the third term; the next, 0.3333, passes it. The terms close in on ⅓, each step leaving a tenth of the gap.',
    none: 'The terms settle down: each step cuts the gap from ⅓ to a tenth of what it was. The limit is ⅓.',
  };
  beat('threes', {
    learn: 'Not every limit is 0. Take 0.3, 0.33, 0.333, …, each term with one more 3. What is its limit? Tap a box below.',
    teach: 'Tap the limit of 0.3, 0.33, …',
    ask: 'What is the limit of the sequence 0.3, 0.33, 0.333, …?',
    answer: '⅓. The gaps from ⅓ are about 0.033, 0.0033, 0.00033, …: each is a tenth of the one before, so they become as small as we wish.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const { nl } = await seqLine(ctx, 0, 1, tenths(ctx), [['seq', '0.3,\\ 0.33,\\ 0.333,\\ \\ldots']]);
    S.pts = await showDots(ctx, nl, [[0.3, 'a_1'], [0.33], [0.333]]);
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'l0333', text: '0.333' }, { id: 'third', text: '\\dfrac13', tex: true }, { id: 'none', text: 'It has no limit' }],
      { layout: ctx.narrow ? 'column' : 'row' });
    await ctx.play(frame(ctx, LINE.box, merge(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'third' });
    say(ctx, THREES_SAY[g] || THREES_SAY.third, 'The limit is ⅓.');
    await ctx.play(w.reveal('third'));
    S.opts = since(ctx, before);
    // zoom in near ⅓: the dashed mark at ⅓ and the three teal gaps under the line
    S.lim = nl.limit(1 / 3, '\\tfrac13');
    ctx.scene.add(...S.lim);
    await ctx.play(AnimGroup(S.lim.map((m) => FadeIn(m, { runTime: 0.4 }))));
    const near = ticks([0.29, 0.3, 0.31, 0.32, 0.33, 0.34], (v) => (ctx.narrow && (v === 0.29 || v === 0.31) ? null : FIG.dec(v, 2)));
    await ctx.play(nl.zoomTo(0.29, 0.34, near, { anchor: 1 / 3, runTime: 1.8 }));
    S.gaps = [[0.3, '0.033\\ldots'], [0.33, '0.0033\\ldots'], [0.333, '0.00033\\ldots']].flatMap(([v, tex], i) => nl.gap(v, 1 / 3, { row: i + 1, label: tex }));
    ctx.scene.add(...S.gaps);
    S.gaps.forEach((m) => { m.style.opacity = 0; });
    await ctx.play(LaggedStart(S.gaps.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  // ================================================================== your turn
  const YT_SAY = {
    m02: 'Yes, −0.2. The terms keep going down, but by less and less, closing in on −0.2.',
    none: 'They do keep decreasing, but that alone does not rule out a limit: they close in on −0.2 and never pass it.',
    zero: '0 is the fifth term, $\\tfrac{5-5}{25}$, but the terms go past it: the 10th is −0.1. They close in on −0.2.',
  };
  beat('your-turn', {
    learn: 'Your turn. A sequence has nth term $\\tfrac{5-n}{5n}$, so its first term is $\\tfrac45 = 0.8$. What is its limit? Work out a few terms, then pick.',
    teach: 'Your turn: tap the limit of $\\tfrac{5-n}{5n}$.',
    ask: 'The sequence with nth term (5 − n)/(5n) starts at 0.8. What is its limit?',
    answer: '−0.2. Its terms are 0.8, 0.3, 0.133…, 0.05, 0 (the 5th), …, −0.1 (the 10th), −0.19 (the 100th), −0.199999 (the millionth): they keep decreasing, by less and less, closing in on −0.2 without passing it.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const q = (S.eq = eqsAt(ctx));
    q.add('nth', 'a_n = \\dfrac{5 - n}{5n}');
    q.add('a1', 'a_1 = \\dfrac{5 - 1}{5 \\cdot 1}', { color: K.muted });
    frameNow(ctx, LINE.box, q.inset());
    await ctx.play(q.show(['nth']));
    // put 1 in for n: the rest of the formula flies down from the line above, then the arithmetic is appended
    await ctx.play(E.TransformMatchingTex(new Label('', {}), q.line('a1'), { extra: [q.line('nth')], runTime: 1.2 }));
    await ctx.wait(0.2);
    await ctx.play(q.morph('a1', 'a_1 = \\dfrac{5 - 1}{5 \\cdot 1} = \\dfrac45 = 0.8', { runTime: 1 }));
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'zero', text: '0' }, { id: 'none', text: 'No limit: the terms keep decreasing' }, { id: 'm02', text: '−0.2' }],
      { layout: 'column', markWrong: true });
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm02' });
    say(ctx, YT_SAY[g] || YT_SAY.m02, 'The limit is −0.2.');
    await ctx.play(w.reveal('m02'));
    S.opts = since(ctx, before);
    await ctx.wait(2.5); // time to read the reason; a quick second tap on Continue would count as a double click and be dropped
  });

  const BIG = 'a_{1{,}000{,}000}';
  beat('your-turn-why', {
    learn: '0.8, then 0 (5th), −0.1 (10th), −0.199999 (millionth): always decreasing, yet closing in on −0.2. Decreasing does not mean no limit.',
    teach: 'The gaps from −0.2 shrink toward 0.',
    ask: 'Why is −0.2 the limit, even though the terms keep decreasing?',
    answer: 'The terms fall by less and less: a₁₀ = −0.1, a₁₀₀ = −0.19, a₁₀₀₀₀₀₀ = −0.199999. Their gaps from −0.2 are 0.1, 0.01 and 0.000001, smaller than any target far enough along, and no term passes −0.2. (In fact (5 − n)/(5n) = 1/n − 1/5.)',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.opts, 0.4));
    S.opts = null;
    const q = S.eq;
    q.add('vals', 'a_5 = 0,\\quad a_{10} = -0.1,\\quad a_{100} = -0.19', { color: K.muted });
    q.add('big', `${BIG} = -0.199999`, { color: K.muted });
    const sp = ticks([-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], (v) => ([-0.2, 0, 0.5, 1].includes(v) || (!ctx.narrow && [-0.3, -0.1, 0.8].includes(v)) ? FIG.dec(v, 1) : null));
    const nl = (S.nl = numLine(ctx, { lo: -0.3, hi: 1, ticks: sp }));
    await ctx.play(frame(ctx, LINE.box, q.inset(), 0.6));
    await ctx.play(AnimGroup([nl.show(), q.show(['vals'])]));
    S.pts = await showDots(ctx, nl, [[0.8, 'a_1'], [0, 'a_5'], [-0.1, 'a_{10}']]);
    S.lim = nl.limit(-0.2);
    ctx.scene.add(...S.lim);
    await ctx.play(Create(S.lim[0], { runTime: 0.5 }));
    // zoom in near −0.2: the 100th and the millionth terms, and the three gaps
    const near = ticks([-0.2, -0.18, -0.16, -0.14, -0.12, -0.1], (v) => (ctx.narrow && (v === -0.18 || v === -0.14) ? null : FIG.dec(v, 2)));
    // a1 (0.8) and a5 (0) fall outside the zoomed range: they fade, so neither lands under the Continue arrow on a wide screen
    await ctx.play(AnimGroup([nl.zoomTo(-0.205, -0.085, near, { anchor: -0.2, runTime: 1.8 }), FadeOut(S.pts.slice(0, 4), { runTime: 0.5 })]));
    await ctx.play(q.show(['big']));
    S.pts2 = await showDots(ctx, nl, [[-0.19, 'a_{100}'], [-0.199999, BIG, 1]]);
    S.gaps = [[-0.1, '0.1'], [-0.19, '0.01'], [-0.199999, '0.000001']].flatMap(([v, tex], i) => nl.gap(v, -0.2, { row: i + 1, label: tex, side: ctx.narrow ? 'right' : 'left' }));
    ctx.scene.add(...S.gaps);
    S.gaps.forEach((m) => { m.style.opacity = 0; });
    await ctx.play(LaggedStart(S.gaps.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  // ================================================================== N = n sin(180°/n) as a sequence
  beat('back-to-n', {
    learn: 'Back to polygons. The Regular Polygon Perimeter Theorem: $\\rho = 2Nr$, with $N = n\\sin\\tfrac{180^\\circ}{n}$. What does N do as n grows?',
    teach: 'Recall: $\\rho = 2Nr$, $N = n\\sin\\tfrac{180^\\circ}{n}$.',
    ask: 'What is the perimeter of a regular polygon with n sides and radius r?',
    answer: 'ρ = 2Nr, where N = n sin(180°/n): the Regular Polygon Perimeter Theorem. With more and more sides, N gives a sequence of its own.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const q = (S.eq = eqsAt(ctx, { width: 420 }));
    q.add('rho', '\\rho = 2 N r');
    q.add('N', `N = n \\sin ${HALF_EQ}`);
    frameNow(ctx, CIRCLE.box, q.inset());
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: CIRCLE.r, n: 5, width: lw(ctx), color: K.pink, circle: { color: K.muted }, z: 4 }));
    await ctx.play(ng.show({ runTime: 1 }));
    await ctx.play(q.show(['rho', 'N']));
    await ctx.play(ng.toN(20, { runTime: 1 }));
  });

  const NCOLS = () => [
    { id: 'n', head: 'n', fmt: (v) => String(v) },
    { id: 'N', head: `$N = n \\sin\\tfrac{180^\\circ}{n}$`, fmt: (v) => CH14.fmt(v, 4) },
  ];
  const N_DONE = 'All four rows are in. As n grows, the values of N change less and less.';
  beat('n-seq', {
    learn: 'Each polygon has its own N: a sequence. Slide the white dot to 60, 180 and 540 sides; a calculator gives each N.',
    teach: 'Slide the white dot: 60, 180, 540 sides.',
    ask: 'What are the values of N = n sin(180°/n) for 20, 60, 180 and 540 sides?',
    answer: 'N ≈ 3.1287 for 20 sides, 3.1402 for 60, 3.1414 for 180 and 3.1416 for 540 (from a calculator or a table of sines).',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    st.seen = st.seen || [20];
    const ng = S.ng;
    await ctx.play(fadeAll(S.eq.mobs, 0.4));
    S.eq = null;
    const tb = (S.table = CH14.table(ctx.scene, { cols: NCOLS(), maxRows: 4, reserve: 4 }));
    const sl = (S.slider = CH14.slider(ctx.scene, { id: 'n', values: NSTOPS, start: 20, label: 'Slide to choose the number of sides n' }));
    S.count = words(ctx, 'rows: 1 of 4', [0, -CIRCLE.r - 0.35], K.muted, { size: ctx.narrow ? 13 : 15 });
    await ctx.play(frame(ctx, CIRCLE.box, merge(tb.inset(), sl.inset()), 0.6));
    await ctx.play(tb.addRow(FIG.NROW(20)));
    await ctx.play(AnimGroup([sl.show(), Write(S.count, { runTime: 0.5 })]));
    const rows = () => NSTOPS.filter((n) => st.seen.includes(n)).map(FIG.NROW);
    if (ctx.rebuilding) {
      st.seen = NSTOPS.slice();
      const v = st.n || 540;
      ng.setN(v); sl.setDraft(v); sl.lock();
      tb.setRows(rows());
      S.count.setContent('rows: 4 of 4');
      say(ctx, N_DONE, 'All four rows are filled.');
      return;
    }
    sl.on(({ value }) => {
      st.n = value;
      ctx.scene.play(ng.toN(value));
      if (!st.seen.includes(value)) {
        const top = Math.max(...st.seen);
        st.seen.push(value);
        if (value > top) ctx.scene.play(tb.addRow(FIG.NROW(value)));
        else tb.setRows(rows());
        S.count.setContent(`rows: ${st.seen.length} of 4`);
        if (st.seen.length === 4) say(ctx, N_DONE, 'All four rows are filled.');
      }
      ctx.poke();
    });
    await ctx.explore({ done: () => st.seen.length >= 4 });
    sl.lock();
    await leave(ctx);
  });

  const NG_SAY = {
    p314: 'Yes, 3.14. From 60 sides on, N rounds to 3.14, and it keeps creeping up by smaller and smaller amounts.',
    p315: 'Even at 540 sides N is only 3.1416, and it creeps up ever more slowly. To the nearest hundredth that is 3.14.',
    p313: '3.13 fits only the 20-sided polygon. From 60 sides on, N rounds to 3.14.',
  };
  beat('n-guess', {
    learn: 'These values of N settle down. To the nearest hundredth, what does their limit seem to be? Tap a box below.',
    teach: 'Tap the limit, to the hundredth.',
    ask: 'To the nearest hundredth, what does the limit of N = n sin(180°/n) seem to be?',
    answer: '3.14: from 60 sides on, N rounds to 3.14 (3.1402, 3.1414, 3.1416), and it creeps up by less and less.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeAll([...S.slider.mobs, S.count], 0.5), S.ng.toN(540, { runTime: 0.6 })]));
    S.slider = S.count = null;
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'p313', text: '3.13' }, { id: 'p314', text: '3.14' }, { id: 'p315', text: '3.15' }], { layout: 'row' });
    await ctx.play(frame(ctx, CIRCLE.box, merge(S.table.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p314' });
    say(ctx, NG_SAY[g] || NG_SAY.p314, 'The limit is about 3.14.');
    await ctx.play(w.reveal('p314'));
    S.opts = since(ctx, before);
    await ctx.play(S.table.limitLine('N', '\\approx 3.14'));
    await ctx.wait(1.5); // time to read the reason (and keeps a quick second tap from counting as a double click)
  });

  // the two lines that replace the polygon: the limit of N, and 22/7
  const LIM_N = `${LIM} n \\sin ${HALF_EQ}`;
  beat('seven', {
    learn: 'Remember $\\tfrac{22}{7}$ from earlier? It is 3.142857…, so it also rounds to 3.14: close to this limit, but not equal to it.',
    teach: '$\\tfrac{22}{7} \\approx 3.14$: close, not equal.',
    ask: 'Why is 22/7 sometimes used for this limit?',
    answer: '22/7 = 3.142857…, which to the nearest hundredth is 3.14, the same as the limit of N. It is close to the limit, but not equal to it.',
  }, async (ctx) => {
    ctx.say();
    const ins = S.table.inset();
    await ctx.play(AnimGroup([fadeAll([...S.opts, ...S.ng.mobs], 0.5), frame(ctx, CIRCLE.box, ins, 0.6)]));
    S.opts = S.ng = null;
    const size = ctx.narrow ? 17 : 21;
    S.limN = label(ctx, `${LIM_N} \\approx 3.14`, [0, 1.4], K.white, { size });
    S.sev = label(ctx, '\\dfrac{22}{7} = 3.142857\\ldots', [0, -0.6], K.white, { size });
    await ctx.play(Write(S.limN, { runTime: 0.9 }));
    await ctx.play(Write(S.sev, { runTime: 0.9 }));
    await ctx.wait(0.3);
    const to = label(ctx, '\\dfrac{22}{7} \\approx 3.14', [0, -0.6], K.white, { size });
    await ctx.play(E.TransformMatchingTex(S.sev, to, { runTime: 1.2 }));
    S.sev = to;
    S.close = words(ctx, 'close, not equal', [0, -1.9], K.muted, { size: ctx.narrow ? 13 : 15 });
    await ctx.play(Write(S.close, { runTime: 0.6 }));
  });

  const PI_SAY = {
    pi: 'π (pi), the same number that $\\tfrac{22}{7}$ stands in for: $\\lim_{n\\to\\infty} n\\sin\\tfrac{180^\\circ}{n} = \\pi$.',
    rho: 'ρ is our letter for perimeter, which this limit helps to find. The limit itself is π, the number $\\tfrac{22}{7}$ stands in for.',
    alpha: 'α is our letter for area. The limit is π, the number $\\tfrac{22}{7}$ stands in for.',
  };
  beat('pi-q', {
    learn: 'This limit has a name, which is also a letter of the Greek alphabet. We met it before. Which letter is it? Tap a box below.',
    teach: 'Tap the box with the Greek letter.',
    ask: 'The limit of n sin(180°/n) has a name that is also a letter of the Greek alphabet. Which?',
    answer: 'π (pi): lim (n→∞) n sin(180°/n) = π ≈ 3.14159, the number that 22/7 approximates.',
  }, async (ctx) => {
    tints(ctx, [['ρ', null]]); // no perimeter is on screen here
    ctx.say();
    const before = new Set(ctx.scene.mobs);
    const w = options(ctx, [{ id: 'rho', text: 'ρ (rho)' }, { id: 'alpha', text: 'α (alpha)' }, { id: 'pi', text: 'π (pi)' }], { layout: 'row' });
    await ctx.play(frame(ctx, CIRCLE.box, merge(S.table.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'pi' });
    say(ctx, PI_SAY[g] || PI_SAY.pi, 'The limit of N is π.');
    await ctx.play(w.reveal('pi'));
    S.opts = since(ctx, before);
    const to = label(ctx, `${LIM_N} = \\pi`, S.limN.at.slice(), K.white, { size: S.limN.size });
    await ctx.play(E.TransformMatchingTex(S.limN, to, { key: [['\\approx', '='], ['3.14', '\\pi']], runTime: 1.2 }));
    S.limN = to;
  });

  // ================================================================== the mirrors again (hook resolved)
  const RESOLVE = {
    right: 'You said it: the heights never reach 0, but they get as close to 0 as we wish. Their limit is 0.',
    other: 'Each height after the first is half of a positive number, so none is 0; yet they shrink as close to 0 as we wish: their limit is 0.',
  };
  beat('resolve', {
    learn: RESOLVE.other,
    teach: 'The limit is 0, never reached.',
    ask: 'If the images went on forever, what would their heights do?',
    answer: 'They would get closer and closer to 0 without ever reaching it: lim (n→∞) 1/2ⁿ⁻¹ = 0. No height is 0, because half of a positive number is positive, and no height stops shrinking.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    const g = S.hookGuess === undefined ? 'approach' : S.hookGuess;
    say(ctx, g === 'approach' ? RESOLVE.right : RESOLVE.other, 'The limit is 0, never reached.');
    const L = RL(ctx);
    const q = (S.eq = eqsAt(ctx));
    q.add('nth', 'a_n = \\dfrac{1}{2^{n-1}}', { color: K.muted });
    q.add('lim', '\\text{the limit of the heights} = 0');
    const w = hookOptions(ctx);
    frameNow(ctx, L.box, merge(q.inset(), { bottom: w.inset().bottom }));
    S.rects = rowMobs(ctx);
    await ctx.play(LaggedStart(S.rects.map((m, i) => Create(m, { runTime: i < 6 ? 0.5 : 0.2 })), { lagRatio: 0.25 }));
    S.hl = heightLabels(ctx);
    await ctx.play(AnimGroup([S.hl.show(), w.show()]));
    w.setDraft(g);
    w.lock();
    await ctx.play(q.show(['nth', 'lim']));
    await ctx.wait(0.3);
    await ctx.play(q.morph('lim', `${LIM} \\dfrac{1}{2^{n-1}} = 0`, { extra: ['nth'], runTime: 1.4 }));
    await ctx.play(w.reveal('approach'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A *sequence* is a list of numbers in order, its *terms* $a_1, a_2, a_3, \\ldots$; the *nth term* $a_n$ gives each one from its place n.',
    'A number $L$ is the *limit* when, by going far enough along, the gap between $L$ and the terms becomes as small as we wish.',
    'A sequence may close in on its limit without ever reaching it, like $\\tfrac{1}{2^{n-1}}$, or have no limit at all, like $3n$.',
  ];
  beat('takeaway', {
    learn: 'Keep these: what a sequence and its terms are, what its limit means, and that a limit need not be reached by any term.',
    teach: 'Takeaway: sequences and limits.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A sequence is a list of terms a₁, a₂, a₃, … with nth term aₙ; L is its limit when, going far enough along, the gap between L and the terms becomes as small as we wish; a sequence may approach its limit without reaching it, or have no limit at all.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, width: ctx.narrow ? (ctx.size.w - 112) / ctx.uiScale : undefined });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: these polygons’ perimeters form a sequence too, closing in on the distance around the circle. What is that distance?',
    teach: 'Next: circumference and area.',
    ask: 'Regular polygons with 3, 6, 12, 24, … sides fill a circle. What do their perimeters close in on?',
    answer: 'The distance around the circle, its circumference, which the next lesson finds with the limit of N.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, [['perimeters', K.pink, 'text']]);
    ctx.say();
    frameNow(ctx, CIRCLE.box);
    const ng = (S.ng = CH14.ngon(ctx.scene, { c: [0, 0], r: CIRCLE.r, n: 3, width: lw(ctx), color: K.pink, circle: { color: K.muted }, z: 4 }));
    await ctx.play(ng.show({ runTime: 1 }));
    for (const n of [6, 12, 24]) {
      await ctx.wait(0.3);
      await ctx.play(ng.toN(n, { runTime: 0.8 }));
    }
  });

  root.LESSON = {
    title: 'Limits', beats,
    tint: [['gap', K.teal, 'text'], ['\\rho', K.pink], ['ρ', K.pink, 'text']],
  };
})(window);
