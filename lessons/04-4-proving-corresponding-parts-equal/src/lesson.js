// "Proving Corresponding Parts Equal": the opening quote, then 41 beats, written for someone meeting the topic for the
// first time: every object is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (canyon) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors (one per quantity): on the canyon map CB = BA gold (1 tick), the vertical angles at B teal, AD and CE pink
// (2 ticks once proved); right angles white squares. Three triangles: AB, GH, DE gold; AC, GI, DF pink; ∠A, ∠G, ∠D teal.
// The split triangle: CH, CD gold, the halves of ∠HCD teal, CA pink, ∠1 and ∠2 lavender. The lake: PL, PL′ gold; PK, PK′
// pink; the angles at P teal; LK, L′K′ violet. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
// A caption names a part in its on-screen color only while the figure shows it in that color (ctx.tint, beat by beat, at
// most three tinted symbols in a caption); white points and labels stay white in the words. Each new figure clears the
// colors of the one before, since its letters mean other things.
(function (root) {
  const { Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, TransformMatchingTex } = E;
  const FIG = root.FIG;
  const K = {
    text: '#ffffff', muted: '#888888', teal: '#5cd0b3', pink: '#ee8fc6', gold: '#f0ac5f', lav: '#c08ce8', violet: '#8c93f5',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // caption colors (ctx.tint): a side's name in words and in TeX alike; an angle as ∠X / ∡X in words and \angle X /
  // \measuredangle X in TeX; color null takes the color off again
  const sideT = (k, c) => [k, c];
  const angT = (v, c) => [[`∠${v}`, c, 'text'], [`∡${v}`, c, 'text'], [`\\angle ${v}`, c, 'tex'], [`\\measuredangle ${v}`, c, 'tex']];
  const sidesT = (ks, c) => ks.map((k) => sideT(k, c));
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (...ms) => ms.flat(Infinity).filter((m) => m && m.scene);
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const sw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const LBL = (ctx) => (ctx.narrow ? 18 : 20);
  const tri = (ctx, verts, o = {}) => CH4.poly(ctx.scene, verts, Object.assign({ width: sw(ctx), labelSize: LBL(ctx), z: 10 }, o));
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const rotV = (v, deg) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const lerpP = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const clamp01 = (t) => Math.max(0, Math.min(1, t));
  const recolor = (m, color) => E.Transform(m, { stroke: color }, { runTime: 0.6 });

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of ctx.scene.mobs.slice()) ctx.scene.remove(m);
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of list) if (m.scene) m.scene.remove(m);
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus px margins for labels
  // (lp, rp, tp, bp), so the labels always have room whatever the zoom. `ins` are extra insets (options, panels, tables).
  function fitBox(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    const s = Math.max(4, Math.min((bw - lp - rp) / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0), (o.maxS ?? 200) * ui));
    return [o.x0 - lp / s, o.y0 - bp / s, o.x1 + rp / s, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  const merge = (...ins) => { const o = {}; for (const x of ins) if (x) for (const k in x) o[k] = (o[k] || 0) + x[k]; return o; };

  // ---- rows of text at the top: one row when they fit, else stacked
  const lineH = (ctx) => Math.round((ctx.narrow ? 28 : 34) * ctx.uiScale);
  function rowsPlan(ctx, items, o = {}) {
    const ui = ctx.uiScale, size = o.size || (ctx.narrow ? 16 : 20);
    const widths = items.map((it) => W.measure(it.tex || it.text, { tex: !!it.tex, size: (it.size || size) * ui }).w);
    const gap = (o.gap ?? 24) * ui, total = widths.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    const one = !o.stack && total <= stageW(ctx);
    return { items, widths, gap, total, one, size, height: Math.ceil((one ? 1 : items.length) * lineH(ctx)) };
  }
  function rowsMake(ctx, plan, yTop) {
    const cx = centerX(ctx), lh = lineH(ctx);
    let x = cx - plan.total / 2;
    return plan.items.map((it, i) => {
      const w = plan.widths[i], y = plan.one ? yTop + lh / 2 : yTop + (i + 0.5) * lh;
      const at = plan.one ? [x + w / 2, y] : [cx, y];
      x += w + plan.gap;
      const o = { space: 'hud', at, size: it.size || plan.size, color: it.color || K.text, z: 30 };
      return it.tex ? new Label(it.tex, o) : Text(it.text, o);
    });
  }
  const topY = (ctx) => ctx.insets.top + Math.round(6 * ctx.uiScale);
  const topIns = (ctx, h) => ({ top: Math.ceil(h + 10 * ctx.uiScale) });
  // a block of centered lines beside the map: in a column at the right of a wide stage (so the map keeps its size), at the
  // top of a narrow one. items [{ text | tex, color, size, gap }]: plain text wraps to the column, KaTeX stays on one line.
  // Returns the mobs (not in the scene) and ins(k), the camera insets that keep the first k lines clear.
  function sideBlock(ctx, items) {
    const ui = ctx.uiScale, n = ctx.narrow, i = ctx.insets;
    const width = n ? Math.min(stageW(ctx), 680 * ui) : Math.min(0.4 * ctx.size.w, 420 * ui);
    const cx = n ? centerX(ctx) : ctx.size.w - i.right - 16 * ui - width / 2;
    const y0 = n ? topY(ctx) : i.top + 22 * ui, ends = [];
    let y = y0;
    const mobs = items.map((it, k) => {
      if (k) y += (it.gap ?? (n ? 6 : 10)) * ui;
      const m = it.tex ? W.measure(it.tex, { tex: true, size: it.size * ui }) : W.measure(it.text, { size: it.size * ui, width });
      const at = [cx, y + m.h / 2];
      y += m.h;
      ends.push(y - topY(ctx));
      return it.tex ? new Label(it.tex, { space: 'hud', at, size: it.size, color: it.color || K.text, z: 30 })
        : T(it.text, at, { size: it.size, width, color: it.color || K.text });
    });
    return { mobs, ins: (k) => (n ? topIns(ctx, ends[k - 1]) : { right: Math.ceil(width + 32 * ui) }) };
  }
  // a label at a world point, pushed `px` along a heading (degrees, y up)
  const atHeading = (ctx, s, p, deg, px, o = {}) => new Label(s, Object.assign({ at: p.slice(), dx: Math.cos(deg * Math.PI / 180) * px * ctx.uiScale, dy: -Math.sin(deg * Math.PI / 180) * px * ctx.uiScale, size: LBL(ctx), color: K.text, z: 26 }, o));
  const bisectorDeg = (v, p, q) => { const b = add(unit(sub(p, v)), unit(sub(q, v))); return Math.atan2(b[1], b[0]) * 180 / Math.PI; };
  // angle marks with handles: n arcs (or a square) at v between the rays to p and q
  const arcMark = (ctx, v, p, q, n, color, o = {}) => CH4.arcs(ctx.scene, v, p, q, n, Object.assign({ color, width: 2.5, rpx: ctx.narrow ? 22 : 26 }, o));
  // a point on the ray from v toward p, turned `deg` about v (to keep two marks that share a ray apart)
  const turnedFrom = (v, p, deg) => () => add(v, rotV(sub(p, v), deg));

  // A block of lines beside the figure: on the right of a wide stage, on top of a narrow one. lines [{ tex, color } | { gap }].
  // Returns the line mobs (null for gaps; none are in the scene yet) and the insets the camera must keep free.
  function panel(ctx, lines, o = {}) {
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const avail = n ? stageW(ctx) - 8 * ui : Math.min(0.42 * ctx.size.w, (o.maxW ?? 440) * ui);
    let size = o.size || (n ? 15 : 18);
    const meas = (sz) => lines.map((l) => (l.tex === undefined ? { w: 0, h: (l.gap ?? 8) * ui } : W.measure(l.tex, { tex: true, size: sz * ui })));
    let ms = meas(size);
    while (size > 11 && Math.max(...ms.map((m) => m.w)) > avail) { size -= 0.5; ms = meas(size); }
    const gap = 6 * ui, wMax = Math.max(...ms.map((m) => m.w));
    const x0 = n ? centerX(ctx) - wMax / 2 : ctx.size.w - i.right - 16 * ui - wMax;
    let y = i.top + (o.top ?? (n ? 6 : 22) * ui);
    const mobs = lines.map((l, k) => {
      const m = l.tex === undefined ? null : new Label(l.tex, { space: 'hud', at: [x0, y], align: 'left', valign: 'top', size, color: l.color || K.text, z: 30 });
      y += ms[k].h + gap;
      return m;
    });
    return { mobs, ins: n ? { top: Math.ceil(y - i.top + 4 * ui) } : { right: Math.ceil(wMax + 32 * ui) } };
  }
  const GIVEN = (s) => `${tc(K.muted, '\\text{Given: }')}${s}`;
  const AND = (s) => `\\phantom{\\text{Given: }}${s}`;
  const PROVE = (s) => `${tc(K.muted, '\\text{Prove: }')}${s}`;

  // CH4.pick that remembers how each part looked, so clear() puts the figure back the way it was before the picking
  function makePick(ctx, items, o = {}) {
    const orig = items.map((it) => {
      const p = it.fig.part(it.part);
      if (p.kind === 'side') return { side: p.mob, stroke: p.mob.style.stroke, width: p.mob.style.width };
      const arc = p.arc();
      return { arc, shown: !!arc.scene, color: arc.style.stroke, width: arc.style.width };
    });
    const w = CH4.pick(ctx.scene, items, o);
    w.clear = () => {
      w.destroy();
      for (const r of orig) {
        if (r.side) r.side.set({ stroke: r.stroke, width: r.width });
        else { r.arc.set({ color: r.color, width: r.width }); if (!r.shown && r.arc.scene) ctx.scene.remove(r.arc); }
      }
    };
    return w;
  }
  // the proof table: right of the figure on a wide stage, on top of a narrow one (rows numbered from `start`)
  function table(ctx, rows, start) {
    const p = CH4.proof(ctx.scene, rows, Object.assign({ start }, ctx.narrow ? { place: 'top', size: 14 } : { place: 'right', width: Math.round(0.52 * ctx.size.w), size: 16 }));
    return { p, ins: p.inset() };
  }
  // an object's own Anim: begin / update(a) / finish, with `a` eased (quintic) unless `linear`
  const tweenAnim = (runTime, update, o = {}) => new E.Anim({ runTime, rateFunc: o.linear ? E.rate.linear : undefined }, {
    begin: () => { if (o.begin) o.begin(); }, update, finish: () => { update(1); if (o.finish) o.finish(); },
  });

  // ================================================================== the canyon from the side (the hook)
  // the height of a rim at x (world units), so each horse's hooves stand on the rim
  const rimY = (rim, x) => {
    for (let k = 1; k < rim.length; k++) {
      const [p, q] = [rim[k - 1], rim[k]];
      if (x <= q[0]) return p[1] + (q[1] - p[1]) * Math.max(0, Math.min(1, (x - p[0]) / (q[0] - p[0])));
    }
    return rim[rim.length - 1][1];
  };
  // a cowboy on a horse, facing right, standing on the rim at p (world units), drawn in horse units (the hooves at y = 0)
  function rider(ctx, p, rim, s) {
    const w = 1.8 * ctx.uiScale;
    p = [p[0], (rimY(rim, p[0] - 0.55 * s) + rimY(rim, p[0] + 0.5 * s)) / 2];
    const at = (x, y) => [p[0] + x * s, p[1] + y * s];
    const o = { stroke: K.text, width: w, z: 12, join: 'round', cap: 'round' };
    const path = (pts, extra) => new PathMob(pts.map(([x, y]) => at(x, y)), Object.assign({}, o, extra));
    const leg = (x) => new PathMob([at(x, 0.97), [p[0] + x * s, rimY(rim, p[0] + x * s)]], o);
    const headR = 0.18;
    return [
      path([[-0.7, 0.95], [-0.95, 1.05], [-1.0, 1.25], [-0.8, 1.5], [0.5, 1.5], [0.75, 1.35], [0.8, 1.05], [0.55, 0.95]], { closed: true }), // the body
      path([[0.5, 1.5], [0.85, 2.1], [1.0, 2.25], [1.45, 1.95], [1.4, 1.8], [0.95, 1.85], [0.75, 1.35]]), // the neck and head
      path([[0.92, 2.2], [0.95, 2.42], [1.04, 2.24]]),                     // an ear
      path([[-0.95, 1.35], [-1.25, 1.05], [-1.3, 0.62]]),                  // the tail
      leg(-0.65), leg(-0.45), leg(0.4), leg(0.6),                          // legs, down to the rim
      path([[-0.1, 1.5], [-0.1, 2.5 - headR]]),                            // the cowboy's body
      path([[-0.1, 1.55], [0.12, 1.25], [0.06, 1.0]]),                     // his leg
      path([[-0.1, 2.1], [0.3, 1.9], [0.6, 1.95]]),                        // his arm, on the reins
      new E.Dot(at(-0.1, 2.5), { r: Math.max(2.5, headR * s * ctx.scene.cam.s / ctx.uiScale), style: { fill: K.text, stroke: 'none' }, z: 12 }),
      path([[-0.48, 2.5 + headR], [0.28, 2.5 + headR]]),                   // the hat's brim
      path([[-0.28, 2.5 + headR], [-0.24, 2.8], [0.04, 2.8], [0.08, 2.5 + headR]], { closed: true, fill: K.text }), // its crown
    ];
  }

  beat('canyon', {
    learn: 'Two cowboys stand at a canyon\'s edge, a drive-in movie theater straight across. How far away is it? They can\'t cross to measure it.',
    teach: 'Look at the cowboys and the drive-in',
    ask: 'How could the cowboys find the distance to the drive-in without crossing the canyon?',
    answer: 'They cannot ride across to measure it. The lesson shows how a triangle they can ride on their own side gives the distance.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow, C = n ? Object.assign({}, FIG.SIDE, FIG.SIDE.narrow) : FIG.SIDE;
    camNow(ctx, n ? { x0: -C.halfW, x1: C.halfW, y0: -4.2, y1: 2.6, lp: 8, rp: 8, tp: 16, bp: 8 }
      : { x0: -7, x1: 7, y0: -4.2, y1: 2.6, lp: 10, rp: 10, tp: 16, bp: 10 });
    const o = { stroke: K.text, width: sw(ctx) * ui, z: 10, join: 'round', cap: 'round' };
    const rims = [new PathMob(C.near, o), new PathMob(C.nearDrop, o), new PathMob(C.far, o), new PathMob(C.farDrop, o)];
    const sc = C.screen, base = [sc.x - sc.w / 2, sc.y + sc.post];
    const screen = [
      new PathMob([base, [base[0] + sc.w, base[1]], [base[0] + sc.w, base[1] + sc.h], [base[0], base[1] + sc.h]], Object.assign({ closed: true }, o)),
      Line([base[0] + 0.4, sc.y], [base[0] + 0.4, base[1]], o), Line([base[0] + sc.w - 0.4, sc.y], [base[0] + sc.w - 0.4, base[1]], o),
    ];
    const riders = C.riders.flatMap((p) => rider(ctx, p, C.near, C.s));
    S.side = [...rims, ...screen, ...riders];
    await ctx.play(LaggedStart(rims.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([LaggedStart(screen.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }), LaggedStart(riders.map((m) => (m instanceof E.Dot ? FadeIn(m, { runTime: 0.3 }) : Create(m, { runTime: 0.4 }))), { lagRatio: 0.12 })]));
    await ctx.play(Indicate(screen, { scale: 1.08 }));
  });

  // ================================================================== the canyon from above: the map
  const M = FIG.MAP;
  const RIDE_START = add(M.C, [0, -1.5]); // where the turned rider is after ride3, a little way down from C
  const MAP_SPEC = (ins, extra) => Object.assign({ x0: -7.6, x1: 2.0, y0: -4.5, y1: 4.75, lp: 24, rp: 30, tp: 26, bp: 34, ins }, extra);
  // a rider seen from above: a small white ring
  const ring = (ctx, p) => new E.Dot(p, { r: ctx.narrow ? 6 : 7, style: { fill: '#000000', stroke: K.text, width: 2 * ctx.uiScale }, z: 22 });
  // stride marks: small hoofprints beside the path from p to q, moved off it by `off` (world units)
  const strideMarks = (ctx, p, q, off) => FIG.strides(p, q).map((c) =>
    new E.Dot(add(c, off), { r: ctx.narrow ? 1.7 : 2, style: { fill: K.text }, z: 9 }));
  // a rider's move from p to q with its stride marks appearing as he passes them (linear, so the marks keep pace)
  function rideAnim(ctx, rider, p, q, marks, runTime) {
    const n = marks.length;
    return tweenAnim(runTime, (a) => {
      rider.p = lerpP(p, q, a);
      marks.forEach((m, k) => { m.partial = [0, clamp01((a * n - k - 0.2) / 0.6)]; });
    }, { linear: true, begin: () => { for (const m of marks) { m.partial = [0, 0]; if (!m.scene) ctx.scene.add(m); } } });
  }
  // the pieces of the map (none in the scene yet)
  function buildMap(ctx) {
    const ui = ctx.uiScale, o = { stroke: K.text, width: sw(ctx) * ui, z: 8, cap: 'round', join: 'round' };
    const mm = { ui };
    mm.ell = Line(M.ell[0], M.ell[1], o);
    mm.ellLab = atHeading(ctx, '\\ell', M.ell[1], 20, 16);
    // the near edge's hachures point into the canyon; the far rim is jagged, with its hachures pointing back down
    mm.hach = [];
    for (let x = M.ell[0][0] + 0.2; x < M.ell[1][0] - 0.1; x += 0.42) mm.hach.push(Line([x, 0.08], [x + 0.1, 0.4], { stroke: K.muted, width: 1.2 * ui, z: 7 }));
    mm.far = new PathMob(FIG.FAR_RIM, o);
    for (let x = M.ell[0][0] + 0.2; x < M.ell[1][0] - 0.1; x += 0.42) { const y = rimY(FIG.FAR_RIM, x); mm.hach.push(Line([x, y - 0.08], [x + 0.1, y - 0.4], { stroke: K.muted, width: 1.2 * ui, z: 7 })); }
    // the drive-in seen from above: a long thin screen with D at its middle
    const D = M.D;
    mm.screen = new PathMob([[D[0] - 0.7, D[1] - 0.1], [D[0] + 0.7, D[1] - 0.1], [D[0] + 0.7, D[1] + 0.12], [D[0] - 0.7, D[1] + 0.12]], Object.assign({}, o, { closed: true, fill: K.text, fillOpacity: 0.35, z: 9 }));
    mm.lab = {
      A: atHeading(ctx, 'A', M.A, -40, 22), B: atHeading(ctx, 'B', M.B, -65, 22), C: atHeading(ctx, 'C', M.C, -152, 30),
      D: atHeading(ctx, 'D', M.D, 0, ctx.narrow ? 50 : 58), E: atHeading(ctx, 'E', M.E, -90, 20),
    };
    mm.abd = tri(ctx, { A: M.A, B: M.B, D: M.D }, { labels: false, z: 12 });
    mm.cbe = tri(ctx, { C: M.C, E: M.E, B: M.B }, { labels: false, z: 12 });
    mm.abd.side('DA').set({ dash: `${7 * ui} ${6 * ui}` });
    // the vertical angles at B (teal). A small map (a phone) or a short BA (B dragged near A) would pile the arcs onto
    // the squares at A and C, so their radius shrinks with BA on screen: at most 0.45 of it (read every frame)
    const bR = { valueOf: () => Math.min(ctx.narrow ? 22 : 26, 0.45 * FIG.dist(mm.abd.p('A'), mm.abd.p('B')) * ctx.scene.cam.s / ctx.uiScale) };
    mm.bArcs = [
      arcMark(ctx, () => mm.abd.p('B'), () => mm.abd.p('A'), () => mm.abd.p('D'), 1, K.teal, { rpx: bR, width: 2, z: 15 }),
      arcMark(ctx, () => mm.cbe.p('B'), () => mm.cbe.p('C'), () => mm.cbe.p('E'), 1, K.teal, { rpx: bR, width: 2, z: 15 }),
    ];
    mm.riders = [ring(ctx, add(M.A, [0.55, 0])), ring(ctx, M.A)];
    mm.strides1 = strideMarks(ctx, M.A, M.B, [0, -0.3]);
    mm.strides2 = strideMarks(ctx, M.B, M.C, [0, -0.3]);
    mm.strides3 = strideMarks(ctx, M.C, M.E, [-0.3, 0]);
    // the sight line from the moving rider through B (a dashed white line), and its fill while the triangles shade
    mm.sight = new PathMob([M.C, M.C], { stroke: K.text, width: 1.5 * ui, z: 9, dash: `${6 * ui} ${5 * ui}` });
    mm.shadeABD = new PathMob([M.A, M.B, M.D], { closed: true, stroke: 'none', width: 0, z: 5, style: { fill: K.text, fillOpacity: 0.13 } });
    mm.shadeCBE = new PathMob([M.C, M.B, M.E], { closed: true, stroke: 'none', width: 0, z: 5, style: { fill: K.text, fillOpacity: 0.13 } });
    return mm;
  }
  // the background of the map: the two edges of the canyon and the drive-in
  const mapBack = (mm) => [mm.ell, mm.far, ...mm.hach, mm.screen, mm.ellLab];
  // the whole map as it stands after the proof: every piece in place (for the beats that bring the map back); `bare`
  // leaves out the riders and their stride marks
  function mapAll(ctx, o = {}) {
    const mm = buildMap(ctx);
    const add1 = (m) => { if (m && !m.scene) ctx.scene.add(m); };
    for (const m of mapBack(mm)) add1(m);
    for (const k of 'ABCDE') add1(mm.lab[k]);
    for (const m of [mm.abd.side('AB'), mm.abd.side('BD'), mm.abd.side('DA'), mm.cbe.side('CE'), mm.cbe.side('EB'), mm.cbe.side('BC')]) add1(m);
    if (o.bare) return mm;
    for (const m of [...mm.strides1, ...mm.strides2]) add1(m);
    mm.riders[0].p = M.B.slice(); mm.riders[1].p = o.riderAt || M.E.slice();
    mm.riders.forEach(add1);
    return mm;
  }
  // the marks the canyon proof uses: right angles at A and C, CB = BA gold, the vertical angles at B teal
  const markAll = (ctx, mm) => AnimGroup([
    mm.abd.mark('A', { kind: 'right', color: K.text, recolor: false }), mm.cbe.mark('C', { kind: 'right', color: K.text, recolor: false }),
    mm.abd.mark('AB', { n: 1, color: K.gold }), mm.cbe.mark('BC', { n: 1, color: K.gold }),
    ...mm.bArcs.map((a) => a.show()),
  ]);

  beat('map', {
    learn: 'Here is the same scene from above, like a map. Point A is where the cowboys stand, D is the drive-in, and line ℓ is the edge of the cliff.',
    teach: 'Find A, D and the edge ℓ on the map',
    ask: 'On the map, what do A, D and ℓ stand for?',
    answer: 'A is the cowboys\' spot, D the drive-in, and ℓ the edge of the cliff they stand on; the canyon lies between ℓ and the far rim.',
  }, async (ctx) => {
    await wipe(ctx);
    S.side = null;
    ctx.say();
    const mm = (S.m = buildMap(ctx));
    camNow(ctx, MAP_SPEC());
    await ctx.play(AnimGroup([Create(mm.ell, { runTime: 1 }), Create(mm.far, { runTime: 1 })]));
    await ctx.play(LaggedStart(mm.hach.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.08 }));
    await ctx.play(AnimGroup([Create(mm.screen, { runTime: 0.6 }), FadeIn(mm.riders, { runTime: 0.6 })]));
    await ctx.play(LaggedStart([Write(mm.lab.A, { runTime: 0.4 }), Write(mm.lab.D, { runTime: 0.4 }), Write(mm.ellLab, { runTime: 0.4 })], { lagRatio: 0.8 }));
  });

  beat('across', {
    learn: 'The drive-in is straight across, so $\\overline{AD}$ ⊥ ℓ: a right angle at the edge. AD is what they want, but nobody can ride across to measure it.',
    teach: 'Look at the dashed distance AD',
    ask: 'Why is AD perpendicular to ℓ, and why can\'t the cowboys just measure it?',
    answer: 'Directly across means straight out from the edge, at a right angle (the small square at A). It is dashed because nobody can ride across the canyon to measure it.',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m;
    await ctx.play(Create(mm.abd.side('DA'), { runTime: 1 }));
    await ctx.play(mm.abd.mark('A', { kind: 'right', color: K.text, recolor: false }));
    await ctx.play(Indicate(mm.abd.side('DA'), { scale: 1.05 }));
  });

  // the idea before the ride: a point on the edge makes a triangle with A and D, AD one of its sides; an exact copy of that triangle on the
  // cowboys' own side would have a side as long as AD that they can ride. The ride (the next three beats) builds that copy.
  beat('idea', {
    learn: 'A point on the edge makes a triangle with A and D, and AD is one side. What if they rode out an exact (congruent) copy on their side?',
    teach: 'Look at the triangle that holds AD',
    ask: 'Nobody can ride along AD. What could stand in for it?',
    answer: 'A side of an exact copy of a triangle that has AD as a side, built on the cowboys\' own side, where they can ride: in an exact (congruent) copy, the side that matches AD is just as long.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    const g = (S.ghost = {
      dot: new E.Dot(M.B, { r: ctx.narrow ? 4 : 5, style: { fill: K.muted, stroke: 'none' }, z: 11 }),
      bd: new PathMob([M.B, M.D], { stroke: K.muted, width: 1.5 * ui, z: 9, dash: `${6 * ui} ${5 * ui}` }),
      fill: new PathMob([M.A, M.B, M.D], { closed: true, stroke: 'none', width: 0, z: 5, style: { fill: K.muted, fillOpacity: 0.2 } }),
      q: new Label('?', { at: [-3.6, -2.3], size: ctx.narrow ? 34 : 44, color: K.muted, z: 26 }),
    });
    await ctx.play(FadeIn(g.dot, { runTime: 0.4 }));
    await ctx.play(AnimGroup([Create(g.bd, { runTime: 0.8 }), FadeIn(g.fill, { runTime: 0.8, to: 1 })]));
    await ctx.play(Write(g.q, { runTime: 0.6 }));
    await ctx.wait(1.2); // a pause: could riding build such a copy?
    await ctx.play(Indicate(g.q, { scale: 1.3 }));
  });

  beat('ride1', {
    learn: 'First they ride along the edge to that corner, B, counting strides (a horse\'s long step; one dot each). One stops at B.',
    teach: 'Watch the ride from A to B',
    ask: 'What do the cowboys count as they ride from A to B, and why stop at B?',
    answer: 'The strides of their horses: a stride is one long step of a horse, and each small dot on the map is one stride, so the count measures the distance AB. B is the triangle\'s corner on the edge.',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m, [r1, r2] = mm.riders, g = S.ghost;
    const far = add(M.B, [-0.55, 0]);
    await ctx.play(AnimGroup([
      rideAnim(ctx, r2, M.A, far, mm.strides1, 2.6),
      tweenAnim(2.6, (a) => { r1.p = lerpP(add(M.A, [0.55, 0]), M.B, a); }, { linear: true }),
      Create(mm.abd.side('AB'), { runTime: 2.6, rateFunc: E.rate.linear }),
      FadeOut([g.bd, g.fill, g.q], { runTime: 0.6 }),
    ]));
    await ctx.play(AnimGroup([Write(mm.lab.B, { runTime: 0.4 }), FadeOut(g.dot, { runTime: 0.4 })]));
    for (const m of Object.values(g)) if (m.scene) m.scene.remove(m);
    S.ghost = null;
  });

  beat('ride2', {
    learn: 'A copy needs a matching side along the edge, so the other rides on for as many strides again, to C. So CB = BA: gold ticks show it.',
    teach: 'Watch the second rider reach C',
    ask: 'Why does the second rider go as many strides again, and why is CB = BA?',
    answer: 'For the copy, the side along the edge must match BA. He takes as many strides from B to C as they took from A to B, and equal numbers of strides cover equal distances.',
  }, async (ctx) => {
    ctx.tint(sidesT(['CB', 'BA', 'BC', 'AB'], K.gold)); // their ticks turn gold here
    ctx.say();
    const mm = S.m, r2 = mm.riders[1];
    await ctx.play(AnimGroup([
      rideAnim(ctx, r2, add(M.B, [-0.55, 0]), M.C, mm.strides2.slice(1), 2.2),
      Create(mm.cbe.side('BC'), { runTime: 2.2, rateFunc: E.rate.linear }),
      FadeIn(mm.strides2[0], { runTime: 0.3 }),
    ]));
    await ctx.play(Write(mm.lab.C, { runTime: 0.4 }));
    await ctx.play(AnimGroup([mm.cbe.mark('BC', { n: 1, color: K.gold }), mm.abd.mark('AB', { n: 1, color: K.gold })]));
  });

  beat('ride3', {
    learn: 'At C he turns straight away from the edge, as AD does: the right angle at C copies the one at A.',
    teach: 'Watch the rider turn at C',
    ask: 'Why does the second rider turn straight away from the edge at C?',
    answer: 'To copy the right angle that AD makes with the edge at A (the white square at C matches the one at A).',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m, r2 = mm.riders[1], ce = mm.cbe.side('CE');
    await ctx.play(mm.cbe.mark('C', { kind: 'right', color: K.text, recolor: false }));
    // the rider sets off down from C, the side CE drawing behind him
    const L = FIG.dist(M.C, M.E);
    await ctx.play(tweenAnim(1.2, (a) => { r2.p = lerpP(M.C, RIDE_START, a); ce.partial = [0, clamp01(FIG.dist(M.C, r2.p) / L)]; }, { linear: true, begin: () => { ce.partial = [0, 0]; if (!ce.scene) ctx.scene.add(ce); } }));
  });

  beat('stop-e', {
    learn: 'He stops at E, where B lines up with the drive-in along his line of sight (dashed). Then the angles at B match too.',
    teach: 'Watch the rider stop at E',
    ask: 'Why does the second rider stop at E?',
    answer: 'At E his line of sight (the dashed line) through the cowboy at B reaches the drive-in: E, B and D are on one line, so the angles at B match too.',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m, r2 = mm.riders[1], ce = mm.cbe.side('CE');
    // once he is clear of the edge, his dashed line of sight through B swings toward D, and he stops where it passes
    // through D: at E
    const L = FIG.dist(M.C, M.E);
    const at = (p) => { r2.p = p; ce.partial = [0, clamp01(FIG.dist(M.C, p) / L)]; };
    const sightTo = (R) => { mm.sight.pts = [R.slice(), FIG.sightEnd(R)]; };
    await ctx.play(tweenAnim(3, (a) => { at(lerpP(RIDE_START, M.E, a)); sightTo(r2.p); }, { begin: () => { sightTo(RIDE_START); if (!mm.sight.scene) ctx.scene.add(mm.sight); } }));
    await ctx.play(AnimGroup([Indicate(mm.screen, { scale: 1.3 }), Write(mm.lab.E, { runTime: 0.4 })]));
    // the line of sight becomes two solid sides, BE and BD
    await ctx.play(AnimGroup([Create(mm.cbe.side('EB'), { runTime: 0.6 }), Create(mm.abd.side('BD'), { runTime: 0.6 }), FadeOut(mm.sight, { runTime: 0.6 })]));
  });

  const SAY_DIST = {
    CE: 'That\'s the cowboys\' idea: CE should equal AD. Both run straight out from the edge. The next steps show why it must.',
    BE: 'BE runs slantwise, along the line of sight. AD runs straight out from the edge, and so does CE: CE is its match.',
    CB: 'CB runs along the edge, and it equals BA. AD runs straight out from the edge, and so does CE: CE is its match.',
  };
  beat('which-dist', {
    learn: 'Everything on this side can be measured. Which segment should be as long as AD? Tap CE, BE or CB on the map, then the › arrow.',
    teach: 'Tap CE, BE or CB on the map, then ›',
    ask: 'Which segment on the cowboys\' side should be as long as AD?',
    answer: 'CE: like AD, it runs straight out from the edge. The rest of the lesson proves CE = AD.',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m;
    const items = [{ id: 'CE', fig: mm.cbe, part: 'CE' }, { id: 'BE', fig: mm.cbe, part: 'EB' }, { id: 'CB', fig: mm.cbe, part: 'BC' }];
    const w = (S.pick = makePick(ctx, items));
    const g = await ctx.ask(w, { default: 'CE' });
    ctx.say(SAY_DIST[g], 'CE should equal AD');
    await ctx.play(w.reveal('CE'));
    await ctx.play(AnimGroup([mm.abd.glow('DA'), mm.cbe.glow('CE')])); // a tail after the reveal: AD and its match
  });

  beat('two-tri', {
    learn: 'Here\'s why it works. The rides made two triangles: △ABD, reaching across the canyon, and △CBE, on this side.',
    teach: 'Look at the two triangles',
    ask: 'Which two triangles did the rides make?',
    answer: '△ABD (from the cowboys\' spot across to the drive-in) and △CBE (on the near side, where they rode).',
  }, async (ctx) => {
    ctx.say();
    S.pick.clear(); S.pick = null;
    const mm = S.m;
    await ctx.play(FadeIn(mm.shadeABD, { runTime: 0.8, to: 1 }));
    await ctx.play(Indicate([mm.lab.A, mm.lab.B, mm.lab.D], { scale: 1.4 }));
    await ctx.play(FadeIn(mm.shadeCBE, { runTime: 0.8, to: 1 }));
    await ctx.play(Indicate([mm.lab.C, mm.lab.B, mm.lab.E], { scale: 1.4 }));
  });

  beat('marks', {
    learn: 'What do we know? The angles at A and C are both right angles, so they\'re equal (Equal Right Angles Theorem). And CB = BA, by the strides.',
    teach: 'Look at the marked angles and sides',
    ask: 'Which pairs of parts of the two triangles do we already know are equal, and why?',
    answer: '∡A = ∡C, because both are right angles (the turns were straight out from the edge) and right angles are equal; CB = BA, from the counted strides.',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m;
    await ctx.play(AnimGroup([mm.abd.mark('A', { kind: 'right', color: K.text, recolor: false }), mm.cbe.mark('C', { kind: 'right', color: K.text, recolor: false })]));
    await ctx.play(AnimGroup([Indicate([mm.lab.A, mm.lab.C], { scale: 1.5 })]));
    await ctx.play(AnimGroup([mm.abd.glow('AB'), mm.cbe.glow('BC')]));
  });

  beat('vertical', {
    learn: 'The line of sight and the edge cross at B, so ∠ABD and ∠CBE are vertical angles, equal by the Vertical Angle Theorem.',
    teach: 'Watch the angles at B get marked',
    ask: 'Why is ∡ABD = ∡CBE?',
    answer: 'They are vertical angles, across from each other where the line of sight DE crosses the edge ℓ at B; the Vertical Angle Theorem says vertical angles are equal.',
  }, async (ctx) => {
    ctx.tint([...angT('ABD', K.teal), ...angT('CBE', K.teal)]); // their arcs draw teal here
    ctx.say();
    const mm = S.m;
    await ctx.play(AnimGroup([mm.abd.glow('BD'), mm.cbe.glow('EB')]));
    await ctx.play(AnimGroup(mm.bArcs.map((a) => a.show())));
  });

  const SAY_POST = {
    asa: 'Yes: two pairs of equal angles, and the equal sides BA and BC lie between them. Two angles and the included side: A.S.A.',
    sas: 'Only one pair of sides is known, BA = BC, and it lies between two pairs of equal angles. That\'s A.S.A., not S.A.S.',
  };
  beat('post-guess', {
    learn: 'Three pairs of equal parts are marked. Which postulate makes △ABD ≅ △CBE? Tap S.A.S. or A.S.A. below, then the › arrow.',
    teach: 'Tap S.A.S. or A.S.A., then the › arrow',
    ask: 'Right angles at A and C, ∡ABD = ∡CBE and BA = BC. Which postulate shows △ABD ≅ △CBE?',
    answer: 'A.S.A.: two pairs of equal angles, with the equal sides BA and BC between them (BA lies between ∠A and ∠ABD, BC between ∠C and ∠CBE).',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }]));
    await ctx.play(cam(ctx, MAP_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'asa' });
    ctx.say(SAY_POST[g], 'A.S.A.: the side is included');
    await ctx.play(w.reveal('asa'));
    await ctx.play(AnimGroup([S.m.abd.glow('AB'), S.m.cbe.glow('BC')])); // a tail: the included sides
  });

  // the congruence, with chosen letters lit in pink
  const CONG = (lit = '') => {
    const L = (s) => s.split('').map((c) => (lit.includes(c) ? tc(K.pink, c) : c)).join('');
    return `\\triangle ${L('ABD')} \\cong \\triangle ${L('CBE')}`;
  };
  beat('cpct', {
    learn: 'So △ABD ≅ △CBE. They want a distance, though. AD and CE are *corresponding sides*: 1st and 3rd letters in each name.',
    teach: 'Find AD and CE in the congruence',
    ask: 'In △ABD ≅ △CBE, which side of △CBE corresponds to AD?',
    answer: 'CE: A and D are the 1st and 3rd letters of ABD, and C and E are the 1st and 3rd letters of CBE.',
  }, async (ctx) => {
    ctx.tint(sidesT(['AD', 'CE'], K.pink)); // they turn pink in this beat
    ctx.say();
    const mm = S.m;
    const top = rowsMake(ctx, rowsPlan(ctx, [{ tex: CONG() }], { size: ctx.narrow ? 19 : 22 }), topY(ctx));
    S.cong = top[0];
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, MAP_SPEC(topIns(ctx, lineH(ctx))), { runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(Write(S.cong, { runTime: 0.8 }));
    S.cong.setContent(CONG('ADCE'));
    await ctx.play(AnimGroup([Indicate(S.cong, { scale: 1.1 }), mm.abd.color('DA', K.pink), mm.cbe.color('CE', K.pink)]));
    await ctx.play(AnimGroup([mm.abd.glow('DA'), mm.cbe.glow('CE')]));
  });

  const DEF = 'Two polygons are congruent iff there is a correspondence between their vertices that makes all corresponding sides and angles equal.';
  const CPCT = 'Corresponding parts of congruent triangles are equal.';
  // the definition, the congruence, its reading and what it gives (def-back writes the first, def-read the rest)
  const defItems = (ctx) => (ctx.narrow
    ? [{ text: DEF, size: 14 }, { tex: CONG('ADCE'), size: 18 }, { text: CPCT, size: 15, gap: 10 }, { tex: tc(K.pink, 'AD = CE'), size: 18 }]
    : [{ text: DEF, size: 17 }, { tex: CONG('ADCE'), size: 21, gap: 16 }, { text: CPCT, size: 18, gap: 16 }, { tex: tc(K.pink, 'AD = CE'), size: 21, gap: 14 }]);
  beat('def-back', {
    learn: 'Recall what *congruent* means: some correspondence of the vertices makes all corresponding sides and angles equal.',
    teach: 'Read the definition of congruent',
    ask: 'What does it mean for two polygons to be congruent?',
    answer: 'There is a correspondence between their vertices that makes all corresponding sides and all corresponding angles equal.',
  }, async (ctx) => {
    ctx.say();
    const b = (S.def = sideBlock(ctx, defItems(ctx)));
    await ctx.play(AnimGroup([FadeOut(S.cong, { runTime: 0.4 }), cam(ctx, MAP_SPEC(b.ins(2)), { runTime: 0.8 })]));
    S.cong = null;
    await ctx.play(Write(b.mobs[0], { runTime: 2 }));
    await ctx.play(LG.highlight(b.mobs[0], 'all corresponding sides and angles equal', { color: K.pink }));
  });

  beat('def-read', {
    learn: 'So far, equal parts gave us congruent triangles. Now go the other way: congruent triangles have equal corresponding parts. So AD = CE.',
    teach: 'Use the definition the other way',
    ask: 'Why may we conclude AD = CE once we know △ABD ≅ △CBE?',
    answer: 'By the definition of congruent: congruent triangles have all corresponding parts equal, and AD and CE are corresponding sides (the 1st and 3rd letters of each name).',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m, b = S.def;
    S.cpctLab = b.mobs[2]; S.eqLab = b.mobs[3];
    if (ctx.narrow) await ctx.play(cam(ctx, MAP_SPEC(b.ins(4)), { runTime: 0.8 }));
    await ctx.play(Write(b.mobs[1], { runTime: 0.8 }));
    await ctx.play(Write(S.cpctLab, { runTime: 1.4 }));
    // AD = CE is read off the congruence: A and D fly down from ABD, C and E from CBE, around a new equals sign
    const eq = new Label(tc(K.pink, '='), { space: 'hud', at: S.eqLab.at.slice(), size: S.eqLab.size, z: 30 });
    await ctx.play(FadeIn(eq, { runTime: 0.3 }));
    await ctx.play(AnimGroup([
      TransformMatchingTex(eq, S.eqLab, { runTime: 1.4, extra: [b.mobs[1]] }),
      mm.abd.mark('DA', { n: 2, color: K.pink }), mm.cbe.mark('CE', { n: 2, color: K.pink }),
    ]));
    await ctx.play(Indicate(S.eqLab, { scale: 1.15 }));
  });

  // ---- the two directions: equal parts → congruent (the postulates), congruent → equal parts (the definition)
  beat('def-both', {
    learn: 'Two directions: S.A.S. and A.S.A. take equal parts to congruent triangles; the definition takes congruent triangles back to equal parts.',
    teach: 'Compare the two directions',
    ask: 'Which way do S.A.S. and A.S.A. go, and which way does the definition of congruent take us here?',
    answer: 'The postulates S.A.S. and A.S.A. go from equal parts to congruent triangles; the definition of congruent goes from congruent triangles back to equal parts: corresponding parts of congruent triangles are equal. Proofs use both directions.',
  }, async (ctx) => {
    await wipe(ctx);
    S.m = S.def = S.cpctLab = S.eqLab = null;
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets, cx = centerX(ctx);
    const midY = (i.top + ctx.size.h - i.bottom) / 2, size = n ? 16 : 19;
    const boxes = n ? [[cx, midY - 95 * ui], [cx, midY + 95 * ui]] : [[cx - 200 * ui, midY], [cx + 200 * ui, midY]];
    const words = ['equal parts', 'congruent triangles'];
    const frames = boxes.map((c, k) => {
      const m = W.measure(words[k], { size: size * ui });
      const w = m.w + 28 * ui, h = m.h + 20 * ui;
      return { c, w, h, rect: W.rectMob([c[0] - w / 2, c[1] - h / 2, w, h], { stroke: K.text, width: 1.8 * ui, z: 30 }), lab: T(words[k], c, { size }) };
    });
    // two arrows between the boxes: the postulates one way (above or left), corresponding parts the other way
    const arrow = (p, q) => {
      const d = unit(sub(q, p)), L = 9 * ui, wing = (deg) => sub(q, mul(rotV(d, deg), L));
      return [new PathMob([p, q], { space: 'hud', stroke: K.text, width: 2 * ui, z: 30 }), new PathMob([wing(28), q, wing(-28)], { space: 'hud', stroke: K.text, width: 2 * ui, z: 30 })];
    };
    const [a, b] = frames, gap = 14 * ui, off = (n ? 34 : 22) * ui;
    let ar1, ar2, l1, l2;
    const small = n ? 14 : 16;
    if (n) {
      ar1 = arrow([a.c[0] - off, a.c[1] + a.h / 2 + gap], [b.c[0] - off, b.c[1] - b.h / 2 - gap]);
      ar2 = arrow([b.c[0] + off, b.c[1] - b.h / 2 - gap], [a.c[0] + off, a.c[1] + a.h / 2 + gap]);
      l1 = T('S.A.S., A.S.A.', [a.c[0] - off - 10 * ui, midY], { size: small, align: 'right', width: 96 * ui });
      l2 = T('corresponding parts', [a.c[0] + off + 10 * ui, midY], { size: small, align: 'left', width: 104 * ui, color: K.pink });
    } else {
      ar1 = arrow([a.c[0] + a.w / 2 + gap, midY - off], [b.c[0] - b.w / 2 - gap, midY - off]);
      ar2 = arrow([b.c[0] - b.w / 2 - gap, midY + off], [a.c[0] + a.w / 2 + gap, midY + off]);
      l1 = T('S.A.S., A.S.A.', [cx, midY - off - 18 * ui], { size: small });
      l2 = T('corresponding parts', [cx, midY + off + 18 * ui], { size: small, color: K.pink });
    }
    S.both = [...frames.flatMap((f) => [f.rect, f.lab]), ...ar1, ...ar2, l1, l2];
    await ctx.play(LaggedStart(frames.map((f) => AnimGroup([Create(f.rect, { runTime: 0.6 }), Write(f.lab, { runTime: 0.6 })])), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([Succession(ar1.map((m) => Create(m, { runTime: 0.4 }))), Write(l1, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Succession(ar2.map((m) => Create(m, { runTime: 0.4 }))), Write(l2, { runTime: 0.6 })]));
  });

  // ================================================================== the canyon proof
  // the given as the ride guarantees it (a phone breaks the vertical angles over two lines)
  const PROOF_GIVEN = (ctx) => [
    { tex: GIVEN('\\overline{AD}\\perp\\ell,\\ \\overline{CE}\\perp\\ell;') },
    { tex: AND(`${tc(K.gold, 'CB = BA')};`) },
    ...(ctx.narrow
      ? [{ tex: AND(tc(K.teal, '\\angle ABD\\text{ and }\\angle CBE')) }, { tex: AND(tc(K.teal, '\\text{are vertical angles.}')) }]
      : [{ tex: AND(tc(K.teal, '\\angle ABD\\text{ and }\\angle CBE\\text{ are vertical angles.}')) }]),
    { tex: PROVE(tc(K.pink, 'AD = CE.')) },
  ];
  const PAGE1 = () => [
    { id: 'r1', s: '\\overline{AD}\\perp\\ell,\\ \\overline{CE}\\perp\\ell', r: 'Given' },
    { id: 'r2', s: '\\angle DAB,\\ \\angle ECB\\text{ are right angles}', r: 'Four Right Angles Theorem' },
    { id: 'r3', s: '\\measuredangle DAB = \\measuredangle ECB', r: 'Equal Right Angles Theorem' },
    { id: 'r4', s: tc(K.gold, 'CB = BA'), r: 'Given' },
  ];
  const ROW8 = 'Corresponding parts of congruent triangles are equal';
  const PAGE2 = () => [
    { id: 'r5', s: '\\angle ABD,\\ \\angle CBE\\text{ are vertical angles}', r: 'Given' },
    { id: 'r6', s: tc(K.teal, '\\measuredangle ABD = \\measuredangle CBE'), r: 'Vertical Angle Theorem' },
    { id: 'r7', s: '\\triangle ABD \\cong \\triangle CBE', r: 'A.S.A. Postulate' },
    { id: 'r8', s: tc(K.pink, 'AD = CE'), r: ROW8 },
  ];
  // the map as the proof sees it: every side drawn, the marks of the proof, AD and CE pink (their two ticks only once proved)
  async function mapForProof(ctx) {
    const mm = (S.m = mapAll(ctx));
    mm.abd.side('DA').set({ stroke: K.pink }); mm.cbe.side('CE').set({ stroke: K.pink });
    await ctx.play(markAll(ctx, mm));
    return mm;
  }
  beat('proof-given', {
    learn: 'Now the proof. The given is what the ride guarantees: the line of sight crosses the edge at B, making vertical angles. Prove AD = CE.',
    teach: 'Read the given and the prove',
    ask: 'What are we told, and what must we show? Where do the vertical angles come from?',
    answer: 'Told: AD ⊥ ℓ, CE ⊥ ℓ, CB = BA, and ∠ABD and ∠CBE are vertical angles (the line of sight DE crosses the edge ℓ at B). To show: AD = CE.',
  }, async (ctx) => {
    await wipe(ctx);
    S.both = null;
    ctx.say();
    S.g = panel(ctx, PROOF_GIVEN(ctx));
    camNow(ctx, MAP_SPEC(S.g.ins));
    await mapForProof(ctx);
    await ctx.play(LaggedStart(S.g.mobs.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.7 }));
  });

  beat('proof-p1', {
    learn: 'Rows 1 to 4: AD ⊥ ℓ and CE ⊥ ℓ, so the angles at A and C are right angles, and right angles are equal. Row 4 is the strides.',
    teach: 'Read rows 1 to 4',
    ask: 'Where does each of rows 1 to 4 come from?',
    answer: 'Row 1 is given (the drive-in is straight across, and the rider turned straight away from the edge at C); row 2: perpendicular lines form right angles (Four Right Angles Theorem); row 3: right angles are equal (Equal Right Angles Theorem); row 4, CB = BA, is given by the counted strides.',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m;
    await fadeAway(ctx, S.g.mobs, 0.5);
    S.g = null;
    const t = (S.t = table(ctx, PAGE1(), 1));
    await ctx.play(cam(ctx, MAP_SPEC(t.ins), { runTime: 0.8 }));
    const sq = [Indicate(mm.abd.side('DA'), { scale: 1.05 }), Indicate(mm.cbe.side('CE'), { scale: 1.05 })];
    const glow = { r1: sq, r2: [Indicate([mm.lab.A, mm.lab.C], { scale: 1.5 })], r3: [Indicate([mm.lab.A, mm.lab.C], { scale: 1.5 })], r4: [mm.abd.glow('AB'), mm.cbe.glow('BC')] };
    for (const r of PAGE1()) await ctx.play(AnimGroup([t.p.show({ from: r.id, upTo: r.id }), Succession([E.Wait(0.4), AnimGroup(glow[r.id])])]));
  });

  beat('proof-p2', {
    learn: 'Rows 5 to 8: the line of sight gives equal vertical angles, and A.S.A. makes the triangles congruent. Row 8 is the distance they want.',
    teach: 'Read rows 5 to 8',
    ask: 'Which rows give the three pairs that row 7 uses?',
    answer: 'Row 3 (the right angles), row 4 (CB = BA) and row 6 (the vertical angles at B): two angles and the included side, so A.S.A.',
  }, async (ctx) => {
    ctx.say();
    const mm = S.m;
    await ctx.play(S.t.p.hide());
    const t = (S.t = table(ctx, PAGE2(), 5));
    t.p.blank('r8', 'r');
    const glow = {
      r5: [mm.abd.glow('BD'), mm.cbe.glow('EB')], r6: [Indicate(mm.bArcs.flatMap((a) => a.mobs), { scale: 1.12 })],
      r7: [FadeIn(mm.shadeABD, { runTime: 0.5, to: 1 }), FadeIn(mm.shadeCBE, { runTime: 0.5, to: 1 })], r8: [mm.abd.glow('DA'), mm.cbe.glow('CE')],
    };
    for (const r of PAGE2()) await ctx.play(AnimGroup([t.p.show({ from: r.id, upTo: r.id }), Succession([E.Wait(0.4), AnimGroup(glow[r.id])])]));
    await ctx.play(t.p.flash('r8'));
  });

  const SAY_ROW8 = {
    cpct: 'Yes: row 7 made the triangles congruent, and AD and CE are corresponding sides, so they\'re equal.',
    asa: 'A.S.A. proves triangles congruent, and row 7 already did that. Row 8 reads equal parts off those congruent triangles.',
    given: 'Nobody gave us AD = CE: it\'s what the cowboys want to know. It follows from row 7, the congruent triangles.',
  };
  beat('step8-guess', {
    learn: 'Which reason belongs in row 8? Tap one of the three reasons below, then the › arrow.',
    teach: 'Tap one of the three reasons, then ›',
    ask: 'What is the reason for row 8, AD = CE?',
    answer: 'Corresponding parts of congruent triangles are equal: row 7 made △ABD ≅ △CBE, and AD and CE are corresponding sides.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'cpct', text: ROW8 }, { id: 'asa', text: 'A.S.A. Postulate' }, { id: 'given', text: 'Given' }]));
    // a phone has no room for the map between the table and three tall reasons: the map steps aside, and stays aside for
    // the rest of the beat so the learner's yellow pick stays beside the blue frame (the next beat clears the stage anyway)
    const away = ctx.narrow ? ctx.scene.mobs.filter((m) => m.space !== 'hud') : [];
    await ctx.play(away.length ? FadeOut(away, { runTime: 0.5 }) : cam(ctx, MAP_SPEC(merge(S.t.ins, { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'cpct' });
    ctx.say(SAY_ROW8[g], 'Corresponding parts are equal');
    await ctx.play(w.reveal('cpct'));
    const fill = S.t.p.fill('r8', 'r', ROW8);
    await ctx.play(away.length ? fill : AnimGroup([fill, S.m.abd.mark('DA', { n: 2, color: K.pink }), S.m.cbe.mark('CE', { n: 2, color: K.pink })]));
  });

  // ================================================================== the ride works wherever B is: drag B
  // B moves along the edge in whole strides, 4 to 7 from A (nearer A, the marks at A and B would crowd on a phone); C stays as far past B, E straight out from C and in line with B
  // and D. The readings: the strides along the edge, the vertical angles at B, and CE against AD.
  const B_STRIDES = [4, 7];
  const anyLines = (n) => {
    const r = FIG.rideFor(-n * M.stride), deg = Math.round(FIG.angleAt(r.B, M.A, M.D));
    const ce = Math.round(FIG.dist(r.C, r.E) / M.stride), ad = Math.round(FIG.dist(M.A, M.D) / M.stride);
    return [
      { tex: `${tc(K.gold, `BA = CB = ${n}`)}\\text{ strides}` },
      { tex: tc(K.teal, `\\measuredangle ABD = \\measuredangle CBE = ${deg}^{\\circ}`) },
      { tex: `${tc(K.pink, `CE = ${ce},\\ AD = ${ad}`)}\\text{ strides}` },
    ];
  };
  // the corner B at n strides from A: the triangles, the letters and the drag dot follow
  function setB(mm, n) {
    const r = FIG.rideFor(-n * M.stride);
    mm.abd.setVerts({ B: r.B });
    mm.cbe.setVerts({ C: r.C, E: r.E, B: r.B });
    mm.lab.B.at = r.B.slice(); mm.lab.C.at = r.C.slice(); mm.lab.E.at = r.E.slice();
  }
  beat('any-b', {
    learn: 'Does it matter how far they ride to B? Drag the white dot at B along the edge. C and E move to follow the ride.',
    teach: 'Drag the white dot at B along the edge',
    ask: 'Would the method still work if the cowboys rode a different distance to B?',
    answer: 'Yes: wherever B is, the triangles change shape, but CE always comes out as long as AD (9 strides here). The proof never used how far they rode, so it covers every choice of B.',
  }, async (ctx) => {
    await wipe(ctx);
    S.m = S.t = S.opts = null;
    ctx.say();
    const n0 = Math.round(-M.B[0] / M.stride);
    const pr = (S.read = panel(ctx, anyLines(n0)));
    camNow(ctx, MAP_SPEC(pr.ins));
    const mm = (S.m = mapAll(ctx, { bare: true }));
    mm.abd.side('DA').set({ stroke: K.pink }); mm.cbe.side('CE').set({ stroke: K.pink });
    await ctx.play(AnimGroup([markAll(ctx, mm), mm.abd.mark('DA', { n: 2, color: K.pink }), mm.cbe.mark('CE', { n: 2, color: K.pink })]));
    await ctx.play(LaggedStart(pr.mobs.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    let far = 0, told = false;
    const w = (S.drag = W.dragPoint(ctx.scene, M.B.slice(), {
      bounds: [-B_STRIDES[1] * M.stride, 0, -B_STRIDES[0] * M.stride, 0], label: 'The white dot at B: drag it along the edge',
    }));
    w.on((v) => {
      if (!v) return;
      // whole strides only: the dot snaps to the stride it is nearest
      const n = Math.max(B_STRIDES[0], Math.min(B_STRIDES[1], Math.round(-v[0] / M.stride))), B = [-n * M.stride, 0];
      for (const m of w.mobs) m.p = B.slice();
      w.value = B.slice();
      setB(mm, n);
      anyLines(n).forEach((l, k) => pr.mobs[k].setContent(l.tex));
      far = Math.max(far, Math.abs(n - n0));
      if (!told && far >= 2) {
        told = true;
        try { ctx.say('Wherever B is, CE comes out 9 strides, as long as AD. The proof never used how far they rode.', 'It works wherever B is. Continue.'); } catch (e) { /* the beat changed */ }
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.play(Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 }));
    await ctx.explore({ done: () => far >= 2, progress: () => Math.min(1, far / 2) });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  const STEPS = ['Find two triangles that contain the parts.', 'Prove the triangles congruent.', 'Corresponding parts of congruent triangles are equal.'];
  // numbered lines in the middle of the stage (the pattern, the takeaway)
  function numbered(ctx, lines, o = {}) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, (o.maxW ?? 720) * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 36) * ui, size = o.size || (n ? 15 : 19), lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = lines.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 12 : 16) * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    return lines.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: (o.colors && o.colors[k]) || K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
  }
  beat('pattern', {
    learn: 'That\'s the pattern: to prove two parts equal, find triangles that hold them, prove those congruent, then read the parts off.',
    teach: 'Read the three steps',
    ask: 'What are the three steps for proving two segments or two angles equal?',
    answer: 'Find two triangles that contain them; prove the triangles congruent; conclude that the parts are equal because corresponding parts of congruent triangles are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    S.m = S.read = S.drag = null;
    ctx.say();
    const rows = numbered(ctx, STEPS, { colors: [K.text, K.text, K.pink] });
    S.steps = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.7 }));
  });

  // ================================================================== the Third Triangle Theorem
  const THREE_SPEC = (ctx, ins) => (ctx.narrow
    ? { x0: -2.6, x1: 1.9, y0: -7.0, y1: 7.4, lp: 26, rp: 26, tp: 26, bp: 26, ins }
    : { x0: -8.0, x1: 8.0, y0: -1.8, y1: 1.8, lp: 26, rp: 26, tp: 30, bp: 30, ins });
  const CONG3 = [{ tex: '\\triangle ABC \\cong \\triangle GHI' }, { tex: '\\triangle DEF \\cong \\triangle GHI' }];
  beat('third-setup', {
    learn: 'Suppose △ABC ≅ △GHI and △DEF ≅ △GHI: two triangles, each congruent to a third triangle, △GHI in the middle.',
    teach: 'Look at the three triangles',
    ask: 'What do the two congruence statements tell us?',
    answer: 'Each of △ABC and △DEF is congruent to △GHI, with A, D ↔ G, B, E ↔ H and C, F ↔ I.',
  }, async (ctx) => {
    await wipe(ctx);
    S.steps = null;
    // a new figure: the canyon's colors come off (A, B, C, D and E name other points here)
    ctx.tint([...sidesT(['CB', 'BA', 'BC', 'AB', 'AD', 'CE'], null), ...angT('ABD', null), ...angT('CBE', null)]);
    ctx.say();
    const Y = FIG.THREE(ctx.narrow);
    const plan = rowsPlan(ctx, CONG3, { size: ctx.narrow ? 17 : 20 });
    S.top = rowsMake(ctx, plan, topY(ctx));
    S.topH = plan.height;
    camNow(ctx, THREE_SPEC(ctx, topIns(ctx, S.topH)));
    S.abc = tri(ctx, Y.abc); S.ghi = tri(ctx, Y.ghi); S.def = tri(ctx, Y.def);
    await ctx.play(S.ghi.show({ runTime: 1 }));
    await ctx.play(AnimGroup([S.abc.show({ runTime: 1 }), Write(S.top[0], { runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.def.show({ runTime: 1 }), Write(S.top[1], { runTime: 0.8 })]));
  });

  const SAY_THIRD = {
    yes: 'Yes. A tracing that fits △GHI fits both of the others, so they fit each other. Next, the reasons.',
    no: 'They are: a tracing of △GHI fits △ABC, and also △DEF once turned over, so those two fit each other.',
    cant: 'We can tell: a tracing of △GHI fits △ABC, and also △DEF once turned over. So those two fit each other.',
  };
  beat('third-guess', {
    learn: 'Must △ABC and △DEF be congruent to each other? Tap one of the three boxes below (Yes, always / No / Can\'t tell), then the › arrow.',
    teach: 'Tap Yes, No or Can\'t tell, then ›',
    ask: '△ABC ≅ △GHI and △DEF ≅ △GHI. Must △ABC ≅ △DEF?',
    answer: 'Yes, always: a tracing of △GHI fits △ABC and fits △DEF (turned over), so △ABC and △DEF fit each other.',
  }, async (ctx) => {
    ctx.say();
    // one row of boxes, so the stacked triangles keep their size on a phone (smaller, their letters drift into each other)
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'No' }, { id: 'cant', text: 'Can\'t tell' }], { layout: 'row' }));
    await ctx.play(cam(ctx, THREE_SPEC(ctx, merge(topIns(ctx, S.topH), { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(SAY_THIRD[g], 'Yes: a tracing of △GHI fits both');
    await ctx.play(w.reveal('yes'));
    // a tracing of △GHI visits △ABC, then a second one visits △DEF (turning over)
    const c1 = S.ghi.copy(), c2 = S.ghi.copy();
    await ctx.play(c1.show({ runTime: 0.5 }));
    await ctx.play(c1.moveOnto(S.abc, 'GHI', { runTime: 1.6 }));
    await ctx.play(c2.show({ runTime: 0.5 }));
    await ctx.play(c2.moveOnto(S.def, 'GHI', { runTime: 2 }));
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([c1.hide(), c2.hide()]));
  });

  // the notes at the top once the proof is done: AB = DE, AC = DF, ∡A = ∡D and the S.A.S. line (a laptop puts the first
  // three side by side, so the triangles keep their size; a phone stacks them)
  const THIRD_LINES = [
    { tex: tc(K.gold, 'AB = DE') }, { tex: tc(K.pink, 'AC = DF') }, { tex: tc(K.teal, '\\measuredangle A = \\measuredangle D') },
    { tex: '\\triangle ABC \\cong \\triangle DEF\\ \\ (\\text{S.A.S.})' },
  ];
  function thirdTop(ctx) {
    if (ctx.narrow) { const plan = rowsPlan(ctx, THIRD_LINES, { stack: true, size: 16 }); return { mobs: rowsMake(ctx, plan, topY(ctx)), h: plan.height }; }
    const half = [rowsPlan(ctx, THIRD_LINES.slice(0, 3), { size: 18 }), rowsPlan(ctx, THIRD_LINES.slice(3), { size: 18 })];
    return { mobs: [...rowsMake(ctx, half[0], topY(ctx)), ...rowsMake(ctx, half[1], topY(ctx) + lineH(ctx))], h: 2 * lineH(ctx) };
  }
  beat('third-why', {
    learn: 'Go through △GHI, their one link: corresponding parts give AB = GH and GH = DE. So AB = DE, by the transitive property.',
    teach: 'Watch AB, GH and DE get matched',
    ask: 'Why go through △GHI? Why is AB = GH, why is GH = DE, and why does that make AB = DE?',
    answer: 'To prove △ABC ≅ △DEF we need pairs of equal parts in the two, and all we know links each of them to △GHI. AB = GH and GH = DE because corresponding parts of congruent triangles are equal (△ABC ≅ △GHI and △DEF ≅ △GHI); then AB = DE by the transitive property (a = b and b = c give a = c).',
  }, async (ctx) => {
    ctx.tint(sidesT(['AB', 'GH', 'DE'], K.gold)); // their ticks turn gold here
    ctx.say();
    await fadeAway(ctx, S.top, 0.4);
    const top = thirdTop(ctx), mobs = top.mobs;
    S.top = mobs; S.topH = top.h;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, THREE_SPEC(ctx, topIns(ctx, S.topH)), { runTime: 0.8 })]));
    S.opts = null;
    // the chain: AB = GH in the place of AB = DE, GH = DE where a later note goes; then GH steps out of the first and DE
    // flies up from the second into its place
    const note = (s, m) => new Label(tc(K.gold, s), { space: 'hud', at: m.at.slice(), size: m.size, z: 30 });
    const ab = note('AB = GH', mobs[0]), gh = note('GH = DE', ctx.narrow ? mobs[1] : mobs[3]);
    S.chain = [ab, gh];
    await ctx.play(AnimGroup([S.abc.mark('AB', { n: 1, color: K.gold }), S.ghi.mark('GH', { n: 1, color: K.gold }), Write(ab, { runTime: 0.7 })]));
    await ctx.play(AnimGroup([S.def.mark('DE', { n: 1, color: K.gold }), Write(gh, { runTime: 0.7 })]));
    await ctx.play(TransformMatchingTex(ab, mobs[0], { runTime: 1.3, extra: [gh] }));
    await fadeAway(ctx, gh, 0.4);
    S.chain = null;
    await ctx.play(AnimGroup([Indicate(mobs[0], { scale: 1.15 }), S.abc.glow('AB'), S.def.glow('DE')]));
  });

  beat('third-sas', {
    learn: 'The same chain gives AC = DF, and equal angles at A and D. Two sides and the angle between them: S.A.S. gives △ABC ≅ △DEF.',
    teach: 'Watch S.A.S. finish the proof',
    ask: 'What else is equal, and which postulate finishes the proof?',
    answer: 'AC = GI = DF and ∡A = ∡G = ∡D, by corresponding parts and the transitive property again; ∠A lies between AB and AC, so S.A.S. gives △ABC ≅ △DEF.',
  }, async (ctx) => {
    ctx.tint(sidesT(['AC', 'DF'], K.pink)); // their ticks turn pink here
    ctx.say();
    const mobs = S.top, r = ctx.narrow ? 20 : 24;
    await ctx.play(AnimGroup([S.abc.mark('CA', { n: 2, color: K.pink }), S.ghi.mark('IG', { n: 2, color: K.pink }), S.def.mark('FD', { n: 2, color: K.pink }), Write(mobs[1], { runTime: 0.8 })]));
    S.angA = [S.abc, S.ghi, S.def].map((f) => { const v = f.names()[0], [, b, c] = f.names(); return arcMark(ctx, () => f.p(v), () => f.p(b), () => f.p(c), 1, K.teal, { rpx: r }); });
    await ctx.play(AnimGroup([...S.angA.map((a) => a.show()), Write(mobs[2], { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Write(mobs[3], { runTime: 1 }), Indicate([...S.abc.mobs, ...S.def.mobs].filter((m) => m.scene), { scale: 1.04 })]));
  });

  const THIRD_TEXT = 'Two triangles congruent to a third triangle are congruent to each other.';
  // the stage for the reshaping: room for △GHI's corner I to wander, and for its copies to follow
  const NAME_SPEC = (ctx, ins) => (ctx.narrow
    ? { x0: -3.4, x1: 1.9, y0: -7.0, y1: 7.8, lp: 26, rp: 26, tp: 26, bp: 26, ins }
    : { x0: -8.0, x1: 8.0, y0: -1.8, y1: 2.3, lp: 26, rp: 26, tp: 30, bp: 30, ins });
  beat('third-name', {
    learn: 'This is the *Third Triangle Theorem*: two triangles congruent to a third triangle are congruent to each other, whatever their shape.',
    teach: 'Read the Third Triangle Theorem',
    ask: 'State the Third Triangle Theorem. Does it depend on the shape of the triangles?',
    answer: 'Two triangles congruent to a third triangle are congruent to each other. It is proved by the transitive property and S.A.S., as on screen, and the proof never used a particular shape: as △GHI changes shape, its two copies stay congruent to each other.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.top, 0.5);
    S.top = null;
    const ui = ctx.uiScale, n = ctx.narrow, width = Math.min(stageW(ctx), 640 * ui);
    const hs = n ? 17 : 20, ts = n ? 15 : 18, gap = 6 * ui;
    const h1 = W.measure('Third Triangle Theorem', { size: hs * ui }).h, h2 = W.measure(THIRD_TEXT, { size: ts * ui, width }).h;
    const y = topY(ctx);
    S.thm = [T('Third Triangle Theorem', [centerX(ctx), y + h1 / 2], { size: hs, color: K.truth }), T(THIRD_TEXT, [centerX(ctx), y + h1 + gap + h2 / 2], { size: ts, width })];
    await ctx.play(cam(ctx, NAME_SPEC(ctx, topIns(ctx, h1 + gap + h2)), { runTime: 0.8 }));
    await ctx.play(Write(S.thm[0], { runTime: 0.7 }));
    await ctx.play(Write(S.thm[1], { runTime: 1.8 }));
    // whatever the shape: the corner I of △GHI wanders and comes back; △ABC and △DEF change with it, marks and all
    const G = FIG.GHI;
    await ctx.play(tweenAnim(4.5, (a) => {
      const I = [G.I[0] + 0.8 * Math.sin(2 * Math.PI * a), G.I[1] + 0.35 * Math.sin(4 * Math.PI * a)];
      const Y = FIG.THREE(n, { G: G.G, H: G.H, I });
      S.ghi.setVerts(Y.ghi); S.abc.setVerts(Y.abc); S.def.setVerts(Y.def);
    }));
  });

  // ================================================================== the triangle split by CA
  const KT = FIG.KITE;
  const KITE_SPEC = (ins) => ({ x0: -2.5, x1: 2.5, y0: -1, y1: 3, lp: 30, rp: 30, tp: 34, bp: 40, ins });
  const kiteLines = () => [
    { tex: GIVEN('CH = CD;') },
    { tex: AND('\\overline{CA}\\text{ bisects }\\angle HCD;') },
    { tex: AND('\\angle 1\\text{ and }\\angle 2\\text{ are a linear pair.}') },
    { tex: PROVE('\\overline{CA}\\perp\\overline{HD}.') },
    { gap: 10 },
    { tex: '\\triangle HCA \\cong \\triangle DCA\\ \\ (\\text{S.A.S.})' },
    { tex: tc(K.lav, '\\measuredangle 1 = \\measuredangle 2') },
    { tex: '\\overline{CA}\\perp\\overline{HD}' },
  ];
  beat('kite-fig', {
    learn: 'A new figure: △HCD, with $\\overline{CA}$ drawn from C down to $\\overline{HD}$. ∠1 and ∠2 are the two angles at A.',
    teach: 'Look at the triangle split by CA',
    ask: 'Where are ∠1 and ∠2?',
    answer: 'Both are at A, where CA meets HD: ∠1 on the side of H, ∠2 on the side of D.',
  }, async (ctx) => {
    await wipe(ctx);
    S.thm = S.abc = S.ghi = S.def = S.angA = null;
    ctx.tint(sidesT(['AB', 'GH', 'DE', 'AC', 'DF'], null)); // a new figure: the three triangles' colors come off
    ctx.say();
    S.p = panel(ctx, kiteLines());
    camNow(ctx, KITE_SPEC(S.p.ins));
    S.hca = tri(ctx, { H: KT.H, C: KT.C, A: KT.A }, { labels: { A: '' } });
    S.dca = tri(ctx, { D: KT.D, C: KT.C, A: KT.A }, { omit: ['CA'], labels: { C: '', A: '' } });
    S.aLab = atHeading(ctx, 'A', KT.A, -90, 20);
    const nSize = ctx.narrow ? 15 : 17, nPx = 32;
    S.n1 = atHeading(ctx, '1', KT.A, 135, nPx, { size: nSize });
    S.n2 = atHeading(ctx, '2', KT.A, 45, nPx, { size: nSize });
    await ctx.play(AnimGroup([S.hca.show({ runTime: 1.2 }), S.dca.show({ runTime: 1.2 })]));
    await ctx.play(LaggedStart([Write(S.aLab, { runTime: 0.4 }), Write(S.n1, { runTime: 0.4 }), Write(S.n2, { runTime: 0.4 })], { lagRatio: 0.6 }));
    await ctx.play(Indicate([S.n1, S.n2], { scale: 1.4 }));
  });

  beat('kite-given', {
    learn: 'Given: CH = CD, $\\overline{CA}$ bisects ∠HCD (cuts it into two equal halves), and ∠1, ∠2 are a linear pair.',
    teach: 'Read what we are given',
    ask: 'What are we told about the figure?',
    answer: 'CH = CD; CA bisects ∠HCD (cuts it into two equal angles); ∠1 and ∠2, the two angles at A, are a linear pair (together they make a straight angle, 180°).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart(S.p.mobs.slice(0, 3).map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.7 }));
  });

  beat('kite-goal', {
    learn: 'We must prove $\\overline{CA}$ ⊥ $\\overline{HD}$. Perpendicular means meeting at a right angle, so: where could a right angle come from?',
    teach: 'Read what we must prove',
    ask: 'What must we show, and what would it take?',
    answer: 'That CA ⊥ HD, which means a right angle at A: we need ∠1 (or ∠2) to be a right angle.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.p.mobs[3], { runTime: 0.9 }));
    // below the base, under ∠1, halfway from A to H (clear of HC and of the labels A and H at any size)
    S.q90 = new Label('90^{\\circ}?', { at: lerpP(KT.A, KT.H, 0.5), dy: 20 * ctx.uiScale, size: ctx.narrow ? 14 : 16, color: K.muted, z: 26 });
    await ctx.play(Write(S.q90, { runTime: 0.6 }));
  });

  beat('kite-cong', {
    learn: '∠1 and ∠2 sit in △HCA and △DCA, so prove those congruent first: CH = CD, the halves of ∠HCD are equal, CA is shared. S.A.S.',
    teach: 'Watch the three pairs get marked',
    ask: 'Why prove △HCA ≅ △DCA, and which three pairs and which postulate do it?',
    answer: '∠1 and ∠2 are angles of these two triangles, so congruent triangles will tell us about them. CH = CD (given), ∡HCA = ∡DCA (CA bisects ∠HCD), CA = CA (reflexive property): two sides and the included angle, S.A.S.',
  }, async (ctx) => {
    ctx.tint([...sidesT(['CH', 'HC', 'CD', 'DC'], K.gold), sideT('CA', K.pink)]); // their marks draw gold and pink here
    ctx.say();
    await fadeAway(ctx, S.q90, 0.4);
    S.q90 = null;
    await ctx.play(AnimGroup([S.hca.mark('HC', { n: 1, color: K.gold }), S.dca.mark('DC', { n: 1, color: K.gold })]));
    const r = ctx.narrow ? 24 : 30;
    S.halves = [arcMark(ctx, () => KT.C, () => KT.H, turnedFrom(KT.C, KT.A, -6), 1, K.teal, { rpx: r }), arcMark(ctx, () => KT.C, turnedFrom(KT.C, KT.A, 6), () => KT.D, 1, K.teal, { rpx: r })];
    await ctx.play(LaggedStart(S.halves.map((a) => a.show()), { lagRatio: 0.6 }));
    await ctx.play(S.hca.mark('CA', { n: 2, color: K.pink }));
    await ctx.play(Write(S.p.mobs[5], { runTime: 0.9 }));
  });

  const SAY_KITE = {
    eq: 'Yes: ∠1 and ∠2 are corresponding angles of the congruent triangles (both sit at A), so they\'re equal.',
    ninety: 'They form a linear pair, so they add to 180°, not 90°. And as corresponding angles, they\'re equal.',
    nothing: 'The triangles are already congruent, and ∠1 and ∠2 correspond (both at A). So ∡1 = ∡2 right now.',
  };
  beat('kite-angles', {
    learn: 'Now look at ∠1 and ∠2. What can we say about them? Tap one of the three boxes about ∠1 and ∠2 below, then the › arrow.',
    teach: 'Tap a box about ∠1 and ∠2, then ›',
    ask: 'Since △HCA ≅ △DCA, what do we know about ∠1 and ∠2?',
    answer: '∡1 = ∡2: they are corresponding angles of the congruent triangles (A ↔ A), and corresponding parts of congruent triangles are equal.',
  }, async (ctx) => {
    ctx.tint([...angT('1', K.lav), ...angT('2', K.lav)]); // their arcs draw lavender here
    ctx.say();
    const r = ctx.narrow ? 16 : 20;
    S.ang12 = [arcMark(ctx, () => KT.A, () => KT.H, () => KT.C, 1, K.lav, { rpx: r }), arcMark(ctx, () => KT.A, () => KT.C, () => KT.D, 1, K.lav, { rpx: r })];
    await ctx.play(AnimGroup(S.ang12.map((a) => a.show())));
    const w = (S.opts = options(ctx, [{ id: 'eq', tex: true, text: '\\measuredangle 1 = \\measuredangle 2' }, { id: 'ninety', tex: true, text: '\\measuredangle 1 + \\measuredangle 2 = 90^{\\circ}' }, { id: 'nothing', text: 'Nothing yet' }]));
    await ctx.play(cam(ctx, KITE_SPEC(merge(S.p.ins, { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    ctx.say(SAY_KITE[g], '∡1 = ∡2: corresponding angles');
    await ctx.play(w.reveal('eq'));
    await ctx.play(AnimGroup(S.ang12.map((a) => Indicate(a.mobs, { scale: 1.3 })))); // a tail: the two angles at A
  });

  beat('kite-right', {
    learn: 'Equal angles that form a linear pair are right angles, by the Equal Pair Theorem. So $\\overline{CA}$ ⊥ $\\overline{HD}$.',
    teach: 'Watch the right-angle squares appear',
    ask: 'Why are ∠1 and ∠2 right angles?',
    answer: 'They are equal and they form a linear pair (adding to 180°), so each is 90°: the Equal Pair Theorem. Right angles at A mean CA ⊥ HD.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, KITE_SPEC(S.p.ins), { runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(Write(S.p.mobs[6], { runTime: 0.7 }));
    await fadeAway(ctx, S.ang12.map((a) => a.mobs), 0.4);
    S.ang12 = null;
    S.sq = [arcMark(ctx, () => KT.A, () => KT.H, () => KT.C, 1, K.text, { right: true, rpx: ctx.narrow ? 13 : 16 }), arcMark(ctx, () => KT.A, () => KT.C, () => KT.D, 1, K.text, { right: true, rpx: ctx.narrow ? 13 : 16 })];
    await ctx.play(AnimGroup(S.sq.map((a) => a.show())));
    await ctx.play(AnimGroup([Write(S.p.mobs[7], { runTime: 0.7 }), Indicate(S.sq.flatMap((a) => a.mobs), { scale: 1.3 })]));
  });

  // ================================================================== your turn: the lake
  const LK = FIG.LAKE;
  const LAKE_SPEC = (ins, extra) => Object.assign({ x0: -3.2, x1: 3.2, y0: -5, y1: 2.8, lp: 30, rp: 30, tp: 28, bp: 34, ins }, extra);
  // a walker (a small ring) from p to q, with a dashed trail drawn behind
  function walk(ctx, p, q, trail, runTime) {
    const r = ring(ctx, p);
    return { r, anim: AnimGroup([tweenAnim(runTime, (a) => { r.p = lerpP(p, q, a); }, { begin: () => { if (!r.scene) ctx.scene.add(r); } }), Create(trail, { runTime })]) };
  }
  beat('lake-fig', {
    learn: 'Your turn. Two friends want the length of a lake, from L to K. They walk from L and from K over dry land and meet at P.',
    teach: 'Look at the lake and the walks to P',
    ask: 'What do the friends want, and what have they done so far?',
    answer: 'They want LK, the length of the lake. Each walked from one end, L or K, over land to meet at P.',
  }, async (ctx) => {
    await wipe(ctx);
    S.p = S.hca = S.dca = S.aLab = S.n1 = S.n2 = S.halves = S.sq = null;
    // a new figure: the split triangle's colors come off; the lake's length is violet, like its dashed line
    ctx.tint([...sidesT(['CH', 'HC', 'CD', 'DC', 'CA'], null), ...angT('1', null), ...angT('2', null), ...sidesT(['LK', 'L′K′'], K.violet)]);
    ctx.say();
    camNow(ctx, LAKE_SPEC());
    const ui = ctx.uiScale;
    S.shore = new PathMob(FIG.smooth(FIG.SHORE), { closed: true, stroke: K.text, width: sw(ctx) * ui, z: 8, style: { fill: K.text, fillOpacity: 0.06 } });
    S.lk = Line(LK.L, LK.K, { stroke: K.violet, width: 2 * ui, z: 9, dash: `${7 * ui} ${6 * ui}` });
    S.labs = { L: atHeading(ctx, 'L', LK.L, 180, 18), K: atHeading(ctx, 'K', LK.K, 0, 18), P: atHeading(ctx, 'P', LK.P, -90, 20) };
    S.dots = [new E.Dot(LK.L, { r: 4, z: 12 }), new E.Dot(LK.K, { r: 4, z: 12 })];
    await ctx.play(Create(S.shore, { runTime: 1.4 }));
    await ctx.play(AnimGroup([FadeIn(S.dots, { runTime: 0.4 }), Write(S.labs.L, { runTime: 0.4 }), Write(S.labs.K, { runTime: 0.4 })]));
    await ctx.play(Create(S.lk, { runTime: 0.8 }));
    S.trLP = Line(LK.L, LK.P, { stroke: K.text, width: 2 * ui, z: 9 });
    S.trKP = Line(LK.K, LK.P, { stroke: K.text, width: 2 * ui, z: 9 });
    const w1 = walk(ctx, LK.L, LK.P, S.trLP, 2), w2 = walk(ctx, LK.K, LK.P, S.trKP, 2);
    S.walkers = [w1.r, w2.r];
    await ctx.play(AnimGroup([w1.anim, w2.anim]));
    await ctx.play(Write(S.labs.P, { runTime: 0.4 }));
  });

  const SAY_YT = {
    copy: 'Yes: walking on past P as far again copies the triangle on dry land. Its far side, L′K′, is as long as LK.',
    add: 'Tempting, but adding the walks measures their bent path, not the lake. The next step compares the two.',
    angle: 'An angle alone doesn\'t give a length. Copy the triangle past P instead, and measure the copy\'s side.',
  };
  const YT_OPTS = [
    { id: 'copy', text: 'Each walks on past P as far again; measure between them' },
    { id: 'add', text: 'Add the two walks: LK\u00a0=\u00a0LP\u00a0+\u00a0PK' },
    { id: 'angle', text: 'Measure the angle at P' },
  ];
  beat('your-turn', {
    learn: 'What should they do next to find LK without crossing the water? Tap one of the three plans below, then the › arrow.',
    teach: 'Tap one of the three plans, then ›',
    ask: 'How can the friends find LK from here without crossing the lake?',
    answer: 'Each keeps walking straight on past P as far again, to L′ and K′; then L′K′, on dry land, has the same length as LK.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true, layout: ctx.narrow ? 'column' : 'row' }));
    await ctx.play(cam(ctx, LAKE_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = (S.ytPick = await ctx.ask(w, { default: 'copy' }));
    ctx.say(SAY_YT[g], 'Walk on as far again: L′K′ = LK');
    await ctx.play(w.reveal('copy'));
    // the walkers carry on through P, as far again, to L′ and K′, and L′K′ draws violet
    const ui = ctx.uiScale;
    S.trPL2 = Line(LK.P, LK.L2, { stroke: K.text, width: 2 * ui, z: 9 });
    S.trPK2 = Line(LK.P, LK.K2, { stroke: K.text, width: 2 * ui, z: 9 });
    const [a, b] = S.walkers;
    await ctx.play(AnimGroup([
      tweenAnim(2, (t) => { a.p = lerpP(LK.P, LK.L2, t); }), Create(S.trPL2, { runTime: 2 }),
      tweenAnim(2, (t) => { b.p = lerpP(LK.P, LK.K2, t); }), Create(S.trPK2, { runTime: 2 }),
    ]));
    S.labs.L2 = atHeading(ctx, "L'", LK.L2, 0, 20);
    S.labs.K2 = atHeading(ctx, "K'", LK.K2, 180, 20);
    S.l2k2 = Line(LK.K2, LK.L2, { stroke: K.violet, width: 2.5 * ui, z: 9 });
    // P's label moves out of the lower angle (the vertical angles at P get marked there) to the empty side on the left
    const pOld = S.labs.P;
    S.labs.P = atHeading(ctx, 'P', LK.P, 180, 20);
    await ctx.play(AnimGroup([Write(S.labs.L2, { runTime: 0.4 }), Write(S.labs.K2, { runTime: 0.4 }), FadeOut(pOld, { runTime: 0.4 }), FadeIn(S.labs.P, { runTime: 0.4 })]));
    await ctx.play(Create(S.l2k2, { runTime: 0.8 }));
  });

  const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
  beat('your-turn-why', {
    learn: 'Why not add the walks? LP + PK, about 8.5 units on this drawing, is the bent path through P. The lake itself, LK, is only 6.',
    teach: 'Compare the walk with the lake\'s length',
    ask: 'Why doesn\'t LP + PK give the length of the lake?',
    answer: 'LP + PK is the length of the bent walk through P (about 8.5 in the drawing), while LK is 6: a bent path is longer than the straight one.',
  }, async (ctx) => {
    ctx.tint([...sidesT(['LP', 'PL'], K.gold), ...sidesT(['PK', 'KP'], K.pink)]); // the two walks straighten out gold and pink
    if (S.ytPick === 'add') ctx.say('LP + PK is the bent walk through P, about 8.5 units on this drawing, while LK is 6. A bent path is longer than the straight one.', 'Compare the walk with the lake\'s length');
    else ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, LAKE_SPEC(undefined, { y1: 4.4 }), { runTime: 0.8 })]));
    S.opts = null;
    // the walk straightens out above the lake: LP (gold) then PK (pink), against LK (violet, dashed in the lake)
    const ui = ctx.uiScale, y = 3.7, half = LK.walk / 2;
    const lp = FIG.dist(LK.L, LK.P);
    const segA = new PathMob([LK.L, LK.P], { stroke: K.gold, width: 3 * ui, z: 14 });
    const segB = new PathMob([LK.P, LK.K], { stroke: K.pink, width: 3 * ui, z: 14 });
    const A0 = [-half, y], A1 = [-half + lp, y], B1 = [half, y];
    await ctx.play(AnimGroup([Create(segA, { runTime: 0.5 }), Create(segB, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([
      tweenAnim(1.4, (t) => { segA.pts = [lerpP(LK.L, A0, t), lerpP(LK.P, A1, t)]; }),
      tweenAnim(1.4, (t) => { segB.pts = [lerpP(LK.P, A1, t), lerpP(LK.K, B1, t)]; }),
    ]));
    S.walkLab = new Label(`LP + PK \\approx ${fmt1(LK.walk)}`, { at: [0, y], dy: -18 * ui, size: ctx.narrow ? 15 : 17, z: 26 });
    S.lkLab = new Label(`${tc(K.violet, 'LK')} = ${FIG.dist(LK.L, LK.K)}`, { at: [0, 1], dy: -16 * ui, size: ctx.narrow ? 15 : 17, z: 26 });
    S.walkBar = [segA, segB];
    await ctx.play(Write(S.walkLab, { runTime: 0.6 }));
    await ctx.play(AnimGroup([Indicate(S.lk, { scale: 1.05 }), Write(S.lkLab, { runTime: 0.6 })]));
  });

  beat('lake-proof', {
    learn: 'Each walked as far again past P; the angles at P are vertical. S.A.S.: the triangles are congruent, so corresponding sides L′K′ = LK.',
    teach: 'Watch the triangles match at P',
    ask: 'Why is L′K′ = LK?',
    answer: 'PL′ = PL and PK′ = PK (each walked as far again), and ∡LPK = ∡L′PK′ (vertical angles), so △PLK ≅ △PL′K′ by S.A.S.; LK and L′K′ are corresponding sides, so they are equal.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, [S.walkBar, S.walkLab, S.lkLab], 0.5);
    S.walkBar = S.walkLab = S.lkLab = null;
    const top = rowsMake(ctx, rowsPlan(ctx, [{ tex: '\\triangle PLK \\cong \\triangle PL\'K\'\\ \\ (\\text{S.A.S.})' }, { tex: tc(K.violet, "L'K' = LK") }], { size: ctx.narrow ? 16 : 19 }), topY(ctx));
    S.top = top;
    const h = rowsPlan(ctx, [{ tex: '\\triangle PLK \\cong \\triangle PL\'K\'\\ \\ (\\text{S.A.S.})' }, { tex: tc(K.violet, "L'K' = LK") }], { size: ctx.narrow ? 16 : 19 }).height;
    await ctx.play(cam(ctx, LAKE_SPEC(topIns(ctx, h)), { runTime: 0.8 }));
    const ui = ctx.uiScale;
    const tk = (p, q, n, c) => CH4.ticks(ctx.scene, p, q, n, { color: c, width: 2 * ui });
    S.lakeMarks = [tk(LK.L, LK.P, 1, K.gold), tk(LK.P, LK.L2, 1, K.gold), tk(LK.K, LK.P, 2, K.pink), tk(LK.P, LK.K2, 2, K.pink)];
    await ctx.play(AnimGroup([recolor(S.trLP, K.gold), recolor(S.trPL2, K.gold), S.lakeMarks[0].show(), S.lakeMarks[1].show()]));
    await ctx.play(AnimGroup([recolor(S.trKP, K.pink), recolor(S.trPK2, K.pink), S.lakeMarks[2].show(), S.lakeMarks[3].show()]));
    S.vert = [arcMark(ctx, () => LK.P, () => LK.L, () => LK.K, 1, K.teal), arcMark(ctx, () => LK.P, () => LK.L2, () => LK.K2, 1, K.teal)];
    await ctx.play(AnimGroup(S.vert.map((a) => a.show())));
    await ctx.play(Write(top[0], { runTime: 0.9 }));
    await ctx.play(AnimGroup([Write(top[1], { runTime: 0.6 }), Indicate([S.lk, S.l2k2], { scale: 1.05 })]));
  });

  // ================================================================== back at the canyon
  beat('resolve', {
    learn: 'Back at the canyon, he counts strides from C to E. Times a stride\'s length, that\'s the distance to the drive-in: CE = AD, corresponding sides.',
    teach: 'Watch the strides counted along CE',
    ask: 'How do the cowboys finally learn the distance to the drive-in?',
    answer: 'The rider counts the strides from C to E; they know roughly how long a stride is, so the count times that length gives CE. Since △ABD ≅ △CBE, the corresponding sides CE and AD are equal, so CE is the distance across.',
  }, async (ctx) => {
    await wipe(ctx);
    S.shore = S.lk = S.labs = S.dots = S.trLP = S.trKP = S.walkers = S.trPL2 = S.trPK2 = S.l2k2 = S.top = S.lakeMarks = S.vert = null;
    // the canyon again: the lake's colors come off, AD and CE are pink once more
    ctx.tint([...sidesT(['LK', 'L′K′', 'LP', 'PL', 'PK', 'KP'], null), ...sidesT(['AD', 'CE'], K.pink)]);
    ctx.say();
    const top = rowsMake(ctx, rowsPlan(ctx, [{ tex: tc(K.pink, 'AD = CE') }], { size: ctx.narrow ? 20 : 24 }), topY(ctx));
    camNow(ctx, MAP_SPEC(topIns(ctx, lineH(ctx))));
    const mm = (S.m = mapAll(ctx, { riderAt: M.C.slice() }));
    await ctx.play(markAll(ctx, mm));
    // the rider rides from C to E again, the strides appearing beside CE
    await ctx.play(rideAnim(ctx, mm.riders[1], M.C, M.E, mm.strides3, 3));
    await ctx.play(AnimGroup([mm.abd.color('DA', K.pink), mm.cbe.color('CE', K.pink), mm.abd.mark('DA', { n: 2, color: K.pink }), mm.cbe.mark('CE', { n: 2, color: K.pink })]));
    S.top = top;
    await ctx.play(AnimGroup([Write(top[0], { runTime: 0.8 }), Indicate(mm.screen, { scale: 1.3 })]));
  });

  const KEEP = [
    'Corresponding parts of congruent triangles are equal.',
    'To prove two parts equal: put them in two triangles, prove the triangles congruent, then use corresponding parts.',
    'Third Triangle Theorem: two triangles congruent to a third triangle are congruent to each other.',
    'A congruent copy you can reach measures a distance you can\'t.',
  ];
  beat('takeaway', {
    learn: 'What to keep: prove the triangles that hold the parts congruent; then corresponding parts of congruent triangles are equal.',
    teach: 'What to keep from this lesson',
    ask: 'How do you prove that two segments or two angles are equal?',
    answer: 'Find two triangles that contain them, prove the triangles congruent (S.A.S. or A.S.A.), then conclude: corresponding parts of congruent triangles are equal. Also keep the Third Triangle Theorem.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    S.m = S.top = null;
    ctx.say();
    const rows = numbered(ctx, KEEP, { size: ctx.narrow ? 14 : 18 });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser: the looking glass
  const TEASE = {
    learn: 'Next: in Lewis Carroll\'s story, Alice steps through a looking glass (a mirror). Which triangles look the same in one, and why?',
    teach: 'Next: The Isosceles Triangle Theorem',
    ask: 'Which triangles look exactly the same when seen in a mirror?',
    answer: 'The next lesson answers it: triangles with two equal sides, and the reason is the Isosceles Triangle Theorem.',
  };
  beat('teaser', TEASE, async (ctx) => {
    await wipe(ctx);
    S.keep = null;
    // a phone's direction line is short: the next lesson's name goes on the stage instead
    ctx.say(TEASE.learn, ctx.narrow ? 'Next: Alice and a looking glass' : TEASE.teach);
    const ui = ctx.uiScale, n = ctx.narrow, Mi = FIG.MIRROR;
    const name = 'Next: The Isosceles Triangle Theorem', size = n ? 17 : 20, width = Math.min(stageW(ctx), 640 * ui);
    const titled = n || ui === 1;
    const th = titled ? W.measure(name, { size: size * ui, width }).h : 0;
    S.next = titled ? T(name, [centerX(ctx), topY(ctx) + th / 2], { size, width }) : null;
    camNow(ctx, { x0: -4, x1: 4, y0: -2.8, y1: 2.8, lp: 10, rp: 10, tp: 16, bp: 10, ins: topIns(ctx, th + 8 * ui) });
    if (S.next) await ctx.play(Write(S.next, { runTime: 1 }));
    const o = { stroke: K.text, width: sw(ctx) * ui, z: 10, join: 'round', cap: 'round' };
    const frame = new PathMob([[Mi.x - Mi.w / 2, Mi.y0], [Mi.x + Mi.w / 2, Mi.y0], [Mi.x + Mi.w / 2, Mi.y1], [Mi.x - Mi.w / 2, Mi.y1]], Object.assign({ closed: true, fill: K.text, fillOpacity: 0.06 }, o));
    const feet = [Line([Mi.x - 0.9, Mi.y0 - 0.4], [Mi.x, Mi.y0], o), Line([Mi.x + 0.9, Mi.y0 - 0.4], [Mi.x, Mi.y0], o)];
    const t = FIG.TEASE_TRI;
    const front = tri(ctx, t, { labels: false });
    const back = tri(ctx, { P: FIG.mirrorX(t.P), Q: FIG.mirrorX(t.Q), R: FIG.mirrorX(t.R) }, { labels: false, dash: [6, 4], color: K.muted });
    S.tease = [frame, ...feet];
    await ctx.play(AnimGroup([Create(frame, { runTime: 1 }), LaggedStart(feet.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 })]));
    await ctx.play(front.show({ runTime: 1 }));
    await ctx.play(back.show({ runTime: 1 }));
  });

  root.LESSON = { title: 'Proving Corresponding Parts Equal', beats };
})(window);
