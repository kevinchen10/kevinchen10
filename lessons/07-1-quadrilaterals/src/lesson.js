// "Quadrilaterals": the opening quote, then the beats, written for someone meeting the topic for the first time: every side,
// angle and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (window) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the first parallel pair (and ∠A in the angle-sum scenes), pink the second parallel pair and
// equal legs (∠B), teal equal sides (∠C), lavender equal angles (∠D), violet the diagonal AC. The learner's guess yellow,
// the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, MoveAlong, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { tc, lerp, add } = FIG;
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
  const set = (mob, props) => new Anim({ runTime: 0 }, { finish: () => mob.set(props) });

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // a dot swells and settles
  const pulse = (dot, k = 2, runTime = 0.8) => { let r0 = dot.r; return new Anim({ runTime }, { begin: () => { r0 = dot.r; }, update: (a) => { dot.r = r0 * (1 + (k - 1) * Math.sin(Math.PI * a)); }, finish: () => { dot.r = r0; } }); };
  // a passing flash along a world polyline
  const pathFlash = (pts, color = K.text, closed = false, runTime = 1) => ShowPassingFlash(new PathMob(closed ? [...pts, pts[0]] : pts, { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime, width: 0.4 });
  const lineFlash = (seg, runTime = 0.45) => { const [p, q] = seg.ends(); return pathFlash([p, q], K.text, false, runTime); };
  // tween the fields of a plain object (points too)
  const tweenTo = (obj, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, {
      begin: () => { from = {}; for (const k in to) from[k] = Array.isArray(obj[k]) ? obj[k].slice() : obj[k]; },
      update: (a) => { for (const k in to) obj[k] = Array.isArray(to[k]) ? [lerp(from[k][0], to[k][0], a), lerp(from[k][1], to[k][1], a)] : lerp(from[k], to[k], a); },
      finish: () => { for (const k in to) obj[k] = Array.isArray(to[k]) ? to[k].slice() : to[k]; },
    });
  };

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
  const spec = (box, o = {}) => Object.assign({ x0: box[0], y0: box[1], x1: box[2], y1: box[3] }, o);
  const lineH = (ctx) => Math.round((ctx.narrow ? 30 : 36) * ctx.uiScale);
  // a KaTeX line at the top of the stage, in row k, shrunk to fit the stage's width
  function topLine(ctx, k, tex, o = {}) {
    const ui = ctx.uiScale;
    let s = o.size || (ctx.narrow ? 17 : 21);
    const wd = W.measure(tex, { tex: true, size: s * ui }).w, max = o.width || stageW(ctx);
    if (wd > max) s = s * max / wd;
    return new Label(tex, { space: 'hud', at: [centerX(ctx), ctx.insets.top + 6 + (k + 0.5) * lineH(ctx)], size: s, color: o.color || K.text, z: 30 });
  }
  const topIns = (ctx, rows) => ({ top: rows * lineH(ctx) + 10 });
  // A card sizes its box from a measurement of its text that is kept for good: measured before the bold face has
  // loaded, the box comes out a line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['700', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Quadrilateral Angle Sum Theorem Rectangle Corollary'))), wait]); } catch (e) { /* measure anyway */ }
  }

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const gd = (s) => tc(K.gold, s), pk = (s) => tc(K.pink, s), tl = (s) => tc(K.teal, s), lv = (s) => tc(K.lav, s), vi = (s) => tc(K.violet, s), bl = (s) => tc(K.truth, s);
  const deg = (s) => `${s}^{\\circ}`;
  const AC = { A: K.gold, B: K.pink, C: K.teal, D: K.lav }; // the four angles of ABCD in the angle-sum scenes
  const angTex = (v) => tc(AC[v], mA(v));

  // a name that sits outside a side of a figure, `gap` px from its middle, away from `center`
  function sideName(ctx, tex, P, Q, center, o = {}) {
    const ui = ctx.uiScale, size = o.size || (ctx.narrow ? 16 : 18);
    const mid = () => { const p = P(), q = Q(); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
    const m = new Label(tex, { at: mid, size, color: o.color || K.text, z: 20 });
    const half = W.measure(tex, { tex: true, size: size * ui });
    m.addUpdater(() => {
      const p = P(), q = Q(), c = center(), md = mid();
      let n = [-(q[1] - p[1]), q[0] - p[0]];
      const L = Math.hypot(n[0], n[1]) || 1; n = [n[0] / L, n[1] / L];
      if (n[0] * (c[0] - md[0]) + n[1] * (c[1] - md[1]) > 0) n = [-n[0], -n[1]];
      const off = (o.gap ?? 10) * ui + Math.abs(n[0]) * half.w / 2 + Math.abs(n[1]) * half.h / 2;
      m.dx = n[0] * off; m.dy = -n[1] * off;
    });
    return m;
  }
  // a figure group: its points are c + k * rel, so the whole group can move and shrink together
  const grp = (c, k = 1) => ({ c: c.slice(), k });
  const at = (g, rel) => () => [g.c[0] + g.k * rel[0], g.c[1] + g.k * rel[1]];
  const verts = (g, rels, ids, names) => ids.map((id, i) => ({ id, p: at(g, rels[i]), name: names ? names[i] : '' }));
  const polyOf = (ctx, g, map, o = {}) => CH7.poly(ctx.scene, verts(g, Object.values(map), Object.keys(map), o.names === false ? null : Object.keys(map)), Object.assign({ width: ctx.narrow ? 1.8 : 2, size: ctx.narrow ? 16 : 19, nameGap: ctx.narrow ? 10 : 14 }, o.poly || {}));

  // ---- a numbered list on a clear stage (the takeaway)
  function list(ctx, items) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 760 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * ui;
    const availH = ctx.size.h - i.top - i.bottom - 16 * ui;
    let size = n ? 15 : 18, hs, gap, total;
    for (;;) {
      hs = items.map((s) => W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25);
      gap = (n ? 8 : 11) * ui;
      total = hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
      if (total <= availH || size <= 12) break;
      size -= 0.5;
    }
    let y = Math.max(i.top + 8 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    return items.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 1, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: width - numW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
  }

  // ================================================================== the window
  const WIN = spec([-5.6, -4.5, 5.6, 4.5], { maxS: 60 });
  const winSpec = () => WIN;
  const lift = (ctx) => (ctx.narrow ? WD.lift.narrow : WD.lift.wide);
  // the two outlines, lifted out; the open pane's top and bottom need room to the right in the last guess
  const outSpec = (ctx, ins, wideRight) => (ctx.narrow
    ? spec([-3.1, -9.1, 3.1, 8.4], { ins, maxS: 60 })
    : spec([-6.2, -4.5, wideRight ? 9.6 : 6.2, 4.5], { ins, maxS: 60 }));

  // ================================================================== 2. window: the hook
  beat('window', {
    learn: 'René Magritte painted a window like this. Through the glass we see a cloudy sky, yet behind the open pane there is only darkness.',
    teach: 'A window painted by René Magritte.',
    ask: 'What is strange about this window?',
    answer: 'The glass seems to show a cloudy sky, but where the right pane has swung open there is only darkness behind it.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, winSpec(ctx));
    const st = (S.wst = { t: 0, L: [0, 0], R: [0, 0] });
    const w = (S.win = FIG.window(ctx, st));
    await ctx.play(AnimGroup([Create(w.outer, { runTime: 1.1 }), Create(w.bar, { runTime: 1.1 })]));
    await ctx.play(AnimGroup([FadeIn(w.glass, { runTime: 0.8 }), LaggedStart([w.closed.show({ runTime: 0.6, lag: 0.15 }), w.open.show({ runTime: 0.6, lag: 0.15 })], { lagRatio: 0.4 })]));
    await ctx.play(LaggedStart(w.clouds.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.25 }));
    ctx.scene.add(w.strip);
    await ctx.wait(0.2);
    await ctx.play(new Anim({ runTime: 1.6 }, { update: (a) => { st.t = a; }, finish: () => { st.t = 1; } }));
  });

  // ================================================================== 3. unreal
  beat('unreal', {
    learn: 'So is the sky a picture on the glass, or a reflection? The painting won’t let us decide: it shows a window from an unreal world.',
    teach: 'Sky on the glass, darkness behind.',
    ask: 'Why can’t the sky be a picture on the glass, or a reflection?',
    answer: 'Open; the dark strip behind the open pane shows nothing but darkness, and the open pane’s edge seems to rule out both readings. The window belongs to an unreal world.',
  }, async (ctx) => {
    ctx.say();
    const w = S.win, e = FIG.paneEdge(1), pr = WD.paneR;
    await ctx.play(Indicate(w.cloudsL, { scale: 1.12, runTime: 1 }));
    await ctx.play(pathFlash([[pr.x0, -pr.h], [e.x, -pr.h], [e.x, pr.h], [pr.x0, pr.h]], K.muted, true, 1.2));
    S.q = new Label('?', { at: [(pr.x0 + e.x) / 2, 0], size: ctx.narrow ? 26 : 34, color: K.muted, z: 20 });
    await ctx.play(Write(S.q, { runTime: 0.6 }));
  });

  // ================================================================== 4. frames
  beat('frames', {
    learn: 'Now look only at the frames of the two panes. Each frame is made of four straight sides, joined end to end.',
    teach: 'Each pane’s frame: four straight sides.',
    ask: 'What are the frames of the panes made of?',
    answer: 'Four straight sides each, joined end to end into a closed figure.',
  }, async (ctx) => {
    ctx.say();
    const w = S.win;
    const dim = (m, to) => new Anim({ runTime: 0.8 }, { begin: () => { m._o = m.style.opacity; }, update: (a) => { m.style.opacity = lerp(m._o, to, a); }, finish: () => { m.style.opacity = to; } });
    await ctx.play(AnimGroup([...w.clouds.map((m) => dim(m, 0.2)), ...w.glass.map((m) => dim(m, 0.2)), dim(w.outer, 0.35), dim(w.bar, 0.35), FadeOut(S.q, { runTime: 0.5 })]));
    for (const P of [w.closed, w.open]) {
      const sides = ['ef', 'fg', 'gh', 'he'].map((k) => (P === w.closed ? P.side(k) : P.side(k.replace(/[efgh]/g, (c) => ({ e: 'a', f: 'b', g: 'c', h: 'd' })[c]))));
      await ctx.play(Succession(sides.map((s) => lineFlash(s, 0.4))));
    }
  });

  // ================================================================== 5. two-outlines
  beat('two-outlines', {
    learn: 'The closed pane and the open one were painted with different outlines. By the end of this lesson, each will have an exact name.',
    teach: 'Two outlines we will name by the end.',
    ask: 'How do the two outlines differ?',
    answer: 'The closed pane’s outline has square corners; the open pane’s outline has upright sides but a top and bottom that slope toward each other.',
  }, async (ctx) => {
    ctx.say();
    const w = S.win, L = lift(ctx);
    await ctx.play(FadeOut(live(w.frame, w.clouds, w.glass, w.strip), { runTime: 0.7 }));
    await ctx.play(AnimGroup([tweenTo(S.wst, { L: L.L, R: L.R }, 1.2), cam(ctx, outSpec(ctx), { runTime: 1.2 })]));
  });

  // ================================================================== ABCD: the quadrilateral and its parts
  const ABCD_SPEC = (ctx, ins) => spec([-4.4, -2.9, 4.2, 2.9], { topPx: 30, botPx: 30, ins, maxS: 70 });
  beat('quadrilateral', {
    learn: 'A closed figure made of four straight sides is a *quadrilateral*: a polygon with four sides. “Quadri-” means four, and “lateral” means side.',
    teach: 'Quadrilateral: a four-sided polygon.',
    ask: 'What is a quadrilateral?',
    answer: 'A polygon with four sides; “quadri-” means four and “lateral” means side.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, ABCD_SPEC(ctx));
    const q = (S.q = polyOf(ctx, grp([0, 0]), WD.ABCD, { poly: { dots: true } }));
    const ids = ['A', 'B', 'C', 'D'];
    await ctx.play(LaggedStart(ids.map((id) => FadeIn(q._vertex(id).dotMob, { runTime: 0.4 })), { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(['AB', 'BC', 'CD', 'DA'].map((k) => Create(q.side(k).line, { runTime: 0.6 })), { lagRatio: 0.6 }));
  });

  beat('abcd', {
    learn: 'We name it by its corners, in order around it: quadrilateral ABCD. Its four corners, A, B, C and D, are called its *vertices*.',
    teach: 'Quadrilateral ABCD: vertices A, B, C, D.',
    ask: 'How is a quadrilateral named?',
    answer: 'By its vertices (corners) in order around it: ABCD. Its vertices are A, B, C and D.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q;
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((id) => Write(q._vertex(id).nameMob, { runTime: 0.5 })), { lagRatio: 0.5 }));
    const runner = new Dot(q.pt('A'), { r: 6, style: { fill: K.text, stroke: 'none' }, z: 25 });
    ctx.scene.add(runner);
    await ctx.play(MoveAlong(runner, ['A', 'B', 'C', 'D', 'A'].map((v) => q.pt(v)), { runTime: 2.4, rateFunc: E.rate.smooth }));
    await ctx.play(FadeOut(runner, { runTime: 0.4 }));
  });

  const SIDES = ['AB', 'BC', 'CD', 'DA'];
  beat('sides-angles', {
    learn: 'Its four sides are AB, BC, CD and DA. At each vertex two sides meet and make an angle, so it has four angles: ∠A, ∠B, ∠C and ∠D.',
    teach: 'Four sides and four angles.',
    ask: 'Name the sides and the angles of ABCD.',
    answer: 'Sides AB, BC, CD and DA; angles ∠A, ∠B, ∠C and ∠D.',
  }, async (ctx) => {
    ctx.say();
    const q = S.q, wide = ctx.narrow ? 3 : 3.5;
    const names = SIDES.map((k) => sideName(ctx, `\\overline{\\mathrm{${k}}}`, q.p(k[0]), q.p(k[1]), q.centroid, { gap: 10 }));
    for (let i = 0; i < 4; i++) {
      const line = q.side(SIDES[i]).line;
      await ctx.play(AnimGroup([Transform(line, { width: wide }, { runTime: 0.3 }), Write(names[i], { runTime: 0.5 })]));
      await ctx.play(Transform(line, { width: ctx.narrow ? 1.8 : 2 }, { runTime: 0.3 }));
    }
    await ctx.play(FadeOut(names, { runTime: 0.5 }));
    S.arc = {};
    for (const v of ['A', 'B', 'C', 'D']) S.arc[v] = q.mark(v, { color: K.muted, labelColor: K.muted, rpx: ctx.narrow ? 16 : 18, width: 2, label: `\\angle ${v}`, size: ctx.narrow ? 14 : 16, labelGap: 2 });
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((v) => S.arc[v].show()), { lagRatio: 0.35 }));
  });

  // brighten some sides, dim the others (instant: the beat's final picture)
  const sideLook = (ctx, bright) => {
    for (const k of SIDES) S.q.side(k).set(bright.includes(k) ? { color: K.text, width: ctx.narrow ? 3 : 3.5 } : { color: bright.length ? '#555555' : K.text, width: ctx.narrow ? 1.8 : 2 });
  };
  beat('consecutive', {
    learn: 'Sides AB and BC share the vertex B. Two sides that meet like this are called *consecutive*: one comes right after the other.',
    teach: 'Consecutive sides meet at a vertex.',
    ask: 'What are consecutive sides?',
    answer: 'Two sides that meet at a vertex, such as AB and BC (they share B).',
  }, async (ctx) => {
    ctx.say();
    sideLook(ctx, ['AB', 'BC']);
    await ctx.play(AnimGroup([lineFlash(S.q.side('AB'), 0.8), lineFlash(S.q.side('BC'), 0.8)]));
    await ctx.play(pulse(S.q._vertex('B').dotMob, 2.2, 0.9));
  });

  beat('opposite', {
    learn: 'Sides AB and DC never touch: they sit across the figure from each other. Two sides that don’t meet are called *opposite*.',
    teach: 'Opposite sides don’t meet.',
    ask: 'What are opposite sides?',
    answer: 'Two sides that do not meet, such as AB and DC: they lie across the figure from each other.',
  }, async (ctx) => {
    ctx.say();
    sideLook(ctx, ['AB', 'CD']);
    const q = S.q, m1 = [(q.pt('A')[0] + q.pt('B')[0]) / 2, (q.pt('A')[1] + q.pt('B')[1]) / 2], m2 = [(q.pt('C')[0] + q.pt('D')[0]) / 2, (q.pt('C')[1] + q.pt('D')[1]) / 2];
    const u = [m2[0] - m1[0], m2[1] - m1[1]], L = Math.hypot(u[0], u[1]), d = [u[0] / L, u[1] / L];
    const p1 = add(m1, [d[0] * 0.35, d[1] * 0.35]), p2 = add(m2, [-d[0] * 0.35, -d[1] * 0.35]);
    const ln = Line(p1, p2, { stroke: K.muted, width: 1.5, dash: '6 5', z: 8 });
    const h1 = W.chevron(p2, d, { stroke: K.muted, width: 1.5, z: 8 }), h2 = W.chevron(p1, [-d[0], -d[1]], { stroke: K.muted, width: 1.5, z: 8 });
    S.gapArrow = [ln, h1, h2];
    await ctx.play(AnimGroup([lineFlash(q.side('AB'), 0.8), lineFlash(q.side('CD'), 0.8)]));
    await ctx.play(AnimGroup([Create(ln, { runTime: 0.8 }), FadeIn([h1, h2], { runTime: 0.8 })]));
  });

  // ---- 11. opp-side: the guess
  const OPP_SIDE = {
    DA: 'Yes: DA. It never touches BC. The other two sides each share a vertex with BC, so they are consecutive to it.',
    AB: 'AB meets BC at B, so the two are consecutive. The side that never touches BC is DA, across the figure.',
    CD: 'CD meets BC at C, so the two are consecutive. The side that never touches BC is DA, across the figure.',
    BC: 'That’s BC itself. The side across from it, the one it never touches, is DA.',
  };
  beat('opp-side', {
    learn: 'Which side of ABCD is opposite side BC? Tap one of the four white sides of the quadrilateral, then the › arrow.',
    teach: 'Tap the side of ABCD opposite BC.',
    ask: 'Which side is opposite BC?',
    answer: 'DA: it never touches BC. AB and CD each share a vertex with BC, so they are consecutive to it.',
  }, async (ctx) => {
    ctx.say();
    sideLook(ctx, []);
    await fadeAway(ctx, S.gapArrow, 0.5);
    S.q.side('BC').set({ width: ctx.narrow ? 3.5 : 4 });
    await ctx.play(lineFlash(S.q.side('BC'), 0.9));
    const w = (S.pick = CH7.pick(ctx.scene, S.q.items({ sides: ['AB', 'BC', 'CD', 'DA'] })));
    const g = await ctx.ask(w, { default: 'DA' });
    say(ctx, OPP_SIDE[g] || OPP_SIDE.DA, 'DA is opposite BC.');
    await ctx.play(w.reveal('DA'));
  });

  beat('same-words', {
    learn: 'The same words work for vertices and angles: A and B, the two ends of a side, are consecutive; A and C, not joined by any side, are opposite.',
    teach: 'The same words for vertices and angles.',
    ask: 'Which vertices of ABCD are consecutive to A, and which is opposite A?',
    answer: 'B and D are consecutive to A (each shares a side with it); C is opposite A.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.pick.hide());
    sideLook(ctx, []);
    const q = S.q;
    const ring = (v) => new Dot(q.pt(v), { r: 13, style: { fill: 'none', stroke: K.text, width: 2 }, z: 24 });
    let rs = [ring('A'), ring('B')];
    await ctx.play(FadeIn(rs, { runTime: 0.5 }));
    await ctx.play(lineFlash(q.side('AB'), 0.7));
    await ctx.play(FadeOut(rs, { runTime: 0.4 }));
    rs = [ring('A'), ring('C')];
    await ctx.play(FadeIn(rs, { runTime: 0.5 }));
    await ctx.wait(0.4);
    await ctx.play(FadeOut(rs, { runTime: 0.4 }));
    for (const pair of [['A', 'B'], ['A', 'C']]) {
      for (const v of pair) S.arc[v].set({ color: K.text, labelColor: K.text });
      await ctx.play(AnimGroup(pair.map((v) => S.arc[v].flash())));
      await ctx.wait(0.3);
      for (const v of pair) S.arc[v].set({ color: K.muted, labelColor: K.muted });
    }
  });

  const OPP_ANGLE = {
    D: 'Yes: ∠D, across the figure. ∠A and ∠C each sit at the other end of a side from ∠B, so they are consecutive to it.',
    C: '∠C sits at the other end of side BC from ∠B, so it is consecutive. Across the figure from ∠B is ∠D.',
    A: '∠A sits at the other end of side AB from ∠B, so it is consecutive. Across the figure from ∠B is ∠D.',
    B: 'That’s ∠B itself. The angle across the figure from it is ∠D.',
  };
  beat('opp-angle', {
    learn: 'Which angle of ABCD is opposite ∠B? Tap one of the four gray angle marks at the corners, then the › arrow.',
    teach: 'Tap the gray angle mark opposite ∠B.',
    ask: 'Which angle is opposite ∠B?',
    answer: '∠D, across the figure; ∠A and ∠C are consecutive to ∠B.',
  }, async (ctx) => {
    ctx.say();
    S.arc.B.set({ color: K.text, labelColor: K.text });
    await ctx.play(S.arc.B.flash());
    // back to gray, like the other three: the direction asks for a tap on one of four gray marks
    S.arc.B.set({ color: K.muted, labelColor: K.muted });
    const w = (S.pick = CH7.pick(ctx.scene, S.q.items({ angles: ['A', 'B', 'C', 'D'] })));
    const g = await ctx.ask(w, { default: 'D' });
    say(ctx, OPP_ANGLE[g] || OPP_ANGLE.D, '∠D is opposite ∠B.');
    // the blue arc runs through the little ∠D label: the label steps aside (the caption names it)
    await ctx.play(AnimGroup([FadeOut(S.arc.D.parts.label, { runTime: 0.3 }), w.reveal('D')]));
  });

  // ================================================================== the marks, then the five special names
  const MARKS_BOX = [-6, -2.1, 6, 1.6], MARKS_BOX_N = [-1.6, -5.8, 1.6, 5.1];
  beat('marks', {
    learn: 'Three marks to know: matching arrowheads mean parallel sides, matching ticks mean equal lengths, and a small square means a right angle.',
    teach: 'Arrowheads ∥, ticks equal, square 90°.',
    ask: 'What do matching arrowheads, matching ticks and a small square mean on a figure?',
    answer: 'Arrowheads: the sides are parallel (they never meet, however far they run). Ticks: the sides have equal lengths. A small square: a right angle, 90°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, spec(ctx.narrow ? MARKS_BOX_N : MARKS_BOX, { topPx: 10, botPx: 30, maxS: 60 }));
    const w = ctx.narrow ? 1.8 : 2, sc = ctx.scene;
    // the three samples side by side; on a phone, stacked (sample i moves by OFF[i])
    const CX = [-4.2, 0.05, 4.1], OFF = CX.map((cx, i) => (ctx.narrow ? [-cx, 3.8 - 3.8 * i] : [0, 0]));
    let cur = 0;
    const P = (p) => [p[0] + OFF[cur][0], p[1] + OFF[cur][1]];
    const L = (p, q) => Line(P(p), P(q), { stroke: K.text, width: w, z: 8 });
    const sz = ctx.narrow ? 13 : 15, dy = 14 * ctx.uiScale;
    const word = (t) => Text(t, { at: P([CX[cur], -1.5]), dy, size: sz, color: K.muted, z: 20 });
    const words = [];
    const pa = [L([-5.4, -1.0], [-3.4, -0.4]), L([-5.0, 0.5], [-3.0, 1.1])];
    const pm = [CH7.par(sc, P([-5.4, -1.0]), P([-3.4, -0.4]), 1), CH7.par(sc, P([-5.0, 0.5]), P([-3.0, 1.1]), 1)];
    words.push(word('parallel'));
    cur = 1;
    const eq = [L([-0.9, 0.9], [1.1, 0.9]), L([-1.0, -1.2], [0.8, -0.33])];
    const em = [CH5.ticks(sc, P([-0.9, 0.9]), P([1.1, 0.9]), 1), CH5.ticks(sc, P([-1.0, -1.2]), P([0.8, -0.33]), 1)];
    words.push(word('equal lengths'));
    cur = 2;
    const rt = [L([3, -1], [5.2, -1]), L([3, -1], [3, 1.2])];
    const sq = AN.arc(sc, P([3, -1]), P([5.2, -1]), P([3, 1.2]), { color: K.text, rpx: ctx.narrow ? 14 : 18, right: true, width: 2, label: '' });
    words.push(word('right angle'));
    S.samples = [...pa, ...pm.flatMap((m) => m.mobs), ...eq, ...em.flatMap((m) => m.mobs), ...rt, sq, ...words];
    await ctx.play(AnimGroup([...pa.map((m) => Create(m, { runTime: 0.7 })), Write(words[0], { runTime: 0.6 })]));
    await ctx.play(AnimGroup(pm.map((m) => m.show())));
    await ctx.play(AnimGroup([...eq.map((m) => Create(m, { runTime: 0.7 })), Write(words[1], { runTime: 0.6 })]));
    await ctx.play(AnimGroup(em.map((m) => m.show())));
    await ctx.play(AnimGroup([...rt.map((m) => Create(m, { runTime: 0.7 })), Write(words[2], { runTime: 0.6 })]));
    await ctx.play(sq.show());
  });

  // ---- the gallery of five special quadrilaterals: each cell has its own group, so the row can shrink into a strip
  const LAYOUTS = {
    row: { wide: { cells: [[-10, 0], [-5, 0], [0, 0], [5, 0], [10, 0]], k: 1, box: [-12.2, -1.6, 12.2, 3.0] },
      narrow: { cells: [[-2.5, 4.2], [2.5, 4.2], [-2.5, 0], [2.5, 0], [0, -4.2]], k: 1, box: [-4.5, -5.4, 4.5, 5.6] } },
    strip: { wide: { cells: [[-6, 5.3], [-3, 5.3], [0, 5.3], [3, 5.3], [6, 5.3]], k: 0.42 },
      narrow: { cells: [[-4, 7.0], [0, 7.0], [4, 7.0], [-2, 5.3], [2, 5.3]], k: 0.36 } },
    small: { wide: { cells: [[-8, -5.9], [-4, -5.9], [0, -5.9], [4, -5.9], [8, -5.9]], k: 0.55 },
      narrow: { cells: [[-3.3, -8.9], [0, -8.9], [3.3, -8.9], [-1.65, -10.7], [1.65, -10.7]], k: 0.45 } },
  };
  const layoutOf = (ctx, name) => LAYOUTS[name][ctx.narrow ? 'narrow' : 'wide'];
  const ID4 = ['p', 'q', 'r', 's'];
  function gallery(ctx, layoutName, o = {}) {
    const L = layoutOf(ctx, layoutName), sc = ctx.scene, ui = ctx.uiScale;
    const G = { shapes: [] };
    WD.SHAPES.forEach((sh, i) => {
      const g = grp(L.cells[i], L.k);
      const poly = CH7.poly(sc, ID4.map((id, j) => ({ id, p: at(g, sh.pts[j]), name: '' })), { width: ctx.narrow ? 1.8 : 2 });
      const marks = [];
      if (o.marks !== false) {
        if (sh.id === 'para') marks.push(poly.par('pq', 1, { color: K.gold }), poly.par('sr', 1, { color: K.gold }), poly.par('ps', 2, { color: K.pink }), poly.par('qr', 2, { color: K.pink }));
        if (sh.id === 'trap') marks.push(poly.par('pq', 1, { color: K.gold }), poly.par('sr', 1, { color: K.gold }));
        if (sh.id === 'rhom' || sh.id === 'square') for (const k of ['pq', 'qr', 'rs', 'sp']) marks.push(poly.ticks(k, 1, { color: K.teal }));
        if (sh.id === 'rect' || sh.id === 'square') for (const v of ID4) marks.push(poly.mark(v, { color: K.lav, rpx: ctx.narrow ? 11 : 14, width: 2, label: '' }));
      }
      const size = o.nameSize || (ctx.narrow ? 12 : 17);
      const name = o.names === false ? null : Text(sh.name, { at: at(g, [0, -1]), valign: 'top', dy: 8 * ui, size, color: o.nameColor || K.text, z: 20 });
      G.shapes.push({ id: sh.id, g, poly, marks, name });
    });
    G.by = (id) => G.shapes.find((s) => s.id === id);
    G.showOne = (id) => {
      const s = G.by(id);
      return Succession([s.poly.show({ runTime: 0.7, lag: 0.2 }), AnimGroup(s.marks.map((m) => m.show())), ...(s.name ? [Write(s.name, { runTime: 0.6 })] : [])]);
    };
    G.mobs = () => G.shapes.flatMap((s) => [...s.poly.mobs, ...s.marks.flatMap((m) => m.mobs || [m]), s.name].filter(Boolean));
    G.relayout = (name, runTime = 1.2) => {
      const L2 = layoutOf(ctx, name);
      return AnimGroup(G.shapes.map((s, i) => tweenTo(s.g, { c: L2.cells[i], k: L2.k }, runTime)));
    };
    return G;
  }
  const rowSpec = (ctx) => spec(layoutOf(ctx, 'row').box, { botPx: 34, maxS: 70 });
  // on a laptop the shapes shown so far sit centered in the row; the next one takes its place at the right
  // (on a phone: two to a row, three rows, each row centered, so the shapes stay large enough for their marks)
  function grow(ctx, n) {
    const sh = S.gal.shapes;
    const pos = (i) => {
      if (!ctx.narrow) return [(i - (n - 1) / 2) * 5, 0];
      const row = Math.floor(i / 2), m = Math.min(2, n - 2 * row), j = i - 2 * row;
      return [(j - (m - 1) / 2) * 5, 4.2 - 4.2 * row];
    };
    sh[n - 1].g.c = pos(n - 1);
    const moves = sh.slice(0, n - 1).map((s, i) => [s, pos(i)]).filter(([s, p]) => Math.hypot(s.g.c[0] - p[0], s.g.c[1] - p[1]) > 1e-6);
    return moves.length ? AnimGroup(moves.map(([s, p]) => tweenTo(s.g, { c: p }, 0.8))) : null;
  }
  async function addShape(ctx, id, n) {
    const a = grow(ctx, n);
    if (a) await ctx.play(a);
    await ctx.play(S.gal.showOne(id));
  }

  beat('parallelogram', {
    learn: 'Some quadrilaterals get special names. If both pairs of opposite sides are parallel, it is a *parallelogram*: a figure made of parallel lines.',
    teach: 'Parallelogram: two pairs of sides ∥.',
    ask: 'What is a parallelogram?',
    answer: 'A quadrilateral whose two pairs of opposite sides are both parallel.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, rowSpec(ctx));
    S.gal = gallery(ctx, 'row');
    await addShape(ctx, 'para', 1);
  });

  beat('trapezoid', {
    learn: 'If exactly one pair of opposite sides is parallel, it is a *trapezoid*. “Exactly one” leaves out the parallelogram, which has two pairs.',
    teach: 'Trapezoid: exactly one pair ∥.',
    ask: 'What is a trapezoid? Is a parallelogram a trapezoid?',
    answer: 'A quadrilateral with exactly one pair of parallel sides. A parallelogram has two pairs, so it is not a trapezoid.',
  }, async (ctx) => {
    ctx.say();
    await addShape(ctx, 'trap', 2);
    // the other two sides, run on as gray dashed lines, meet above it: they are not parallel
    const P = S.gal.by('trap').poly, apex = P.meet('p', 's', 'q', 'r');
    S.trapExt = [Line(P.pt('s'), apex(), { stroke: K.muted, width: 1.5, dash: '5 5', z: 5 }), Line(P.pt('r'), apex(), { stroke: K.muted, width: 1.5, dash: '5 5', z: 5 })];
    await ctx.play(AnimGroup(S.trapExt.map((m) => Create(m, { runTime: 0.9 }))));
  });

  beat('rhombus', {
    learn: 'If all four sides are equal, it is a *rhombus*. We also call it *equilateral*, “equal-sided,” the same word we use for triangles.',
    teach: 'Rhombus: all four sides equal.',
    ask: 'What is a rhombus?',
    answer: 'A quadrilateral whose four sides are all equal: an equilateral quadrilateral.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.trapExt, 0.4);
    await addShape(ctx, 'rhom', 3);
  });

  beat('rectangle', {
    learn: 'If all four angles are equal, shown by matching arcs, it is a *rectangle*. We also call it *equiangular*, “equal-angled.”',
    teach: 'Rectangle: all four angles equal.',
    ask: 'What is a rectangle?',
    answer: 'A quadrilateral whose four angles are all equal: an equiangular quadrilateral.',
  }, async (ctx) => {
    ctx.say();
    await addShape(ctx, 'rect', 4);
  });

  beat('square', {
    learn: 'If its sides are all equal and its angles are all equal, both at once, it is a *square*. Each name says exactly what the shape must have.',
    teach: 'Square: equilateral and equiangular.',
    ask: 'What is a square?',
    answer: 'A quadrilateral that is both equilateral and equiangular: all four sides equal and all four angles equal.',
  }, async (ctx) => {
    ctx.say();
    await addShape(ctx, 'square', 5);
  });

  // ---- 20. name-it: arrowheads on one pair, ticks on the other
  const NAME_IT = {
    trap: 'Yes. Only the top and bottom are marked parallel. Ticks only say the slanted sides are equal; they lean together, so not parallel.',
    para: 'Ticks only say equal, never parallel. These slanted sides lean together: extended, they meet. One parallel pair: a trapezoid.',
    rhom: 'A rhombus needs all four sides equal; here only the two slanted sides are marked equal. One parallel pair: a trapezoid.',
  };
  const NAME_ITEMS = [{ id: 'para', text: 'Parallelogram' }, { id: 'trap', text: 'Trapezoid' }, { id: 'rhom', text: 'Rhombus' }];
  const MK_C = [0, -0.9];
  const nameSpec = (ctx, ins) => spec(ctx.narrow ? [-5.3, -2.6, 5.3, 7.6] : [-7.4, -2.6, 7.4, 5.9], { ins, maxS: 70 });
  beat('name-it', {
    learn: 'This one has arrowheads on one pair of sides and ticks on the other pair. Which name fits it? Tap a name in the boxes below.',
    teach: 'Tap the name box that fits the marks.',
    ask: 'Which special name fits a quadrilateral with one pair of sides marked parallel and the other pair marked equal?',
    answer: 'Trapezoid: only the top and bottom are marked parallel. The ticks only say the slanted sides are equal; they are drawn leaning together, and extended they meet, so they are not parallel.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, NAME_ITEMS));
    const names = S.gal.shapes.map((s) => s.name);
    // in the small strip the marks would swamp the shapes: only the outlines and names stay, as a reminder
    const galMarks = live(S.gal.shapes.flatMap((s) => s.marks.flatMap((m) => m.mobs || [m])));
    await ctx.play(AnimGroup([FadeOut(galMarks, { runTime: 0.6 }), S.gal.relayout('strip'), cam(ctx, nameSpec(ctx, { bottom: w.inset().bottom }), { runTime: 1.2 }), Transform(names, { color: K.muted, size: ctx.narrow ? 11 : 12 }, { runTime: 1.2 })]));
    const g = grp(MK_C);
    const P = (S.mk = CH7.poly(ctx.scene, verts(g, WD.MARKED, ['w', 'x', 'y', 'z']), { width: ctx.narrow ? 1.8 : 2 }));
    const marks = [P.par('wx', 1, { color: K.gold }), P.par('zy', 1, { color: K.gold }), P.ticks('wz', 2, { color: K.pink }), P.ticks('xy', 2, { color: K.pink })];
    await ctx.play(P.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup(marks.map((m) => m.show())));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'trap' });
    say(ctx, NAME_IT[pick] || NAME_IT.trap, 'Ticks mean equal, not parallel.');
    await ctx.play(w.reveal('trap'));
    const apex = P.meet('w', 'z', 'x', 'y')();
    S.mkExt = [Line(P.pt('z'), apex, { stroke: K.muted, width: 1.5, dash: '5 5', z: 5 }), Line(P.pt('y'), apex, { stroke: K.muted, width: 1.5, dash: '5 5', z: 5 })];
    await ctx.play(AnimGroup(S.mkExt.map((m) => Create(m, { runTime: 1 }))));
  });

  // ================================================================== the angles: 360°
  const TRI_BOX = [-3.3, -3.9, 3.5, 2.7];
  beat('triangle-sum', {
    learn: 'Now the angles. Recall the Triangle Angle Sum Theorem: the three angles of any triangle add up to 180°, a straight angle.',
    teach: 'A triangle’s angles add up to 180°.',
    ask: 'What do the three angles of a triangle add up to?',
    answer: '180°: placed side by side, they fill a straight angle (the Triangle Angle Sum Theorem).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, spec(TRI_BOX, { topPx: 10, botPx: 30, maxS: 70 }));
    const [P0, P1, P2] = WD.TRI;
    const t = CH7.poly(ctx.scene, [{ id: 'u', p: P0, name: '' }, { id: 'v', p: P1, name: '' }, { id: 'x', p: P2, name: '' }], { width: ctx.narrow ? 1.8 : 2 });
    const cols = [K.gold, K.pink, K.teal];
    const arcs = ['u', 'v', 'x'].map((id, i) => t.mark(id, { color: cols[i], rpx: ctx.narrow ? 22 : 28, fill: 0.2, width: 2.5, label: '' }));
    await ctx.play(t.show());
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.3 }));
    // copies of the three angles slide to one point on a gray line: gold, then teal (turned over), then pink fill 180°
    const base = [0.3, -3.1];
    const gray = Line([-3.0, base[1]], [3.4, base[1]], { stroke: K.muted, width: 1.5, z: 4 });
    await ctx.play(Create(gray, { runTime: 0.7 }));
    const H = FIG.heading, a0 = FIG.angleAt(P0, P1, P2), a1 = FIG.angleAt(P1, P0, P2), a2 = FIG.angleAt(P2, P0, P1);
    const r = 0.95;
    const plan = [
      { V: P0, h0: 0, sw: a0, to: 0, color: K.gold },
      { V: P2, h0: H(P2, P0), sw: a2, to: a0 - 360, color: K.teal },
      { V: P1, h0: H(P1, P2), sw: a1, to: a0 + a2, color: K.pink },
    ];
    const wedges = plan.map((p) => new PathMob(FIG.wedge(p.V, r, p.h0, p.sw), { closed: true, stroke: p.color, width: 2, z: 9, style: { fill: p.color, fillOpacity: 0.3 } }));
    ctx.scene.add(...wedges);
    const slide = (i) => new Anim({ runTime: 1.1 }, {
      update: (a) => { const p = plan[i]; wedges[i].pts = FIG.wedge([lerp(p.V[0], base[0], a), lerp(p.V[1], base[1], a)], r, lerp(p.h0, p.to, a), p.sw); },
      finish: () => { const p = plan[i]; wedges[i].pts = FIG.wedge(base, r, p.to, p.sw); },
    });
    await ctx.play(LaggedStart([0, 1, 2].map(slide), { lagRatio: 0.45 }));
    const lab = new Label(deg('180'), { at: base, dy: 22 * ctx.uiScale, size: ctx.narrow ? 17 : 20, color: K.text, z: 20 });
    await ctx.play(Write(lab, { runTime: 0.6 }));
  });

  // ---- 22. sum-guess
  const SUM_ITEMS = [{ id: 'd180', text: '180°' }, { id: 'd270', text: '270°' }, { id: 'd360', text: '360°' }, { id: 'dep', text: 'It depends on the shape' }];
  const SUM_SAY = {
    d360: 'Yes, 360°. Here the four angles measure about 69°, 74°, 92° and 125°, and together they make 360°.',
    d180: '180° is a triangle’s total. A quadrilateral has a fourth corner: here its four angles add up to 360°.',
    d270: 'Add up the four readings: they make 360°, not 270°. Next, see whether other shapes do the same.',
    dep: 'A fair guess: each angle does change with the shape. The total may not. Here it’s 360°; next, reshape it and watch.',
  };
  const readoutRows = (sh) => [
    ...['A', 'B', 'C', 'D'].map((v) => ({ id: v, label: mA(v), value: () => sh.poly.angle(v), unit: '°', color: AC[v] })),
    { id: 'sum', label: '\\text{sum}', sum: ['A', 'B', 'C', 'D'], unit: '°', total: 360 },
  ];
  const sumSpec = (ctx, ins) => spec([-4.4, -2.9, 4.2, 2.9], { topPx: 30, botPx: 30, ins, maxS: 70 });
  beat('sum-guess', {
    learn: 'What do the four angles of a quadrilateral add up to? Tap 180°, 270°, 360° or It depends on the shape in the boxes below.',
    teach: 'Tap 180°, 270°, 360° or It depends below.',
    ask: 'What do the four angles of a quadrilateral add up to?',
    answer: '360°. In ABCD the angles measure about 69°, 74°, 92° and 125°, which add up to 360°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, SUM_ITEMS));
    camNow(ctx, sumSpec(ctx, { bottom: w.inset().bottom }));
    const sh = (S.shape = CH7.shape(ctx.scene, WD.ABCD, { mode: 'free', bounds: [-4.8, -3.4, 4.8, 3.4], minSide: 1.2, minAngle: 20, poly: { width: ctx.narrow ? 1.8 : 2, size: ctx.narrow ? 16 : 19, nameGap: ctx.narrow ? 10 : 14 } }));
    S.sarc = {};
    for (const v of ['A', 'B', 'C', 'D']) S.sarc[v] = sh.poly.mark(v, { color: K.muted, rpx: ctx.narrow ? 24 : 30, width: 2.5, fill: 0, label: '' });
    await ctx.play(sh.poly.show());
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((v) => S.sarc[v].show()), { lagRatio: 0.3 }));
    S.qm = new Label('?', { at: sh.poly.centroid(), size: ctx.narrow ? 26 : 32, color: K.muted, z: 20 });
    await ctx.play(Write(S.qm, { runTime: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd360' });
    say(ctx, SUM_SAY[g] || SUM_SAY.d360, 'Here the angles add up to 360°.');
    await ctx.play(w.reveal('d360'));
    for (const v of ['A', 'B', 'C', 'D']) S.sarc[v].set({ color: AC[v], fill: 0.18 });
    const R = (S.read = CH7.readout(ctx.scene, readoutRows(sh)));
    await ctx.play(AnimGroup([FadeOut(S.qm, { runTime: 0.4 }), LaggedStart(['A', 'B', 'C', 'D'].map((v) => S.sarc[v].flash()), { lagRatio: 0.2 })]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, sumSpec(ctx, merge(R.inset(), { bottom: w.inset().bottom })), { runTime: 0.8 })]));
  });

  // ---- 23. sum-explore
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  beat('sum-explore', {
    learn: 'Drag the white dots at the corners to reshape ABCD. Each angle changes, but keep an eye on the sum under the four angles.',
    teach: 'Drag the white dots at the corners of ABCD.',
    ask: 'What happens to the four angles, and to their sum, as the shape changes?',
    answer: 'Each angle changes, but the sum stays 360° for every shape.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.shape, R = S.read;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const count = () => `corners moved: ${Math.min(2, sh.moved())} of 2`;
    S.counter = T(count(), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    S.counter.addUpdater((m) => { m.setContent(count()); });
    await ctx.play(AnimGroup([FadeIn(S.counter, { runTime: 0.5 }), cam(ctx, sumSpec(ctx, merge(R.inset(), counterIns(ctx))), { runTime: 0.7 })]));
    // the white handles: the hit areas at once, the dots fade in
    for (const Hd of sh.handles) ctx.scene.add(Hd.hit, Hd.ring);
    await ctx.play(AnimGroup(sh.handles.map((Hd) => FadeIn(Hd.dot, { runTime: 0.5 }))));
    let told = false;
    sh.on(() => {
      ctx.store.state = sh.draft;
      if (!told && sh.moved() >= 2) { told = true; say(ctx, 'Every shape you made gave 360°. Next: why it has to be 360°, for every quadrilateral.', 'Always 360°.'); }
      ctx.poke();
    });
    if (ctx.rebuilding) { if (ctx.store.state) sh.setDraft(ctx.store.state); sh.lock(); return; }
    await ctx.explore({ done: () => sh.moved() >= 2, progress: () => sh.moved() });
    sh.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ---- 24. diagonal
  const proofSpec = (ctx, ins) => spec([-4.4, -2.9, 4.2, 2.9], { topPx: 30, botPx: 30, ins, maxS: 70 });
  beat('diagonal', {
    learn: 'Why always 360°? Draw the *diagonal* AC: as with polygons, it joins two corners that aren’t neighbors. It cuts ABCD into two triangles.',
    teach: 'Diagonal AC: two triangles.',
    ask: 'What is a diagonal, and what does diagonal AC do to ABCD?',
    answer: 'A segment joining two vertices that are not next to each other. AC cuts ABCD into two triangles, △ABC and △ACD.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.shape;
    sh.lock();
    await ctx.play(AnimGroup([S.read.hide(), FadeOut(live(S.counter), { runTime: 0.5 })]));
    await ctx.play(AnimGroup([sh.reset({ runTime: 1 }), cam(ctx, proofSpec(ctx, topIns(ctx, 2)), { runTime: 1 })]));
    S.ac = sh.poly.seg('A', 'C', { color: K.violet, width: 2.5 });
    await ctx.play(Create(S.ac.line, { runTime: 0.9 }));
  });

  // ---- 25. split: ∠A into ∠1 and ∠2, ∠C into ∠3 and ∠4
  beat('split', {
    learn: 'The diagonal splits ∠A into two smaller angles, ∠1 and ∠2, and splits ∠C into ∠3 and ∠4. The numbers are short names for the pieces.',
    teach: 'AC splits ∠A and ∠C in two.',
    ask: 'Which angles does diagonal AC split, and into what?',
    answer: '∠A into ∠1 (in △ABC) and ∠2 (in △ACD); ∠C into ∠3 (in △ABC) and ∠4 (in △ACD).',
  }, async (ctx) => {
    ctx.say();
    const P = S.shape.poly, n = ctx.narrow, sz = n ? 14 : 16;
    const o = (label, rpx) => ({ color: K.text, rpx, width: 2, fill: 0.1, label, size: sz, labelGap: 5 });
    S.part = {
      1: P.markAt('A', 'B', 'C', o('1', n ? 30 : 38)), 2: P.markAt('A', 'C', 'D', o('2', n ? 38 : 48)),
      3: P.markAt('C', 'A', 'B', o('3', n ? 30 : 38)), 4: P.markAt('C', 'D', 'A', o('4', n ? 38 : 48)),
    };
    await ctx.play(AnimGroup([S.sarc.A.hide(), S.sarc.C.hide()]));
    await ctx.play(LaggedStart([1, 2, 3, 4].map((k) => S.part[k].show()), { lagRatio: 0.4 }));
  });

  // ---- 26. two-triangles
  const EQ1 = `${mA('1')} + ${angTex('B')} + ${mA('3')} = ${deg('180')}`;
  const EQ2 = `${mA('2')} + ${angTex('D')} + ${mA('4')} = ${deg('180')}`;
  beat('two-triangles', {
    learn: 'Each triangle’s angles add up to 180°: ∡1 + ∡B + ∡3 = 180° and ∡2 + ∡D + ∡4 = 180°. Together, these six angles make 360°.',
    teach: 'Two triangles: 180° + 180° = 360°.',
    ask: 'What do the angles of the two triangles add up to?',
    answer: 'In △ABC, ∡1 + ∡B + ∡3 = 180°; in △ACD, ∡2 + ∡D + ∡4 = 180°. All six add up to 360°.',
  }, async (ctx) => {
    ctx.say();
    const P = S.shape.poly;
    const s1 = P.shade('ABC', { color: K.text, opacity: 0.12 }), s2 = P.shade('ACD', { color: K.text, opacity: 0.12 });
    S.rows = [topLine(ctx, 0, EQ1), topLine(ctx, 1, EQ2)];
    await ctx.play(s1.show());
    await ctx.play(AnimGroup([Write(S.rows[0], { runTime: 1 }), ...[1, 3].map((k) => S.part[k].flash()), S.sarc.B.flash()]));
    await ctx.play(AnimGroup([s1.hide(), s2.show()]));
    await ctx.play(AnimGroup([Write(S.rows[1], { runTime: 1 }), ...[2, 4].map((k) => S.part[k].flash()), S.sarc.D.flash()]));
    await ctx.play(s2.hide());
  });

  // ---- 27. pieces
  const PIECES = `${mA('1')} + ${mA('2')} = ${angTex('A')},\\quad ${mA('3')} + ${mA('4')} = ${angTex('C')}`;
  const TOTAL = `${angTex('A')} + ${angTex('B')} + ${angTex('C')} + ${angTex('D')} = ${deg('360')}`;
  beat('pieces', {
    learn: 'And the six angles fill exactly the four corners: ∡1 + ∡2 = ∡A and ∡3 + ∡4 = ∡C, by the Betweenness of Rays Theorem.',
    teach: '∡1 + ∡2 = ∡A, ∡3 + ∡4 = ∡C.',
    ask: 'Why do the six angles of the two triangles make exactly the four angles of ABCD?',
    answer: 'By the Betweenness of Rays Theorem, ∡1 + ∡2 = ∡A and ∡3 + ∡4 = ∡C; ∠B and ∠D are already corners of ABCD. So ∡A + ∡B + ∡C + ∡D = 360°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([...[1, 2].map((k) => S.part[k].flash()), ...[3, 4].map((k) => S.part[k].flash())]));
    await ctx.play(AnimGroup([...[1, 2, 3, 4].map((k) => S.part[k].hide()), S.sarc.A.show(), S.sarc.C.show(), FadeOut(S.rows, { runTime: 0.6 })]));
    S.rows = [topLine(ctx, 0, PIECES), topLine(ctx, 1, TOTAL)];
    await ctx.play(Write(S.rows[0], { runTime: 1.2 }));
    await ctx.play(Write(S.rows[1], { runTime: 1.2 }));
    await ctx.play(Indicate(S.rows[1], { scale: 1.12 }));
  });

  // ---- 28. proof: the table and the theorem's card
  const g2 = (a, b) => `\\begin{aligned}&${a}\\\\&${b}\\end{aligned}`;
  const PROOF_ROWS = () => [
    { id: 'p1', s: '\\text{ABCD is a quadrilateral.}', r: 'Given' },
    { id: 'p2', s: `\\text{Draw }${vi('\\overline{\\mathrm{AC}}')}.`, r: 'Two points determine a line' },
    { id: 'p3', s: g2(EQ1, EQ2), r: 'Triangle Angle Sum Theorem' },
    { id: 'p4', s: g2(`${mA('1')} + ${angTex('B')} + ${mA('3')}`, `{}+${mA('2')} + ${angTex('D')} + ${mA('4')} = ${deg('360')}`), r: 'Addition (step 3)' },
    { id: 'p5', s: g2(`${mA('1')} + ${mA('2')} = ${angTex('A')}`, `${mA('3')} + ${mA('4')} = ${angTex('C')}`), r: 'Betweenness of Rays Theorem' },
    { id: 'p6', s: TOTAL, r: 'Substitution (steps 4 and 5)' },
  ];
  const THEOREM = { name: 'Quadrilateral Angle Sum Theorem', text: 'The sum of the measures of the angles of a quadrilateral is $360^\\circ$.' };
  beat('proof', {
    learn: 'Each step with its reason: that’s a proof. It’s the *Quadrilateral Angle Sum Theorem*: the four angles add up to 360°.',
    teach: 'Quadrilateral Angle Sum Theorem: 360°.',
    ask: 'Give the steps of the proof, with a reason for each.',
    answer: '1 ABCD is a quadrilateral (given). 2 Draw AC (two points determine a line). 3 ∡1 + ∡B + ∡3 = 180°, ∡2 + ∡D + ∡4 = 180° (Triangle Angle Sum Theorem). 4 The six add up to 360° (addition). 5 ∡1 + ∡2 = ∡A, ∡3 + ∡4 = ∡C (Betweenness of Rays Theorem). 6 ∡A + ∡B + ∡C + ∡D = 360° (substitution).',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    await fadeAway(ctx, S.rows, 0.5);
    if (n) await wipe(ctx, 0.5); // a phone has no room beside the table: the figure goes and the table takes the stage
    await cardFonts();
    const C = (S.card = CH7.card(ctx.scene, THEOREM));
    const keep = ctx.scene.baseInsets;
    ctx.scene.baseInsets = Object.assign({}, keep, { top: keep.top + C.inset().top });
    const p = (S.proof = W.proof(ctx.scene, PROOF_ROWS(), n ? { place: 'top', size: 15 } : { place: 'left', width: Math.round(0.54 * ctx.size.w), size: 15 }));
    ctx.scene.baseInsets = keep;
    if (!n) {
      await ctx.play(cam(ctx, proofSpec(ctx, merge({ top: C.inset().top }, { left: p.inset().left })), { runTime: 0.9 }));
      // steps 3 to 5 speak of ∠1 to ∠4: their small numbered arcs come back beside the gold arc at A and the teal one at C
      await ctx.play(LaggedStart([1, 2, 3, 4].map((k) => S.part[k].show()), { lagRatio: 0.3 }));
    }
    await ctx.play(p.show());
    await ctx.play(C.show());
  });

  // ================================================================== the confession: a dented quadrilateral
  const DENT_REL = WD.DENT;
  beat('confess', {
    learn: 'I have to confess: “a diagonal cuts it into two triangles” isn’t always true. In this dented ABCD, diagonal AC runs outside the figure.',
    teach: 'Here diagonal AC runs outside.',
    ask: 'Does a diagonal always cut a quadrilateral into two triangles?',
    answer: 'No. In a dented quadrilateral one diagonal (here AC) runs outside the figure.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, spec([-4.4, -3.4, 4.4, 3.4], { topPx: 26, botPx: 34, maxS: 70 }));
    const g = (S.dg = grp([0, 0]));
    const P = (S.dent = polyOf(ctx, g, DENT_REL));
    await ctx.play(P.show());
    S.dac = P.seg('A', 'C', { color: K.violet, width: 2.5, dash: '7 6' });
    await ctx.play(Create(S.dac.line, { runTime: 1 }));
    const y = -2.5 - 0.45, x0 = -3.3, x1 = 3.3;
    const br = new PathMob([[x0, y + 0.18], [x0, y], [x1, y], [x1, y + 0.18]], { stroke: K.muted, width: 1.5, z: 6 });
    const word = Text('outside the figure', { at: [0, y], dy: 14 * ctx.uiScale, size: ctx.narrow ? 14 : 16, color: K.muted, z: 20 });
    S.outside = [br, word];
    await ctx.play(AnimGroup([Create(br, { runTime: 0.7 }), Write(word, { runTime: 0.7 })]));
  });

  // ---- 30. convex: the two kinds side by side
  const CV = {
    wide: { dent: [-5, 0.1], conv: [5, 0.1], k: 0.8, box: [-9, -3.0, 9, 3.3] },
    narrow: { dent: [0, 4.1], conv: [0, -3.6], k: 0.8, box: [-4.3, -6.3, 4.3, 7.0] },
  };
  const cvOf = (ctx) => CV[ctx.narrow ? 'narrow' : 'wide'];
  const cvSpec = (ctx, extra = {}) => spec(cvOf(ctx).box, Object.assign({ topPx: 24, botPx: 40, maxS: 60 }, extra));
  beat('convex', {
    learn: 'As in the lesson on polygons, a quadrilateral with a dent is *concave*: it caves in. One with no dent at all is *convex*.',
    teach: 'Concave (dented) or convex.',
    ask: 'What is the difference between a concave and a convex quadrilateral?',
    answer: 'A concave quadrilateral has a dent (it caves in); a convex one has none.',
  }, async (ctx) => {
    ctx.say();
    const c = cvOf(ctx);
    await fadeAway(ctx, [S.outside, S.dac.line], 0.5);
    await ctx.play(AnimGroup([tweenTo(S.dg, { c: c.dent, k: c.k }, 1.1), cam(ctx, cvSpec(ctx), { runTime: 1.1 })]));
    const g = (S.cg = grp(c.conv, c.k));
    const P = (S.conv = polyOf(ctx, g, WD.ABCD));
    await ctx.play(P.show());
    const sz = ctx.narrow ? 15 : 17, dy = (ctx.narrow ? 12 : 16) * ctx.uiScale;
    S.words = [
      Text('concave', { at: () => [S.dg.c[0], S.dg.c[1] - 2.6 * S.dg.k], valign: 'top', dy, size: sz, color: K.text, z: 20 }),
      Text('convex', { at: () => [S.cg.c[0], S.cg.c[1] - 2.7 * S.cg.k], valign: 'top', dy, size: sz, color: K.text, z: 20 }),
    ];
    await ctx.play(LaggedStart(S.words.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  // ---- 31. side-lines: the test
  const sideLines = (ctx, P, g, relBox, ids) => ids.map(([a, b]) => {
    const box = [g.c[0] + g.k * relBox[0], g.c[1] + g.k * relBox[1], g.c[0] + g.k * relBox[2], g.c[1] + g.k * relBox[3]];
    const seg = G.clipLine(P.pt(a), P.pt(b), box);
    return seg ? Line(seg[0], seg[1], { stroke: K.muted, width: 1.4, dash: '6 5', z: 4 }) : null;
  }).filter(Boolean);
  const QSIDES = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']];
  beat('side-lines', {
    learn: 'The test: stretch each side into a long line. Two of those lines cut through the dented one; none cuts through the convex one.',
    teach: 'Extended sides cut a concave one.',
    ask: 'How can you tell a convex quadrilateral from a concave one?',
    answer: 'Stretch every side into a line. If some line cuts through the figure, it is concave; if none does, it is convex.',
  }, async (ctx) => {
    ctx.say();
    const dl = sideLines(ctx, S.dent, S.dg, [-4.8, -3.3, 4.8, 3.9], QSIDES), cl = sideLines(ctx, S.conv, S.cg, [-5.2, -3.6, 5.2, 3.6], QSIDES);
    S.lines = [...dl, ...cl];
    // the long lines would run across the letters: the names step aside while the lines are up
    S.vnames = [S.dent, S.conv].flatMap((P) => ['A', 'B', 'C', 'D'].map((v) => P._vertex(v).nameMob));
    await ctx.play(FadeOut(S.vnames, { runTime: 0.4 }));
    await ctx.play(LaggedStart(S.lines.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.15 }));
    // the two lines along the dent's sides run on through the figure: they brighten but stay dashed, and the dented
    // figure's own sides thicken, so its outline stays readable among the lines
    const cut = [dl[0], dl[1]];
    for (const m of cut) m.set({ stroke: K.text, width: 1.6 });
    for (const k of QSIDES) S.dent.side(k.join('')).set({ width: 3 });
    await ctx.play(AnimGroup(cut.map((m) => ShowPassingFlash(m, { color: K.text, strokeWidth: 5, runTime: 1.2, width: 0.4 }))));
  });

  // ---- 32. assume-convex
  beat('assume-convex', {
    learn: 'All five special shapes are convex. In a convex one both diagonals run inside, so the proof works. From now on, quadrilaterals are convex.',
    teach: 'From now on: convex, unless we say so.',
    ask: 'Why may we assume quadrilaterals are convex from now on?',
    answer: 'All the specially named quadrilaterals are convex, and in a convex quadrilateral both diagonals lie inside it, so a diagonal really does cut it into two triangles.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.lines, 0.5);
    for (const k of QSIDES) S.dent.side(k.join('')).set({ color: '#555555', width: ctx.narrow ? 1.8 : 2 });
    for (const v of ['A', 'B', 'C', 'D']) S.dent._vertex(v).nameMob.color = '#666666';
    S.words[0].color = '#666666';
    await ctx.play(FadeIn(S.vnames, { runTime: 0.5 }));
    const gal = (S.small = gallery(ctx, 'small', { marks: false, names: false }));
    const box = cvOf(ctx).box, low = layoutOf(ctx, 'small').cells.reduce((m, c) => Math.min(m, c[1]), 0) - 1.2;
    await ctx.play(cam(ctx, spec([box[0], low, box[2], box[3]], { topPx: 24, botPx: 10, maxS: 60 }), { runTime: 0.9 }));
    const d1 = S.conv.seg('A', 'C', { color: K.violet, width: 2.5 }), d2 = S.conv.seg('B', 'D', { color: K.text, width: 2 });
    await ctx.play(LaggedStart([Create(d1.line, { runTime: 0.8 }), Create(d2.line, { runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(gal.shapes.map((s) => s.poly.show({ runTime: 0.5, lag: 0.1 })), { lagRatio: 0.25 }));
  });

  // ================================================================== the Rectangle Corollary
  const RECT_SPEC = (ctx, ins) => spec([-3.6, -2.4, 3.6, 2.4], { topPx: 10, botPx: 10, ins, maxS: 60 });
  const RECT_ITEMS = [{ id: 'd45', text: '45°' }, { id: 'd90', text: '90°' }, { id: 'd120', text: '120°' }, { id: 'dep', text: 'It depends on the rectangle' }];
  const RECT_SAY = {
    d90: 'Yes. Four equal angles share 360°, so each is 360° ÷ 4 = 90°: a right angle.',
    dep: 'Rectangles come long or short, but their four angles are equal and add up to 360°. So each is 360° ÷ 4 = 90°, in every rectangle.',
    d45: 'Four angles of 45° make only 180°. The four equal angles share 360°, so each is 360° ÷ 4 = 90°.',
    d120: 'Four angles of 120° make 480°, too much. The four equal angles share 360°, so each is 360° ÷ 4 = 90°.',
  };
  const rectAll = (P, ctx, color, ids = ['A', 'B', 'C', 'D']) => ids.map((v) => P.mark(v, { color, rpx: ctx.narrow ? 20 : 26, width: 2.5, label: '' }));
  beat('rect-guess', {
    learn: 'A rectangle’s four angles are all equal, and together they make 360°. How big is each one? Tap a size in the boxes below.',
    teach: 'Tap 45°, 90°, 120° or It depends below.',
    ask: 'How big is each angle of a rectangle?',
    answer: '90°: four equal angles share 360°, and 360° ÷ 4 = 90°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    await cardFonts();
    // the theorem's card stays at the top as a reminder, at full size so it can be read
    const C = (S.thm = CH7.card(ctx.scene, THEOREM));
    const w = (S.opts = options(ctx, RECT_ITEMS));
    camNow(ctx, RECT_SPEC(ctx, merge(C.inset(), { bottom: w.inset().bottom })));
    const P = (S.rect = polyOf(ctx, grp([0, 0]), WD.RECT, { names: false }));
    S.rarcs = rectAll(P, ctx, K.lav);
    await ctx.play(AnimGroup([P.show(), C.show()]));
    await ctx.play(LaggedStart(S.rarcs.map((a) => a.show()), { lagRatio: 0.25 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd90' });
    say(ctx, RECT_SAY[g] || RECT_SAY.d90, 'Each angle: 360° ÷ 4 = 90°.');
    await ctx.play(w.reveal('d90'));
    S.div = new Label(`${deg('360')} \\div 4 = ${deg('90')}`, { at: [0, 0], size: ctx.narrow ? 18 : 22, color: K.text, z: 20 });
    await ctx.play(Write(S.div, { runTime: 0.9 }));
    S.rsq = ['A', 'B', 'C', 'D'].map((v) => P.right(v, { color: K.text, rpx: ctx.narrow ? 14 : 18, width: 2, label: '' }));
    await ctx.play(AnimGroup([...S.rarcs.map((a) => a.hide()), ...S.rsq.map((m) => m.show())]));
  });

  const COROLLARY = { name: 'Rectangle Corollary', text: 'Each angle of a rectangle is a right angle.' };
  beat('corollary', {
    learn: 'A result that follows quickly from a theorem is a *corollary*. The Rectangle Corollary: each angle of a rectangle is a right angle.',
    teach: 'Rectangle Corollary: four right angles.',
    ask: 'What is a corollary, and what does the Rectangle Corollary say?',
    answer: 'A result that follows quickly from a theorem. The Rectangle Corollary: each angle of a rectangle is a right angle (it follows from the Quadrilateral Angle Sum Theorem).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    await cardFonts();
    const C2 = (S.cor = CH7.card(ctx.scene, Object.assign({ place: 'bottom' }, COROLLARY)));
    await ctx.play(cam(ctx, RECT_SPEC(ctx, merge(S.thm.inset(), C2.inset())), { runTime: 0.8 }));
    await ctx.play(C2.show());
  });

  // ================================================================== your turn: BOLT
  const BOLT_SPEC = (ctx, ins) => spec([-4.3, -1.9, 6.0, 1.9], { topPx: 26, botPx: 26, ins, maxS: 60 });
  const YT_ITEMS = [{ id: 'rect', text: 'Rectangle' }, { id: 'square', text: 'Square' }, { id: 'rhom', text: 'Rhombus' }];
  const YT_SAY = {
    rect: 'Yes: equal angles make BOLT a rectangle, by definition. And by the Rectangle Corollary, each of its angles is 90°.',
    square: 'Tempting, but no. A square also needs four equal sides, and nothing tells us BOLT’s sides are equal. Next: why that matters.',
    rhom: 'A rhombus is about sides: all four equal. What we know about BOLT is about angles: all four equal. That makes it a rectangle.',
  };
  const BOLT_EQ = `${mA('B')} = ${mA('O')} = ${mA('L')} = ${mA('T')}`;
  beat('your-turn', {
    learn: 'Your turn. In quadrilateral BOLT, all four angles are equal. Which name must BOLT have? Tap a name in the boxes below.',
    teach: 'Tap Rectangle, Square or Rhombus below.',
    ask: 'In quadrilateral BOLT, ∡B = ∡O = ∡L = ∡T. What kind of quadrilateral is it, and what are its angles?',
    answer: 'A rectangle (all angles equal is the definition), so by the Rectangle Corollary each angle is 90°. It need not be a square: nothing says its sides are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, YT_ITEMS, { markWrong: true }));
    S.boltEq = topLine(ctx, 0, BOLT_EQ);
    camNow(ctx, BOLT_SPEC(ctx, merge(topIns(ctx, 1), { bottom: w.inset().bottom })));
    const g = (S.bg = grp([0, 0]));
    const P = (S.bolt = polyOf(ctx, g, WD.BOLT));
    S.barcs = rectAll(P, ctx, K.lav, ['B', 'O', 'L', 'T']);
    await ctx.play(P.show());
    await ctx.play(LaggedStart(S.barcs.map((a) => a.show()), { lagRatio: 0.25 }));
    await ctx.play(Write(S.boltEq, { runTime: 0.9 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'rect' });
    say(ctx, YT_SAY[pick] || YT_SAY.rect, 'BOLT is a rectangle: four 90° angles.');
    await ctx.play(w.reveal('rect'));
    S.bsq = ['B', 'O', 'L', 'T'].map((v) => P.right(v, { color: K.text, rpx: ctx.narrow ? 14 : 18, width: 2, label: '' }));
    await ctx.play(AnimGroup([...S.barcs.map((a) => a.hide()), ...S.bsq.map((m) => m.show())]));
  });

  beat('your-turn-why', {
    learn: 'Equal angles say nothing about the sides: BOLT can stretch long or shrink into a square. A square is one special rectangle.',
    teach: 'Equal angles don’t make equal sides.',
    ask: 'Why must BOLT be a rectangle but not necessarily a square?',
    answer: 'Four equal angles fix the angles at 90° but not the lengths: BOLT can be long and thin or, as one special case, a square.',
  }, async (ctx) => {
    ctx.say();
    const P = S.bolt;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, BOLT_SPEC(ctx, topIns(ctx, 1)), { runTime: 0.8 })]));
    S.opts = null;
    const to = (x) => P.morph({ O: [x, -1.2], L: [x, 1.2] }, { runTime: 1.2 });
    await ctx.play(to(5.2));
    await ctx.play(to(-1.2));
    const tk = ['BO', 'OL', 'LT', 'TB'].map((k) => P.ticks(k, 1, { color: K.teal }));
    await ctx.play(AnimGroup(tk.map((m) => m.show())));
    await ctx.wait(0.6);
    await ctx.play(AnimGroup(tk.map((m) => m.hide())));
    await ctx.play(to(3.6));
  });

  // ================================================================== back to the window
  const PANE_ITEMS = [{ id: 'para', text: 'Parallelogram' }, { id: 'rect', text: 'Rectangle' }, { id: 'trap', text: 'Trapezoid' }];
  const PANE_SAY = {
    trap: 'Yes. Its left and right edges stand upright, so they’re parallel, but its top and bottom slope together. One pair: a trapezoid.',
    rect: 'The real pane is a rectangle, but swung open it’s painted slanting: only its left and right edges stay parallel. That’s a trapezoid.',
    para: 'Its top and bottom edges slope toward each other: extend them and they meet. Only one pair is parallel, so it’s a trapezoid.',
  };
  beat('pane-guess', {
    learn: 'Back to the window. In the painting, which name fits the outline of the open pane? Tap a name in the boxes below.',
    teach: 'Tap the name box for the open pane.',
    ask: 'Which special name fits the outline of the open pane in the painting?',
    answer: 'Trapezoid: its left and right edges are upright and parallel, but its top and bottom slope toward each other, so exactly one pair is parallel.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const L = lift(ctx);
    const st = (S.wst = { t: 1, L: L.L.slice(), R: L.R.slice() });
    const win = (S.win = FIG.window(ctx, st));
    const w = (S.opts = options(ctx, PANE_ITEMS));
    camNow(ctx, outSpec(ctx, { bottom: w.inset().bottom }, true));
    await ctx.play(LaggedStart([win.closed.show({ runTime: 0.6, lag: 0.15 }), win.open.show({ runTime: 0.6, lag: 0.15 })], { lagRatio: 0.4 }));
    await ctx.play(pathFlash(win.open.pts(), K.text, true, 1.4));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'trap' });
    say(ctx, PANE_SAY[g] || PANE_SAY.trap, 'The open pane: a trapezoid.');
    await ctx.play(w.reveal('trap'));
    const O = win.open;
    S.paneMarks = [O.par('ad', 1, { color: K.gold }), O.par('bc', 1, { color: K.gold })];
    await ctx.play(AnimGroup(S.paneMarks.map((m) => m.show())));
    // the top and bottom run on to the right, closing in on each other
    const xEnd = ctx.narrow ? 3.0 : 9.4, ext = (p, q) => { const t = (xEnd - p[0]) / (q[0] - p[0]); return [xEnd, p[1] + t * (q[1] - p[1])]; };
    const a = O.pt('a'), b = O.pt('b'), c = O.pt('c'), d = O.pt('d');
    S.paneExt = [Line(b, ext(a, b), { stroke: K.muted, width: 1.5, dash: '5 5', z: 5 }), Line(c, ext(d, c), { stroke: K.muted, width: 1.5, dash: '5 5', z: 5 })];
    await ctx.play(AnimGroup(S.paneExt.map((m) => Create(m, { runTime: 1 }))));
  });

  beat('resolve', {
    learn: 'The closed pane has four right angles: a rectangle. The open one is the same rectangle, painted as a trapezoid since it swung open.',
    teach: 'A rectangle, swung open.',
    ask: 'What are the two outlines in the painting?',
    answer: 'The closed pane is a rectangle (four right angles); the open pane, the same rectangle turned on its hinges, is painted as a trapezoid.',
  }, async (ctx) => {
    ctx.say();
    const win = S.win;
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(live(S.paneExt), { runTime: 0.6 })]));
    S.opts = null;
    S.paneSq = ['e', 'f', 'g', 'h'].map((v) => win.closed.right(v, { color: K.text, rpx: ctx.narrow ? 12 : 16, width: 2, label: '' }));
    await ctx.play(LaggedStart(S.paneSq.map((m) => m.show()), { lagRatio: 0.25 }));
    await ctx.play(AnimGroup([tweenTo(S.wst, { L: [0, 0], R: [0, 0] }, 1.3), cam(ctx, winSpec(ctx), { runTime: 1.3 })]));
    await ctx.play(AnimGroup([Create(win.outer, { runTime: 0.9 }), Create(win.bar, { runTime: 0.9 }), FadeIn(win.glass, { runTime: 0.9 }), FadeIn(win.strip, { runTime: 0.9 })]));
    await ctx.play(LaggedStart(win.clouds.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A quadrilateral has four sides. Consecutive sides meet at a vertex; opposite sides never meet.',
    'Parallelogram: both pairs of opposite sides parallel. Trapezoid: exactly one pair parallel.',
    'Rhombus: all four sides equal. Rectangle: all four angles equal. Square: both.',
    'Quadrilateral Angle Sum Theorem: the sum of the measures of the angles of a quadrilateral is 360°.',
    'Rectangle Corollary: each angle of a rectangle is a right angle, 90°.',
    'From now on, quadrilaterals are convex (no dent) unless we say otherwise.',
  ];
  beat('takeaway', {
    learn: 'What to keep: the words for the parts, the five special names and what each demands, the 360° total, and the Rectangle Corollary.',
    teach: 'What to keep from this lesson.',
    ask: 'What are the main ideas of this lesson?',
    answer: 'Consecutive and opposite parts; the five special names (parallelogram, trapezoid, rhombus, rectangle, square) and what each requires; the angles of a quadrilateral add up to 360°, so each angle of a rectangle is 90°; quadrilaterals are convex unless we say otherwise.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const rows = (S.keep = list(ctx, KEEP));
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.4 }), Write(r[1], { runTime: 0.9 })])), { lagRatio: 0.5 }));
  });

  const OCT = {
    wide: { oct: [-3.2, 0.4], k: 1, shapes: { A: [2.0, 1.6], B: [4.6, 1.2], C: [2.6, -1.4] }, box: [-5.6, -2.6, 6.0, 3.4] },
    narrow: { oct: [0, 2.3], k: 1, shapes: { A: [-2.6, -2.9], B: [0.1, -2.9], C: [2.6, -2.9] }, box: [-4.0, -4.6, 4.0, 4.2] },
  };
  beat('teaser', {
    learn: 'Next: an octopus is shown three shapes. Two of them look alike to it and one looks different. Which one, and why is that a surprise?',
    teach: 'Next: Parallelograms.',
    ask: 'Which of the three shapes would you expect to look different to an octopus?',
    answer: 'Open; most people pick the six-sided one. The next lesson shows that it is the standing parallelogram that looks different, and why that is surprising.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const L = OCT[ctx.narrow ? 'narrow' : 'wide'];
    camNow(ctx, spec(L.box, { topPx: 10, botPx: 10, maxS: 60 }));
    const o = FIG.octopus(ctx, L.oct, L.k);
    await ctx.play(o.show());
    const shapes = ['A', 'B', 'C'].map((id) => {
      const c = L.shapes[id], k = ctx.narrow ? 0.85 : 1;
      const pts = FIG.OCTO[id].map(([x, y]) => [c[0] + k * x, c[1] + k * y]);
      const m = new PathMob(pts, { closed: true, stroke: K.muted, width: ctx.narrow ? 1.8 : 2, z: 6, join: 'miter' });
      const top = Math.max(...pts.map((p) => p[1]));
      const lab = new Label(`\\mathrm{${id}}`, { at: [c[0], top], dy: -16 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.muted, z: 20 });
      return [m, lab];
    });
    await ctx.play(LaggedStart(shapes.map(([m, lab]) => AnimGroup([FadeIn(m, { runTime: 0.8, shift: [40, 0] }), FadeIn(lab, { runTime: 0.8, shift: [40, 0] })])), { lagRatio: 0.4 }));
  });

  void Succession; void set; void bl;
  root.LESSON = { title: 'Quadrilaterals', beats };
})(window);
