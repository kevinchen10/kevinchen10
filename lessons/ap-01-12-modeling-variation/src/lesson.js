// "Modeling Variation": the opening quote, then the beats, written for someone meeting the ideas for the first time: a book
// slid back from a lamp (how much light at three times the distance?), thunder whose distance is proportional to its delay
// (direct variation, a line through the origin), braking distance as the square of speed, a gas whose pressure is inversely
// proportional to its volume (the product PV stays put, shown as a rectangle's area), joint variation and gravity, the typed
// your turn on a squeezed gas, brightness as B = kL/d², and why the square: light spreads over 1, 4, 9 squares. One idea per
// beat, a reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built
// from them. S holds what later beats reuse; the first real beat (lamp) resets it, so replaying the beats up to any step always
// rebuilds the same picture.
// Colors, for the whole lesson: a color names a variable's role in its model. Gold the input, on the across axis (t, s, V, the
// light's d, gravity's r); pink the output, on the up axis (the storm's d, D, P, B, F); violet an exponent; lavender a second
// input beside the first (L, m₂); white the graphs, the objects in the pictures, k once settled and settled results; gray notes,
// the grid, rays and the tempting line. In "storm" the distance d (an output) is a horizontal brace, pink: no across quantity is
// on stage there but the timer, which is gold. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession, Indicate, Transform } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const S = {};
  const beats = [];
  // a caption never starts a line with "=": the space before each " = " outside $…$ is a no-break space
  const nb = (t) => (typeof t === 'string' ? t.split('$').map((x, i) => (i % 2 ? x : x.replace(/ = /g, ' = '))).join('$') : t);
  const beat = (id, guide, run) => beats.push({ id, guide: Object.assign({}, guide, { learn: nb(guide.learn) }), run });
  const say = (ctx, text, short) => ctx.say(nb(text), short);
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  // two HUD columns on the same side: the wider one counts, not their sum
  const insMax = (...is) => { const o = {}; for (const x of is) for (const k in x || {}) o[k] = Math.max(o[k] || 0, x[k] || 0); return o; };
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // short boxes sit in one row on a phone too, so the figure keeps the height; long ones stack there
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17, layout: items.every((i) => i.text.length <= 6) ? 'row' : 'auto' }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no label sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra || {});
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  // fade out everything on stage except `keep`
  async function wipeBut(ctx, keep = [], runTime = 0.5) {
    const k = new Set([keep].flat(Infinity).filter(Boolean));
    const list = ctx.scene.mobs.filter((m) => !k.has(m));
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of list) if (m.scene) ctx.scene.remove(m);
  }
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), lav = (s) => col(K.lav, s), blue = (s) => col(K.truth, s), vio = (s) => col(K.violet, s), gray = (s) => col(K.muted, s);
  const sq = (base) => `${base}^{${vio('2')}}`; // a square, its exponent violet
  const px = (ctx, n) => (n * ctx.uiScale) / ctx.scene.cam.s;
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  const wt = (text, at, size, color = K.text, o = {}) => Text(text, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['t', 'd', 'V', 'P', 's²', 'L', 'd²', '100 lux', 'D', 'B', 'F', 'r', 'm₂', 'x', 'y'];
  // every pattern ever tinted is cleared first, so no color lingers into a later beat's caption
  const USED = new Set(PATTERNS);
  const paint = (ctx, list = []) => { for (const [p] of list) USED.add(p); return ctx.tint([...[...USED].map((p) => [p, null]), ...list]); };
  const TG = (p) => [p, K.gold], TP = (p) => [p, K.pink], TL = (p) => [p, K.lav], TB = (p) => [p, K.truth];
  // equation lines; every line (a replace's new one too) goes on a black ground (class ap-eq), so the plane's grid lines and
  // numbers never run through it, and carries ap-eqline (tests count the lines on screen); a gray word note (id "w…") carries
  // ap-eqnote instead: words under a line, not a line of algebra. CH10.eqs takes no class, so a hidden HUD mob gives each line
  // its classes as it comes on stage.
  const classed = (ctx, q) => {
    const g = E.Poly([[0, 0], [0, 0]], { space: 'hud', stroke: 'none', opacity: 0 });
    g.addUpdater(() => {
      for (const id of q.rows()) {
        const l = q.line(id);
        if (!l || l.cls) continue;
        const c = String(id)[0] === 'w' ? 'ap-eqnote' : 'ap-eqline';
        l.cls = `ap-eq ${c}`;
        if (l.el) l.el.classList.add('ap-eq', c);
      }
    });
    ctx.scene.add(g);
    q.classer = g;
    return q;
  };
  // the column beside a figure (right on a laptop, above it on a phone), and the lines of a beat with no figure
  const eqsOf = (ctx, o = {}) => classed(ctx, CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o)));
  const topEqs = (ctx, o = {}, at = 0.22) => classed(ctx, CH10.eqs(ctx.scene, Object.assign({ place: 'top', align: 'center', size: ctx.narrow ? 24 : 30, gap: ctx.narrow ? 8 : 12, maxNarrow: 3, offset: { top: () => (ctx.narrow ? at : Math.min(at, 0.08)) * ctx.size.h } }, o)));
  // a new line written from other lines or labels: its glyphs fly in from them (the sources stay)
  const fromLine = (eq, id, tex, extra, o = {}) => Succession([
    eq.add('\\,', { id, runTime: 0.01 }).anim,
    eq.replace(id, tex, { extra: [extra].flat(), key: o.key || [], runTime: o.runTime ?? 1.2 }),
  ]);
  // a line that goes on: the old text stays put and "= more" writes after it
  const step = (eq, id, old, more, o = {}) => eq.replace(id, `${old} ${more}`, { key: [[old, old]], runTime: o.runTime ?? 1 });
  // a readout whose rows sit on a black ground too (on a phone the plane's y-axis runs up behind it)
  const readoutOf = (ctx, rows, o = {}) => {
    const R = CH10.readout(ctx.scene, rows, Object.assign({ size: ctx.narrow ? 17 : 21, place: ctx.narrow ? 'bottom' : 'right', offset: { bottom: () => S.optBottom || 0 } }, o));
    const g = E.Poly([[0, 0], [0, 0]], { space: 'hud', stroke: 'none', opacity: 0 });
    g.addUpdater(() => {
      for (const l of R.mobs) {
        if (!(l instanceof E.Label) || l.cls) continue;
        l.cls = 'ap-eq';
        if (l.el) l.el.classList.add('ap-eq');
      }
    });
    ctx.scene.add(g);
    return R;
  };
  // on a wide stage an equation column under a readout in the same top-right corner
  const under = (ctx, R, id) => ({ top: () => { if (ctx.narrow || !R) return 0; const r = R.rect(id); return r.y + r.h - (ctx.insets.top + 8 * ctx.uiScale) + 12 * ctx.uiScale; } });
  const readoutLabels = (R) => R.mobs.filter((m) => m instanceof Label);
  // a card at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  const cardOf = (ctx, c, eqsAbove = false) => CH10.card(ctx.scene, { name: c.name, text: c.text }, { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 });
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30, cls: 'ap-eq' });
  const anim = (runTime, update, rateFunc = E.rate.smooth) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  const fig = (m, name) => { m.attrs = Object.assign({}, m.attrs || {}, { 'data-fig': name }); if (m.el) m.el.setAttribute('data-fig', name); return m; };

  // ---------------------------------------------------------------- figure parts
  const dotAt = (p, color, r) => new E.Dot(typeof p === 'function' ? p() : p, { r, style: { fill: color, stroke: 'none', width: 0 }, z: 12 });
  const dot = (p, color = K.text, r = 5) => dotAt(p, color, r);
  const liveDot = (p, color = K.text, r = 6) => { const d = dotAt(p(), color, r); d.addUpdater((m) => { m.p = p(); }); return d; };
  const seg = (p, q, color = K.text, o = {}) => E.Line(p, q, Object.assign({ stroke: color, width: 2.5, z: 8 }, o));
  const liveSeg = (p, q, color, o = {}) => { const m = seg(p(), q(), color, o); m.addUpdater(() => { m.pts = [p(), q()]; }); return m; };
  const rectPts = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const rect = (b, o = {}) => E.Poly(rectPts(...b), Object.assign({ closed: true, stroke: K.text, width: 2, z: 6 }, o));
  const circle = (c, r, o = {}) => E.Poly(Array.from({ length: 33 }, (_, i) => [c[0] + r * Math.cos(i * Math.PI / 16), c[1] + r * Math.sin(i * Math.PI / 16)]), Object.assign({ closed: true, stroke: K.text, width: 2, z: 6 }, o));
  // a point's name, on a black ground: dir 'ul' | 'ur' | 'dl' | 'dr' | 'l' | 'r' | 'u' | 'd' (screen side of the dot)
  const name = (ctx, tex, p, dir = 'ul', color = K.text, size) => {
    const u = ctx.uiScale, s = size || sz(ctx, 18, 15);
    const dx = { ul: -8, dl: -8, l: -10, ur: 8, dr: 8, r: 10, u: 0, d: 0 }[dir] * u, dy = { ul: -13, ur: -13, dl: 13, dr: 13, l: 0, r: 0, u: -16, d: 16 }[dir] * u;
    return wl(tex, p, s, color, { align: dir === 'u' || dir === 'd' ? 'center' : dir.includes('l') ? 'right' : 'left', dx, dy, cls: 'ap-eq' });
  };
  // On an upright phone a point's name near the side of a figure can run under the Back or Continue zone (most of all in teaching
  // mode, where the type is a quarter larger). roomFor(ctx, box, extra, names) -> the insets to frame box with: extra, plus as
  // much on the left or right as it takes for each name ([tex, p, dir, size?], placed as name() places it) to end 4 px clear of
  // the zones once the box is framed. Off a phone it is extra.
  const DX = { ul: -8, dl: -8, l: -10, ur: 8, dr: 8, r: 10, u: 0 };
  const roomFor = (ctx, box, extra, names) => {
    if (!ctx.narrow) return extra;
    const u = ctx.uiScale, sc = ctx.scene, lo = ctx.insets.left + 4, hi = ctx.size.w - ctx.insets.right - 4;
    const ws = names.map(([tex, , , size]) => W.measure(tex, { tex: true, size: (size || sz(ctx, 18, 15)) * u }).w);
    let add = { left: 0, right: 0 };
    for (let it = 0; it < 8; it++) {
      const f = sc.cam.fit(box, sc.size, sc.fitOpts({ insets: side(ctx, ins(extra, add)), pad: pad(ctx) }));
      let needL = 0, needR = 0;
      names.forEach(([, p, dir], k) => {
        const x = f.ox + (p[0] - f.cx) * f.s + DX[dir] * u, w = ws[k];
        // the text of a name on its black ground (ap-eq: 8 px padding and -8 px margin a side) sits 8 px left of where it would
        // be centered, and 16 px left of its anchor when right-aligned
        const [a, b] = dir === 'u' ? [x - w / 2 - 8, x + w / 2 - 8] : dir.includes('l') ? [x - w - 16, x - 16] : [x, x + w];
        needL = Math.max(needL, lo - a); needR = Math.max(needR, b - hi);
      });
      if (needL < 0.5 && needR < 0.5) break;
      add = { left: add.left + Math.max(0, Math.ceil(needL * 1.5)), right: add.right + Math.max(0, Math.ceil(needR * 1.5)) };
    }
    return ins(extra, add);
  };
  // a brace along the world segment a → b (points or functions), bulging to its left ('above' for a → b to the right) or right
  // ('below'), 8 px deep, 5 px off the segment; its label just past the cusp
  const braceOf = (ctx, a, b, o = {}) => {
    const A = () => (typeof a === 'function' ? a() : a), B = () => (typeof b === 'function' ? b() : b);
    const sgn = o.side === 'above' ? 1 : -1, color = o.color || K.gold;
    const m = E.Poly([[0, 0], [1, 0]], { stroke: color, width: 2, z: 9 });
    const geom = () => {
      const p = A(), q = B(), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9, v = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-v[1] * sgn, v[0] * sgn];
      return { p, L, v, n };
    };
    m.addUpdater(() => {
      const { p, L, v, n } = geom(), h = px(ctx, 8), l0 = px(ctx, 5), qq = Math.min(h, L / 4);
      const at = (s, y) => [p[0] + v[0] * s + n[0] * (l0 + y), p[1] + v[1] * s + n[1] * (l0 + y)];
      const quad = (p0, p1, p2) => { const out = []; for (let i = 0; i <= 6; i++) { const t = i / 6, w = 1 - t; out.push([w * w * p0[0] + 2 * w * t * p1[0] + t * t * p2[0], w * w * p0[1] + 2 * w * t * p1[1] + t * t * p2[1]]); } return out; };
      const half = L / 2;
      m.pts = [...quad(at(0, 0), at(0, h / 2), at(qq, h / 2)), ...quad(at(half - qq, h / 2), at(half, h / 2), at(half, h)),
        ...quad(at(half, h), at(half, h / 2), at(half + qq, h / 2)).slice(1), ...quad(at(L - qq, h / 2), at(L, h / 2), at(L, 0))];
    });
    const lab = wl(o.label || '', [0, 0], o.size || sz(ctx, 19, 16), o.labelColor || color, { valign: sgn > 0 ? 'bottom' : 'top', cls: 'ap-eq' });
    lab.addUpdater(() => { const { p, L, v, n } = geom(), k = px(ctx, 16); lab.at = [p[0] + v[0] * L / 2 + n[0] * k, p[1] + v[1] * L / 2 + n[1] * k]; });
    const R = { path: m, label: lab, mobs: [m, lab] };
    R.show = (runTime = 0.6) => AnimGroup([Create(m, { runTime }), Write(lab, { runTime })]);
    return R;
  };
  // a curved arrow in HUD px from p to q, bending up (bend > 0) or down, with a label at its peak
  const hudArc = (ctx, p, q, bend, color, tex) => {
    const u = ctx.uiScale, mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - bend];
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, w = 1 - t; pts.push([w * w * p[0] + 2 * w * t * mid[0] + t * t * q[0], w * w * p[1] + 2 * w * t * mid[1] + t * t * q[1]]); }
    const arc = E.Poly(pts, { space: 'hud', stroke: color, width: 2, z: 30 });
    const d = [q[0] - mid[0], q[1] - mid[1]], L = Math.hypot(d[0], d[1]), e = [d[0] / L, d[1] / L], nn = [-e[1], e[0]], s = 8 * u;
    const head = E.Poly([q, [q[0] - e[0] * s + nn[0] * s * 0.5, q[1] - e[1] * s + nn[1] * s * 0.5], [q[0] - e[0] * s - nn[0] * s * 0.5, q[1] - e[1] * s - nn[1] * s * 0.5]], { space: 'hud', closed: true, stroke: color, fill: color, fillOpacity: 1, width: 1, z: 30 });
    const peak = [(p[0] + q[0]) / 4 + mid[0] / 2, (p[1] + q[1]) / 4 + mid[1] / 2];
    const lab = new Label(tex, { space: 'hud', at: [peak[0], peak[1] + (bend > 0 ? -4 : 4) * u], size: sz(ctx, 18, 15), color, align: 'center', valign: bend > 0 ? 'bottom' : 'top', z: 30 });
    return { mobs: [arc, head, lab], show: () => Succession([Create(arc, { runTime: 0.5 }), AnimGroup([FadeIn(head, { runTime: 0.2 }), Write(lab, { runTime: 0.3 })])]) };
  };
  // the plane stays from beat to beat; made (and faded in) only when it is not on stage
  const planeOn = () => !!(S.pl && S.pl.mobs[0].scene);
  const planeKeep = () => (planeOn() ? S.pl.mobs : []);
  const plane = (ctx) => { if (planeOn()) return E.Wait(0.01); S.pl = AP.plane(ctx.scene); return S.pl.show({ runTime: 0.6 }); };
  const toColor = (mobs, color, runTime = 0.6) => AnimGroup([mobs].flat().map((m) => Transform(m, m instanceof Label ? { color } : { stroke: color }, { runTime })));
  // a model's graph y = k·base(x) (AP.curve), tagged data-fig
  const curveOf = (ctx, base, k, color = K.text, o = {}) => { const C = AP.curve(ctx.scene, base, Object.assign({ params: { a: k }, color, width: 2.5, domain: [0, 60] }, o)); fig(C.mobs[0], o.figName || 'curve'); return C; };
  // the axis names of a plane, at the box's edges, in the colors of their variables
  // (lift: px more above the axis, for a curve that runs down onto the axis at the right edge)
  const axisNames = (ctx, box, across, up, lift = 0) => {
    const s = sz(ctx, 17, 14), u = ctx.uiScale;
    return [wt(across, [box[2], 0], s, K.gold, { align: 'right', dy: -(14 + lift) * u, cls: 'ap-eq' }),
      wt(up, [0, box[3]], s, K.pink, { align: 'left', valign: 'top', dx: 8 * u, cls: 'ap-eq' })];
  };
  // the slope triangle from p to q: the gold run across, then the pink rise (CH17.legs)
  const legsOf = (ctx, p, q, o = {}) => CH17.legs(ctx.scene, p, q, Object.assign({ colorRun: K.gold, colorRise: K.pink, labels: { run: 'value', rise: 'value' }, size: sz(ctx, 18, 15), z: 9 }, o));
  async function ask(ctx, items, def, o) {
    const w = options(ctx, items, o);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }

  // ================================================================== the hook: a lamp and a book
  const LP = FIG.lamp;
  // the reading lamp (a pole, an arm, a shade over the bulb), the floor, the gray rays, and the book on a thin stand at S.bx
  function lampOf(ctx) {
    const floor = seg([-0.6, 0], [4, 0], K.text, { width: 2, z: 5 });
    const pole = E.Poly([[-0.75, 0], [-0.15, 0], [-0.45, 0], [-0.45, 2.6], [0, 2.6], [0, 2.45]], { stroke: K.text, width: 2.5, z: 6 });
    const shade = E.Poly([[-0.18, 2.45], [0.18, 2.45], [0.36, 2.14], [-0.36, 2.14]], { closed: true, stroke: K.text, width: 2, z: 7 });
    const bulbOff = dot(LP.bulb, K.muted, 6), bulb = dot(LP.bulb, K.text, 7);
    const rays = FIG.rayThrough.map((p) => seg(LP.bulb, FIG.rayEnd(p), K.muted, { width: 1.5, z: 3, strokeOpacity: 0.6 }));
    const bk = LP.book, w = bk.w;
    const book = E.Poly(rectPts(1, bk.y0, 1 + w, bk.y1), { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.15, z: 8 });
    book.addUpdater((m) => { m.pts = rectPts(S.bx, bk.y0, S.bx + w, bk.y1); });
    const stand = liveSeg(() => [S.bx + w / 2, 0], () => [S.bx + w / 2, bk.y0], K.text, { width: 2, z: 7 });
    const brace = braceOf(ctx, [0, 0], () => [S.bx, 0], { side: 'below', color: K.gold, size: sz(ctx, 19, 20) });
    brace.label.addUpdater((m) => m.setContent(`${CH10.num(S.bx, { dp: 1 })}\\text{ m}`));
    const R = { floor, pole, shade, bulbOff, bulb, rays, book, stand, brace, mobs: [floor, pole, shade, bulbOff, bulb, ...rays, book, stand, ...brace.mobs] };
    R.show = () => Succession([
      AnimGroup([Create(floor, { runTime: 0.6 }), Create(pole, { runTime: 0.8 }), Create(shade, { runTime: 0.8 }), FadeIn(bulbOff, { runTime: 0.4 })]),
      AnimGroup([FadeIn(bulb, { runTime: 0.4 }), LaggedStart(rays.map((r) => Create(r, { runTime: 0.5 })), { lagRatio: 0.2 })]),
      AnimGroup([Create(book, { runTime: 0.6 }), Create(stand, { runTime: 0.4 }), brace.show(0.6)]),
    ]);
    return R;
  }
  const meterOf = (ctx) => readoutOf(ctx, [{ id: 'B', tex: '', value: () => S.lux, color: K.pink }], { title: 'light meter' });
  const LUX = (n) => `${n}\\ \\text{lux}`;

  beat('lamp', {
    learn: 'A book 1 meter from a lamp gets 900 lux of light (lux measures how brightly a surface is lit). Now it slides back to 3 meters.',
    teach: 'Watch the book slide back.',
    ask: 'What does the picture show?',
    answer: 'A book lit by a lamp, first 1 m away with a light meter reading 900 lux, then moved to 3 m, where the reading is unknown.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx);
    ctx.say();
    S.bx = LP.d1; S.lux = LUX(900); S.optBottom = 0;
    S.meter = meterOf(ctx);
    camNow(ctx, WD.lamp, S.meter.inset());
    S.lamp = lampOf(ctx);
    await ctx.play(S.lamp.show());
    await ctx.play(S.meter.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    S.lux = '?';
    await ctx.play(anim(2, (t) => { S.bx = LP.d1 + (LP.d2 - LP.d1) * t; }));
  });

  const LAMP_OPTS = [{ id: 'third', text: 'a third: 300 lux' }, { id: 'ninth', text: 'a ninth: 100 lux' }, { id: 'cube', text: 'a 27th: about 33 lux' }];
  beat('lamp-guess', {
    learn: 'How much light does the book get at 3 meters?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How bright is the book at 3 m if it gets 900 lux at 1 m?',
    answer: 'Held until the end of the lesson: 100 lux, a ninth, because brightness varies inversely as the square of the distance.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    const w = (S.lW = options(ctx, LAMP_OPTS));
    S.optBottom = ctx.narrow ? w.inset().bottom : 0;
    await ctx.play(cam(ctx, WD.lamp, ins(S.meter.inset(), ctx.narrow ? {} : { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    S.lGuess = await ctx.ask(w, { default: 'ninth' });
    say(ctx, 'Saved. We\'ll learn how quantities vary together, then measure.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== direct variation: thunder
  const ST = FIG.storm;
  // the cloud's outline: the top of four overlapping circles over a flat bottom
  const cloudPts = () => {
    const [cx, cy] = ST.cloud, cs = [[-1.1, -0.2, 0.62], [-0.25, 0.2, 0.85], [0.75, 0.05, 0.7], [1.45, -0.3, 0.45]], out = [];
    const top = (x) => Math.max(...cs.map(([a, b, r]) => (Math.abs(x - a) <= r ? b + Math.sqrt(r * r - (x - a) * (x - a)) : -9)));
    for (let x = -1.72; x <= 1.9; x += 0.06) out.push([cx + x, cy + Math.max(top(x), -0.45)]);
    out.push([cx + 1.9, cy - 0.45], [cx - 1.72, cy - 0.45]);
    return out;
  };
  function stormOf(ctx) {
    const ground = seg([-2, 0], [14, 0], K.text, { width: 2, z: 5 });
    const cloud = E.Poly(cloudPts(), { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.12, z: 6 });
    const bolt = E.Poly([[0.25, 4.5], [-0.35, 3.1], [0.3, 3.0], [-0.25, 1.4], [0.25, 1.35], [0, 0]], { stroke: K.text, width: 3, z: 7 });
    const L = ST.listener;
    const man = [circle([L, 1.75], 0.28, { width: 2, z: 7 }), seg([L, 1.47], [L, 0.7], K.text, { width: 2 }), seg([L, 0.7], [L - 0.35, 0], K.text, { width: 2 }),
      seg([L, 0.7], [L + 0.35, 0], K.text, { width: 2 }), E.Poly([[L - 0.45, 0.95], [L, 1.25], [L + 0.45, 0.95]], { stroke: K.text, width: 2, z: 8 })];
    // three gray sound fronts, quarter circles about the bolt's foot, spreading with S.wave (0 → 1 reaches the listener)
    const waves = [0, 1, 2].map((i) => {
      const a = new E.Arc([0, 0], 0.1, 5, 75, { stroke: K.muted, width: 2, z: 4, opacity: 0 });
      a.addUpdater((m) => { const r = S.wave * L - i * 1.2; m.r = Math.max(0.05, r); m.opacity = S.wave > 0 && r > 0 && S.wave < 1 ? 0.9 : 0; });
      return a;
    });
    const R = { ground, cloud, bolt, man, waves, mobs: [ground, cloud, bolt, ...man, ...waves] };
    R.show = () => AnimGroup([Create(ground, { runTime: 0.6 }), Create(cloud, { runTime: 1 }), LaggedStart(man.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.2 })]);
    return R;
  }
  const timerOf = (ctx) => readoutOf(ctx, [{ id: 't', tex: 't', value: () => `${Math.floor(S.t + 1e-9)}\\ \\text{s}`, color: K.gold }], { title: 'timer' });

  beat('storm', {
    learn: 'Lightning flashes, and its thunder arrives 6 seconds later. The storm is 2 km away. Sound travels at a steady speed.',
    teach: 'Watch the flash, then count.',
    ask: 'What does the picture show?',
    answer: 'The thunder from a storm 2 km away takes 6 s to arrive, because sound travels much slower than light.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('6 seconds'), TP('2 km')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.optBottom = 0;
    S.t = 0; S.wave = 0;
    S.timer = timerOf(ctx);
    camNow(ctx, WD.storm, S.timer.inset());
    S.storm = stormOf(ctx);
    await ctx.play(AnimGroup([S.storm.show(), S.timer.show()]));
    await ctx.play(Create(S.storm.bolt, { runTime: 0.25 }));
    await ctx.play(Indicate(S.storm.bolt, { runTime: 0.4 }));
    ctx.scene.add(...S.storm.waves);
    await ctx.play(anim(3, (t) => { S.t = 6 * t; S.wave = t; }, E.rate.linear));
    S.wave = 1;
    S.dBrace = braceOf(ctx, [0, 0], [ST.listener, 0], { side: 'below', color: K.pink, label: '2\\text{ km}', size: sz(ctx, 20, 20) });
    await ctx.play(S.dBrace.show(0.7));
  });

  beat('storm-k', {
    learn: 'The distance d varies directly as the delay t: d = kt. With 2 km at 6 s, 2 = 6k, so k = $\\tfrac{1}{3}$. The model is d = $\\tfrac{1}{3}$t.',
    teach: 'Watch k come out of the numbers.',
    ask: 'How do you find k in d = kt?',
    answer: 'Put in one known pair: 2 = k · 6, so k = 2/6 = 1/3 km per second. Then d = t/3 for every delay.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('d'), TG('t')]);
    ctx.say();
    S.eq = eqsOf(ctx, { offset: under(ctx, S.timer, 't') });
    await ctx.play(cam(ctx, WD.storm, insMax(S.eq.inset(), S.timer.inset()), 0.6));
    await ctx.play(S.eq.add(`${pink('d')} = k${gold('t')}`, { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', `${pink('2')} = k \\cdot ${gold('6')}`, [S.dBrace.label, ...readoutLabels(S.timer)], { runTime: 1.3 }));
    await ctx.play(fromLine(S.eq, 'c', `k = \\tfrac{${pink('2')}}{${gold('6')}}`, ['b'], { runTime: 1.2 }));
    await ctx.play(step(S.eq, 'c', `k = \\tfrac{${pink('2')}}{${gold('6')}}`, `= ${blue('\\tfrac{1}{3}')}`));
    await ctx.play(S.eq.replace('a', `${pink('d')} = \\tfrac{1}{3}${gold('t')}`, { extra: ['c'], runTime: 1.2 }));
  });

  // the table of delays and distances, in HUD px: a gold row of t and a pink row of d, with ×2 and ×3 arcs
  function tableOf(ctx) {
    // (on an upright phone the table keeps between the Back and Continue zones: in teaching mode, a quarter larger, it would be
    // wider than that room, so its columns and type shrink together to fit it, 8 px to spare)
    const u = ctx.uiScale, n = ctx.narrow, room = ctx.size.w - ctx.insets.left - ctx.insets.right - 8;
    const k = n ? Math.min(1, room / ((70 + 4 * 46) * u)) : 1;
    const cw = (n ? 46 : 72) * u * k, hw = (n ? 70 : 96) * u * k, rh = (n ? 46 : 54) * u, fs = (n ? 20 : 26) * k;
    const x0 = centerX(ctx) - (hw + 4 * cw) / 2, y0 = ctx.insets.top + (n ? 0.2 : 0.2) * ctx.size.h;
    const ts = [3, 6, 9, 12], ds = [1, 2, 3, 4];
    const cell = (i, row) => [x0 + hw + cw * (i + 0.5), y0 + rh * (row + 0.5)];
    const mk = (tex, at, color, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: fs, color, align: 'center', z: 20 }, o));
    const heads = [mk('t\\ \\text{(s)}', [x0 + hw / 2, y0 + rh * 0.5], K.gold), mk('d\\ \\text{(km)}', [x0 + hw / 2, y0 + rh * 1.5], K.pink)];
    const top = ts.map((v, i) => mk(`${v}`, cell(i, 0), K.gold)), bot = ds.map((v, i) => mk(`${v}`, cell(i, 1), K.pink));
    const rule = E.Poly([[x0, y0 + rh], [x0 + hw + 4 * cw, y0 + rh]], { space: 'hud', stroke: K.muted, width: 1.5, z: 19 });
    const vrule = E.Poly([[x0 + hw, y0 + 4 * u], [x0 + hw, y0 + 2 * rh - 4 * u]], { space: 'hud', stroke: K.muted, width: 1.5, z: 19 });
    const tp = (i) => [cell(i, 0)[0], y0 + 8 * u], bp = (i) => [cell(i, 1)[0], y0 + 2 * rh - 8 * u];
    const arcs = [hudArc(ctx, tp(0), tp(1), 26 * u, K.gold, '\\times 2'), hudArc(ctx, tp(0), tp(2), 120 * u, K.gold, '\\times 3'),
      hudArc(ctx, bp(0), bp(1), -26 * u, K.pink, '\\times 2'), hudArc(ctx, bp(0), bp(2), -120 * u, K.pink, '\\times 3')];
    return { heads, top, bot, rules: [rule, vrule], arcs, mobs: [...heads, ...top, ...bot, rule, vrule, ...arcs.flatMap((a) => a.mobs)] };
  }
  const CARD_DIRECT = { name: 'Direct variation', text: '${y = kx}$ for a constant ${k \\ne 0}$: y varies directly as x, or is proportional to x. $k$ is the constant of proportionality; the graph is a line through the origin with slope $k$.' };
  beat('direct-card', {
    learn: 'Double the time, double the distance; triple it, triple. That\'s direct variation, y = kx, and k is the constant of proportionality.',
    teach: 'Read the card.',
    ask: 'What does it mean that y varies directly as x?',
    answer: 'y = kx for a fixed k ≠ 0: the ratio y/x is always k, so multiplying x by any number multiplies y by the same number.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    const T = tableOf(ctx);
    await ctx.play(AnimGroup([LaggedStart([...T.heads, ...T.top, ...T.bot].map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.12 }), ...T.rules.map((r) => Create(r, { runTime: 0.6 }))]));
    await ctx.play(AnimGroup([T.arcs[0].show(), T.arcs[2].show()]));
    await ctx.play(AnimGroup([T.arcs[1].show(), T.arcs[3].show()]));
    const card = cardOf(ctx, CARD_DIRECT, true);
    await ctx.play(card.show());
  });

  const SL = WD.stormLine;
  beat('storm-line', {
    learn: 'Graphed, d = $\\tfrac{1}{3}$t is a line through the origin with slope k = $\\tfrac{1}{3}$: sound covers about $\\tfrac{1}{3}$ km each second.',
    teach: 'Follow the legs: 3 across, 1 up.',
    ask: 'What does the graph of d = t/3 look like, and what is k on it?',
    answer: 'A line through the origin with slope 1/3; k is the slope, here the speed of sound, about 1/3 km per second.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('d'), TG('t')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = eqsOf(ctx);
    S.pl = AP.plane(ctx.scene);
    camNow(ctx, SL, S.eq.inset());
    S.names = axisNames(ctx, SL, 't (s)', 'd (km)');
    await ctx.play(AnimGroup([S.pl.show({ runTime: 0.8 }), ...S.names.map((n) => Write(n, { runTime: 0.5 })), S.eq.add(`${pink('d')} = \\tfrac{1}{3}${gold('t')}`, { id: 'a' }).anim]));
    S.dl = curveOf(ctx, FIG.lin, ST.k);
    await ctx.play(S.dl.show({ runTime: 1.2 }));
    const P = [ST.t, ST.d];
    await ctx.play(AnimGroup([FadeIn(dot(P), { runTime: 0.4 }), Write(name(ctx, '(6,\\ 2)', P, 'ul'), { runTime: 0.4 })]));
    S.L = legsOf(ctx, [3, 1], P);
    await ctx.play(S.L.show({ runTime: 0.9, lag: 0.9 }));
  });

  const STORM_OPTS = [{ id: 'd5', text: '5 km' }, { id: 'd45', text: '45 km' }, { id: 'd11', text: '11 km' }];
  const STORM_SAY = {
    d5: 'Right: d = 15/3 = 5 km. 15 s is 2.5 times 6 s, so the distance is 2.5 times 2 km.',
    d45: 'That\'s 15 × 3. Sound covers $\\tfrac{1}{3}$ km each second: 15 × $\\tfrac{1}{3}$ = 5 km.',
    d11: 'That keeps the difference 6 − 2 = 4 fixed: 15 − 4 = 11. Direct variation keeps the ratio: 15/3 = 5 km.',
  };
  beat('storm-guess', {
    learn: 'The next thunder takes 15 seconds. How far away is that storm?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How far away is a storm whose thunder takes 15 s?',
    answer: '5 km: d = 15/3. On the graph, the line through the origin reaches height 5 at t = 15.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('15 seconds')]);
    ctx.say();
    const { w, g } = await (async () => {
      const w0 = options(ctx, STORM_OPTS);
      await ctx.play(cam(ctx, SL, ins(S.eq.inset(), { bottom: w0.inset().bottom }), 0.6));
      await ctx.play(w0.show());
      return { w: w0, g: await ctx.ask(w0, { default: 'd5' }) };
    })();
    say(ctx, STORM_SAY[g] || STORM_SAY.d5, '15 s ÷ 3 = 5 km.');
    await ctx.play(w.reveal('d5'));
    await ctx.play(fromLine(S.eq, 'b', `${pink('d')} = \\tfrac{1}{3} \\cdot ${gold('15')}`, ['a'], { runTime: 1.2 }));
    await ctx.play(step(S.eq, 'b', `${pink('d')} = \\tfrac{1}{3} \\cdot ${gold('15')}`, `= ${blue('5')}`));
    const Q = [ST.t2, ST.d2];
    await ctx.play(AnimGroup([FadeIn(dot(Q, K.truth, 7), { runTime: 0.4 }), Write(name(ctx, blue('5\\text{ km}'), Q, 'l'), { runTime: 0.5 })]));
  });

  const ORIGIN_OPTS = FIG.originLines.map((l) => ({ id: l.id, text: l.tex, tex: true }));
  const ORIGIN_SAY = {
    r: 'Right: y = 2x is y = kx with k = 2. Doubling x doubles y, and x = 0 gives y = 0.',
    w1: 'At x = 1, y = 5; at x = 2, y = 7, not 10. The + 3 breaks the proportion: the line misses the origin.',
    w2: 'At x = 1, y = 3; at x = 2, y = 4, not 6. Its line misses the origin.',
  };
  beat('origin-guess', {
    learn: 'All three of these are lines. In which one is y proportional to x?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which of y = 2x, y = 2x + 3, y = x + 2 is a direct variation?',
    answer: 'y = 2x: its graph passes through the origin. A line with a nonzero y-intercept is linear but not proportional.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    const w = options(ctx, ORIGIN_OPTS, { layout: ctx.narrow ? 'auto' : 'row' });
    // (the lines' names come in when the answer is shown: the frame leaves them room clear of the zones from the start)
    const oBox = ctx.narrow ? WD.originNarrow : WD.origin;
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, oBox, roomFor(ctx, oBox, { bottom: w.inset().bottom }, FIG.originLines.map((l) => [l.tex, l.at, l.dir])), 0.8)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    say(ctx, ORIGIN_SAY[g] || ORIGIN_SAY.r, 'Only y = 2x passes through (0, 0).');
    await ctx.play(w.reveal('r'));
    const ls = FIG.originLines.map((l) => { const C = AP.curve(ctx.scene, FIG.lin, { params: { a: l.m, k: l.b }, color: K.text, width: 2.5 }); fig(C.mobs[0], 'line'); return C; });
    const ns = FIG.originLines.map((l) => name(ctx, l.tex, l.at, l.dir, K.text, sz(ctx, 18, 15)));
    await ctx.play(LaggedStart(ls.map((C, i) => AnimGroup([C.show({ runTime: 0.9 }), Write(ns[i], { runTime: 0.5 })])), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([toColor(ls[0].mobs, K.truth), toColor(ns[0], K.truth), FadeIn(dot([0, 0], K.truth, 7), { runTime: 0.4 })]));
  });

  // ================================================================== a square: braking distance
  const BR = FIG.brake;
  const barsBox = (ctx) => (ctx.narrow ? WD.barsNarrow : WD.bars);
  // the rows of the two bars [y0, y1]: on an upright phone the 19-unit width sets a small scale, so the bars are taller there
  const barRows = (ctx) => (ctx.narrow ? { r1: [6, 8], r2: [1.5, 3.5] } : { r1: [3, 4], r2: [1, 2] });
  function barsOf(ctx) {
    const n = ctx.narrow, ls = sz(ctx, 18, 15), R = barRows(ctx);
    const b1 = rect([0, R.r1[0], BR.D1 / BR.unit, R.r1[1]], { stroke: K.pink, fill: K.pink, fillOpacity: 0.2 });
    const b2 = rect([0, R.r2[0], 0.01, R.r2[1]], { stroke: K.pink, fill: K.pink, fillOpacity: 0.2 });
    S.b2len = 0;
    b2.addUpdater((m) => { m.pts = rectPts(0, R.r2[0], Math.max(0.01, S.b2len), R.r2[1]); });
    const sp = (tex, r) => (n ? wl(tex, [0, r[1] + 0.15], ls, K.gold, { align: 'left', valign: 'bottom', cls: 'ap-eq' }) : wl(tex, [-0.35, (r[0] + r[1]) / 2], ls, K.gold, { align: 'right', cls: 'ap-eq' }));
    const s1 = sp('30\\text{ mi/h}', R.r1), s2 = sp('60\\text{ mi/h}', R.r2);
    const d1 = wl('45\\text{ ft}', [4.85, (R.r1[0] + R.r1[1]) / 2], ls, K.pink, { align: 'left', cls: 'ap-eq' });
    const q = wl('?', [0.8, (R.r2[0] + R.r2[1]) / 2], sz(ctx, 22, 18), K.muted, { cls: 'ap-eq' });
    return { R, b1, b2, s1, s2, d1, q, mobs: [b1, b2, s1, s2, d1, q] };
  }
  const SQ_OPTS = [{ id: 'f180', text: '180 ft' }, { id: 'f90', text: '90 ft' }, { id: 'f135', text: '135 ft' }];
  const SQ_SAY = {
    f180: 'Right: twice the speed, 2² = 4 times the distance: 4 · 45 = 180 ft.',
    f90: 'That doubles the distance. The square of the speed grows 2² = 4 times, so 4 · 45 = 180 ft.',
    f135: 'Twice the speed squared is 2² = 4, not 3: 4 · 45 = 180 ft.',
  };
  beat('square-guess', {
    learn: 'A car\'s braking distance varies as the square of its speed. At 30 mi/h it stops in 45 ft. How far at 60 mi/h?',
    teach: 'Tap one of the three boxes below.',
    ask: 'If stopping distance varies as the square of speed, what happens when the speed doubles?',
    answer: 'It is multiplied by 2² = 4: 45 ft at 30 mi/h becomes 180 ft at 60 mi/h.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('30 mi/h'), TG('60 mi/h'), TP('45 ft')]);
    ctx.say();
    await wipe(ctx, 0.6);
    const w = options(ctx, SQ_OPTS);
    camNow(ctx, barsBox(ctx), { bottom: w.inset().bottom });
    S.bars = barsOf(ctx);
    const B = S.bars;
    await ctx.play(AnimGroup([Create(B.b1, { runTime: 0.8 }), Write(B.s1, { runTime: 0.5 }), Succession([E.Wait(0.5), Write(B.d1, { runTime: 0.4 })]), Write(B.s2, { runTime: 0.5 }), FadeIn(B.q, { runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'f180' });
    say(ctx, SQ_SAY[g] || SQ_SAY.f180, 'Twice the speed, 4 times the distance.');
    await ctx.play(w.reveal('f180'));
    ctx.scene.add(B.b2);
    await ctx.play(AnimGroup([FadeOut(B.q, { runTime: 0.3 }), anim(1.4, (t) => { S.b2len = (BR.D2 / BR.unit) * t; })]));
    const L = BR.D1 / BR.unit;
    B.ticks = [1, 2, 3].map((i) => seg([L * i, B.R.r2[0]], [L * i, B.R.r2[1]], K.muted, { width: 2, z: 9 }));
    B.d2 = wl('180\\text{ ft}', [BR.D2 / BR.unit, B.R.r2[1] + 0.1], sz(ctx, 18, 15), K.pink, { align: 'right', valign: 'bottom', cls: 'ap-eq' });
    await ctx.play(AnimGroup([LaggedStart(B.ticks.map((t) => Create(t, { runTime: 0.3 })), { lagRatio: 0.4 }), Write(B.d2, { runTime: 0.5 })]));
  });

  beat('square', {
    learn: 'As a formula, D = ks². From 45 = 900k, k = $\\tfrac{1}{20}$, and at 60 mi/h D = 3600/20 = 180. Double s, and s² grows 4 times.',
    teach: 'Watch k come out, then the distance.',
    ask: 'Find the stopping distance at 60 mi/h from D = ks².',
    answer: '45 = k · 30² gives k = 1/20; then D = 60²/20 = 180 ft.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('D'), ['s²', K.gold]]);
    ctx.say();
    await wipeBut(ctx, [S.bars.mobs, S.bars.ticks, S.bars.d2].flat().filter((m) => m !== S.bars.q));
    S.eq = eqsOf(ctx);
    await ctx.play(cam(ctx, barsBox(ctx), S.eq.inset(), 0.6));
    const s30 = `${gold('30')}^{${vio('2')}}`;
    await ctx.play(S.eq.add(`${pink('D')} = k${sq(gold('s'))}`, { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', `${pink('45')} = k \\cdot ${s30}`, ['a', S.bars.d1, S.bars.s1], { runTime: 1.3 }));
    await ctx.play(Indicate(S.eq.line('b'), { runTime: 0.6, color: K.violet }));
    await ctx.play(step(S.eq, 'b', `${pink('45')} = k \\cdot ${s30}`, '= 900k'));
    await ctx.play(fromLine(S.eq, 'c', `k = \\tfrac{${pink('45')}}{900}`, ['b'], { runTime: 1.2 }));
    await ctx.play(step(S.eq, 'c', `k = \\tfrac{${pink('45')}}{900}`, '= \\tfrac{1}{20}'));
    await ctx.play(S.eq.remove('a'));
    const d60 = `${pink('D')} = \\tfrac{1}{20} \\cdot ${gold('60')}^{${vio('2')}}`;
    await ctx.play(fromLine(S.eq, 'd', d60, ['c', S.bars.s2], { runTime: 1.3 }));
    await ctx.play(step(S.eq, 'd', d60, `= \\tfrac{3600}{20} = ${blue('180')}`));
  });

  // ================================================================== inverse variation: a gas
  const GS = FIG.gas, DOTS = FIG.gasDots();
  function gasOf(ctx) {
    const walls = E.Poly([[7, 2], [0, 2], [0, 0], [7, 0]], { stroke: K.text, width: 2.5, z: 6 });
    const pw = 0.25;
    const piston = E.Poly(rectPts(6, 0.06, 6 + pw, 1.94), { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.35, z: 7 });
    piston.addUpdater((m) => { const x = FIG.piston(S.V); m.pts = rectPts(x, 0.06, x + pw, 1.94); });
    const rod = liveSeg(() => [FIG.piston(S.V) + pw, 1], () => [FIG.piston(S.V) + pw + 1.3, 1], K.text, { width: 3, z: 7 });
    const knob = liveSeg(() => [FIG.piston(S.V) + pw + 1.3, 0.55], () => [FIG.piston(S.V) + pw + 1.3, 1.45], K.text, { width: 3, z: 7 });
    const dots = DOTS.map(([a, b], i) => {
      const d = dot([0, 0], K.text, 3);
      d.addUpdater((m) => { const x = FIG.piston(S.V), j = 0.05 * Math.sin(S.ph * 9 + i * 1.7), k = 0.05 * Math.cos(S.ph * 7 + i * 2.3); m.p = [Math.min(x - 0.08, Math.max(0.08, a * x + j)), Math.min(1.92, Math.max(0.08, b * 2 + k))]; });
      return d;
    });
    const vl = wl('', [3, -0.25], sz(ctx, 19, 16), K.gold, { valign: 'top', cls: 'ap-eq' });
    vl.addUpdater((m) => { m.at = [FIG.piston(S.V) / 2, -0.25]; m.setContent(`V = ${CH10.num(S.V, { dp: 1 })}\\text{ L}`); });
    const R = { walls, piston, rod, knob, dots, vl, mobs: [walls, piston, rod, knob, ...dots, vl] };
    R.show = () => Succession([AnimGroup([Create(walls, { runTime: 0.8 }), Create(piston, { runTime: 0.6 }), Create(rod, { runTime: 0.6 }), Create(knob, { runTime: 0.6 })]),
      AnimGroup([LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.05 }), Write(vl, { runTime: 0.5 })])]);
    return R;
  }
  const gaugeOf = (ctx) => readoutOf(ctx, [{ id: 'P', tex: 'P', value: () => `${CH10.num(S.P, { dp: 1 })}\\ \\text{atm}`, color: K.pink }], { title: 'pressure gauge' });
  const jiggle = (runTime) => anim(runTime, (t) => { S.ph = S.ph0 + 6 * t; }, E.rate.linear);

  beat('gas', {
    learn: 'Squeeze a gas at a steady temperature and its pressure rises. This gas fills 3 liters at a pressure of 4 atmospheres (atm).',
    teach: 'Look at the volume and pressure.',
    ask: 'What does the picture show?',
    answer: 'A gas in a cylinder with a piston: volume 3 L, pressure 4 atm, at a fixed temperature.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('3 liters'), TP('4 atmospheres')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.V = GS.V; S.P = GS.P; S.ph = 0; S.ph0 = 0; S.optBottom = 0;
    S.gauge = gaugeOf(ctx);
    camNow(ctx, WD.gas, S.gauge.inset());
    S.gas = gasOf(ctx);
    await ctx.play(AnimGroup([S.gas.show(), Succession([E.Wait(0.6), S.gauge.show()])]));
    await ctx.play(jiggle(ctx.rebuilding ? 0.01 : 2));
  });

  const SQZ_OPTS = [{ id: 'p8', text: '8 atm' }, { id: 'p2', text: '2 atm' }, { id: 'p4', text: '4 atm, the same' }];
  const SQZ_SAY = {
    p8: 'Right: half the room, twice the pressure. Pressure varies inversely as volume.',
    p2: 'That halves the pressure with the volume, as if it were direct. Less room means more push: 8 atm.',
    p4: 'The same gas in half the room hits the walls twice as often: 8 atm.',
  };
  beat('squeeze-guess', {
    learn: 'Push the piston until the gas fills half the space, 1.5 liters. What is its pressure now?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What happens to the pressure when the volume is halved?',
    answer: 'It doubles, 4 atm to 8 atm: pressure is inversely proportional to volume (Boyle\'s law).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('1.5 liters')]);
    ctx.say();
    const w = options(ctx, SQZ_OPTS);
    S.optBottom = ctx.narrow ? w.inset().bottom : 0;
    await ctx.play(cam(ctx, WD.gas, ins(S.gauge.inset(), ctx.narrow ? {} : { bottom: w.inset().bottom }), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p8' });
    say(ctx, SQZ_SAY[g] || SQZ_SAY.p8, 'Half the volume, twice the pressure.');
    await ctx.play(w.reveal('p8'));
    S.ph0 = S.ph;
    await ctx.play(AnimGroup([anim(1.6, (t) => { S.V = GS.V + (GS.V2 - GS.V) * t; S.P = GS.k / S.V; }), jiggle(1.6)]));
    S.gauge.set('P', { color: K.truth });
    await ctx.play(S.gauge.flash('P'));
  });

  const CARD_INV = { name: 'Inverse variation', text: '${y = \\tfrac{k}{x}}$ for a constant ${k \\ne 0}$: y varies inversely as x, or is inversely proportional to x. The product $xy$ is always $k$.' };
  beat('inverse-card', {
    learn: 'P varies inversely as V: P = k/V. From 4 = k/3, k = 12, so P = 12/V. Halve V and P doubles: 12/1.5 = 8.',
    teach: 'Read the card.',
    ask: 'What does it mean that P varies inversely as V?',
    answer: 'P = k/V for a fixed k ≠ 0, so P · V is always k; here k = 12, and multiplying V by any number divides P by it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('P'), TG('V')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.optBottom = 0;
    S.eq = topEqs(ctx);
    const fr = (top, bot) => `\\dfrac{${top}}{${bot}}`;
    await ctx.play(S.eq.add(`${pink('P')} = ${fr('k', gold('V'))}`, { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', `${pink('4')} = ${fr('k', gold('3'))}`, ['a'], { runTime: 1.2 }));
    await ctx.play(S.eq.replace('b', `k = ${pink('4')} \\cdot ${gold('3')} = 12`, { runTime: 1.2 }));
    await ctx.play(S.eq.replace('a', `${pink('P')} = ${fr('12', gold('V'))}`, { extra: ['b'], runTime: 1.2 }));
    const p15 = `${pink('P')} = ${fr('12', gold('1.5'))}`;
    await ctx.play(fromLine(S.eq, 'c', p15, ['a'], { runTime: 1.2 }));
    await ctx.play(step(S.eq, 'c', p15, `= ${blue('8')}`));
    const card = cardOf(ctx, CARD_INV, true);
    await ctx.play(card.show());
  });

  // ================================================================== the explore: PV stays 12
  const PV = FIG.pv, MINI = FIG.mini;
  const pvText = () => `values: ${Math.min(S.vals.length, 3)} of 3`;
  const PV_DONE = 'Wide and short, or narrow and tall: the rectangle\'s area stays 12. PV = k is inverse variation.';
  // the small cylinder of the explore (wide stages only): its piston at 6.5 + V/2 and its dots crowding with it
  function miniOf() {
    const walls = E.Poly([[MINI.x1, MINI.y1], [MINI.x0, MINI.y1], [MINI.x0, MINI.y0], [MINI.x1, MINI.y0]], { stroke: K.text, width: 2, z: 6 });
    const piston = liveSeg(() => [MINI.at(S.V), MINI.y0 + 0.08], () => [MINI.at(S.V), MINI.y1 - 0.08], K.text, { width: 4, z: 7 });
    const dots = DOTS.slice(0, 18).map(([a, b]) => { const d = dot([0, 0], K.text, 2.5); d.addUpdater((m) => { const w = MINI.at(S.V) - MINI.x0; m.p = [MINI.x0 + 0.05 + a * (w - 0.1), MINI.y0 + 0.1 + b * 1.8]; }); return d; });
    return [walls, piston, ...dots];
  }
  function pvPlane(ctx, box, extra, lift = 60) {
    S.pl = AP.plane(ctx.scene);
    camNow(ctx, box, extra);
    S.names = axisNames(ctx, box, 'V (L)', 'P (atm)', lift);
    return AnimGroup([S.pl.show({ runTime: 0.6 }), ...S.names.map((n) => Write(n, { runTime: 0.5 }))]);
  }
  beat('pv-explore', {
    learn: 'Drag V along the axis. The point rides the graph of P = 12/V. The rectangle under it has area P times V.',
    teach: 'Drag the white dot along the V-axis.',
    ask: 'What stays the same as V changes on P = 12/V?',
    answer: 'The product PV = 12: the rectangle from the origin to the point always has area 12, so when V grows, P shrinks in step.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('V'), TP('P')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.V = PV.start;
    S.vals = [];
    const Pv = () => 12 / S.V;
    S.ro = readoutOf(ctx, [
      { id: 'V', tex: 'V', value: () => `${CH10.num(S.V, { dp: 1 })}\\ \\text{L}`, color: K.gold },
      { id: 'P', tex: 'P', value: () => `${CH10.num(Pv(), { dp: 2 })}\\ \\text{atm}`, color: K.pink },
      { id: 'PV', tex: 'PV', value: '12', color: K.text },
    ], { place: ctx.narrow ? 'top' : 'right' });
    S.count = counter(ctx, pvText());
    await ctx.play(pvPlane(ctx, WD.pv, ins(S.ro.inset(), counterIns(ctx))));
    S.cv = curveOf(ctx, FIG.inv, GS.k, K.text, { domain: [0.02, 60] });
    const pt = () => [S.V, Pv()];
    const box = E.Poly(rectPts(0, 0, 1, 1), { closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.12, z: 3 });
    box.addUpdater((m) => { m.pts = rectPts(0, 0, S.V, Pv()); });
    const dropV = liveSeg(pt, () => [S.V, 0], K.gold, { width: 2, dash: '6 5', z: 7 });
    const dropP = liveSeg(pt, () => [0, Pv()], K.pink, { width: 2, dash: '6 5', z: 7 });
    const P = liveDot(pt, K.text, 6);
    // "PV = 12" at the rectangle's center, or above it when the rectangle is narrower than 60 px
    const area = wl('PV = 12', [1, 1], sz(ctx, 18, 15), K.text, { cls: 'ap-eq' });
    area.addUpdater((m) => {
      const wpx = S.V * ctx.scene.cam.s;
      if (wpx < 60 * ctx.uiScale) { m.at = [S.V / 2, Pv()]; m.valign = 'bottom'; m.dy = -10 * ctx.uiScale; m.align = 'left'; m.dx = 12 * ctx.uiScale; } else { m.at = [S.V / 2, Pv() / 2]; m.valign = 'middle'; m.dy = 0; m.align = 'center'; m.dx = 0; }
    });
    const mini = ctx.narrow ? [] : miniOf();
    await ctx.play(AnimGroup([S.cv.show({ runTime: 1.2 }), Succession([E.Wait(0.6), AnimGroup([FadeIn(box, { runTime: 0.5 }), Create(dropV, { runTime: 0.4 }), Create(dropP, { runTime: 0.4 }), FadeIn(P, { runTime: 0.3 }), Write(area, { runTime: 0.5 })])])]));
    if (mini.length) await ctx.play(AnimGroup([Create(mini[0], { runTime: 0.6 }), Create(mini[1], { runTime: 0.4 }), FadeIn(mini.slice(2), { runTime: 0.4 })]));
    const keep = (v) => { if (S.vals.some((x) => Math.abs(x - v) < 1e-9)) return false; S.vals.push(v); return true; };
    S.h = CH10.handle(ctx.scene, [S.V, 0], { id: 'V', snap: PV.snap, project: CH10.onSegment([PV.lo, 0], [PV.hi, 0]), valueText: (p) => `V = ${p[0]} L` });
    S.h.on('change', (ev) => { S.V = Math.round(ev.p[0] / PV.snap) * PV.snap; });
    S.h.on('release', () => {
      S.V = Math.round(S.h.p()[0] / PV.snap) * PV.snap;
      keep(S.V);
      S.count.setContent(pvText());
      Object.assign(ctx.store, { V: S.V, vals: S.vals.slice() });
      if (S.vals.length >= 3) { try { say(ctx, PV_DONE, 'PV stays 12.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show()]));
    const done = () => S.vals.length >= 3;
    if (ctx.rebuilding) {
      if (ctx.store.vals) for (const v of ctx.store.vals) keep(v);
      if (ctx.store.V !== undefined) { S.V = ctx.store.V; S.h.setDraft([S.V, 0]); }
      S.count.setContent(pvText());
      if (done()) say(ctx, PV_DONE, 'PV stays 12.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.vals.length });
    S.h.lock();
    await moveOn(ctx);
  });

  beat('pv-curve', {
    learn: 'The graph of P = 12/V is a curve, not a line. As V grows, P falls toward 0 but never gets there. Doubling V halves P.',
    teach: 'Follow the dots along the curve.',
    ask: 'How does the graph of inverse variation differ from direct variation\'s?',
    answer: 'y = kx is a line through the origin; y = k/x (x > 0) is a curve that falls toward the x-axis as x grows and shoots up as x nears 0, never touching either axis.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('V'), TP('P')]);
    ctx.say();
    await wipeBut(ctx, [planeKeep(), S.names, S.cv.mobs]);
    await ctx.play(cam(ctx, WD.pv, {}, 0.6));
    await ctx.play(toColor(S.cv.mobs, K.truth, 0.5));
    await ctx.play(toColor(S.cv.mobs, K.text, 0.5));
    const dirs = { '1,12': 'r', '2,6': 'r', '3,4': 'ur', '6,2': 'ur', '12,1': 'u' };
    const ds = FIG.pvDots.map((p) => dot(p, K.text, 5)), ns = FIG.pvDots.map((p) => name(ctx, gray(`(${p[0]},\\ ${p[1]})`), p, dirs[p.join(',')], K.muted, sz(ctx, 17, 14)));
    await ctx.play(LaggedStart(ds.map((d, i) => AnimGroup([FadeIn(d, { runTime: 0.3 }), Write(ns[i], { runTime: 0.4 })])), { lagRatio: 0.45 }));
  });

  // ================================================================== joint variation and gravity
  const CARD_JOINT = { name: 'Joint variation', text: '${z = kxy}$: z varies jointly as x and y. ${z = k\\tfrac{x}{y}}$: z varies directly as x and inversely as y.' };
  beat('joint', {
    learn: 'One quantity can depend on several. z = kxy: z varies jointly as x and y. z = kx/y: directly as x and inversely as y.',
    teach: 'Read the card.',
    ask: 'What does \'z varies jointly as x and y\' mean?',
    answer: 'z = kxy for a constant k: z is proportional to the product, so doubling x (or y) doubles z. z = kx/y varies directly as x and inversely as y.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = topEqs(ctx, { maxNarrow: 4 });
    await ctx.play(S.eq.add('z = kxy', { id: 'a' }).anim);
    await ctx.play(S.eq.note('\\text{jointly as } x \\text{ and } y', { id: 'wa', near: 'a' }).anim);
    await ctx.play(S.eq.add('z = k\\dfrac{x}{y}', { id: 'b' }).anim);
    await ctx.play(S.eq.note('\\text{directly as } x,\\ \\text{inversely as } y', { id: 'wb', near: 'b' }).anim);
    const card = cardOf(ctx, CARD_JOINT, true);
    await ctx.play(card.show());
  });

  const GR = FIG.grav;
  beat('gravity', {
    learn: 'Newton\'s law of gravity: the pull F varies jointly as the two masses and inversely as the square of the distance r: F = Gm₁m₂/r².',
    teach: 'Match the formula to the picture.',
    ask: 'Write Newton\'s law of gravity as a variation.',
    answer: 'F = G·m₁m₂/r²: jointly proportional to the masses m₁ and m₂ and inversely proportional to r²; G is the constant of proportionality.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('F'), TL('m₂'), TG('r')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = eqsOf(ctx);
    camNow(ctx, WD.gravity, S.eq.inset());
    const ls = sz(ctx, 19, 16), u = ctx.uiScale;
    const b1 = circle(GR.m1, GR.r1, { fill: K.text, fillOpacity: 0.15 }), b2 = circle(GR.m2, GR.r2, { stroke: K.lav, fill: K.lav, fillOpacity: 0.2 });
    const n1 = wl('m_1', [GR.m1[0], -GR.r1], ls, K.text, { valign: 'top', dy: 6 * u, cls: 'ap-eq' }), n2 = wl(lav('m_2'), [GR.m2[0], -GR.r2], ls, K.lav, { valign: 'top', dy: 6 * u, cls: 'ap-eq' });
    const rb = braceOf(ctx, [GR.m1[0], GR.r1 + 0.1], [GR.m2[0], GR.r1 + 0.1], { side: 'above', color: K.gold, label: 'r' });
    const cl = [seg([GR.m1[0], 0.25], [GR.m1[0], GR.r1 + 0.1], K.muted, { width: 1.5, dash: '4 4', z: 5 }), seg([GR.m2[0], 0.25], [GR.m2[0], GR.r1 + 0.1], K.muted, { width: 1.5, dash: '4 4', z: 5 })];
    const arrow = (from, to) => {
      const d = to[0] > from[0] ? 1 : -1, h = 0.35;
      return [seg(from, to, K.pink, { width: 3, z: 9 }), E.Poly([to, [to[0] - d * h, to[1] + h * 0.6], [to[0] - d * h, to[1] - h * 0.6]], { closed: true, stroke: K.pink, fill: K.pink, fillOpacity: 1, width: 1, z: 9 })];
    };
    const a1 = arrow([GR.m1[0] + GR.r1 + 0.1, 0], [GR.m1[0] + GR.r1 + 1.6, 0]), a2 = arrow([GR.m2[0] - GR.r2 - 0.1, 0], [GR.m2[0] - GR.r2 - 1.6, 0]);
    const f1 = wl(pink('F'), [GR.m1[0] + GR.r1 + 0.85, 0], ls, K.pink, { valign: 'top', dy: 8 * u, cls: 'ap-eq' }), f2 = wl(pink('F'), [GR.m2[0] - GR.r2 - 0.85, 0], ls, K.pink, { valign: 'top', dy: 8 * u, cls: 'ap-eq' });
    await ctx.play(AnimGroup([Create(b1, { runTime: 0.8 }), Create(b2, { runTime: 0.8 }), Write(n1, { runTime: 0.5 }), Write(n2, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([...cl.map((c) => Create(c, { runTime: 0.4 })), rb.show(0.6), ...[...a1, ...a2].map((m) => Create(m, { runTime: 0.6 })), Write(f1, { runTime: 0.5 }), Write(f2, { runTime: 0.5 })]));
    const F = pink('F');
    await ctx.play(fromLine(S.eq, 'a', `${F} = Gm_1`, [f1, n1], { runTime: 1 }));
    await ctx.play(S.eq.replace('a', `${F} = Gm_1${lav('m_2')}`, { extra: [n2], key: [[`${F} = Gm_1`, `${F} = Gm_1`]], runTime: 1 }));
    await ctx.play(S.eq.replace('a', `${F} = G\\dfrac{m_1${lav('m_2')}}{${sq(gold('r'))}}`, { extra: [rb.label], runTime: 1.2 }));
  });

  const GG = WD.gravGraph;
  beat('gravity-graph', {
    learn: 'With the masses fixed, F = C/r². At twice the distance the pull is (½)² = ¼ as strong. Gravity fades fast.',
    teach: 'Compare the heights at r = 1 and 2.',
    ask: 'How does the pull change when the distance doubles?',
    answer: 'F = C/r² becomes C/(2r)² = ¼ · C/r²: a quarter as strong.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('F'), TG('r')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = eqsOf(ctx);
    S.pl = AP.plane(ctx.scene);
    camNow(ctx, GG, S.eq.inset());
    S.names = axisNames(ctx, GG, 'r', 'F', 30);
    const Fr = `\\dfrac{C}{${sq(gold('r'))}}`;
    await ctx.play(AnimGroup([S.pl.show({ runTime: 0.6 }), ...S.names.map((n) => Write(n, { runTime: 0.5 })), S.eq.add(`${pink('F')} = ${Fr}`, { id: 'a' }).anim]));
    const C = curveOf(ctx, FIG.inv2, 1, K.text, { domain: [0.02, 60] });
    await ctx.play(C.show({ runTime: 1.2 }));
    const pts = [[1, 1, '1'], [2, 0.25, '\\tfrac{1}{4}']];
    for (const [x, y, t] of pts) {
      const h = seg([x, 0], [x, y], K.pink, { width: 2.5, dash: '6 5', z: 7 });
      await ctx.play(AnimGroup([Create(h, { runTime: 0.5 }), FadeIn(dot([x, y]), { runTime: 0.3 }), Write(name(ctx, pink(t), [x, y], 'ur', K.pink, sz(ctx, 18, 16)), { runTime: 0.4 })]));
    }
    await ctx.play(fromLine(S.eq, 'b', `\\dfrac{C}{(2${gold('r')})^{${vio('2')}}} = \\tfrac{1}{4} \\cdot ${Fr}`, ['a'], { runTime: 1.3 }));
  });

  // ================================================================== your turn
  beat('your-turn', {
    learn: 'Your turn. A gas at 3 atm fills 8 liters. It\'s squeezed to 6 liters at the same temperature. What is its pressure now?',
    teach: 'Type the answer, then press Check.',
    ask: 'A gas at 3 atm fills 8 L and is squeezed to 6 L. What is its pressure?',
    answer: '4 atm: k = PV = 3 · 8 = 24, and P = 24/6 = 4.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    // the ledger records 'right' or 'tried' (the summary's two options)
    const ans = (S.ans = AP.answer(ctx, {
      prompt: '3 atm in 8 L, squeezed to 6 L. New pressure, in atm?', answer: '4', vars: [], lo: -10, hi: 10, form: [],
      keys: { drop: ['x', 'π', '√', '±'] },
      hints: [
        ['2.25', 'That lowers the pressure with the volume. Less room means more pressure: PV stays the same.'],
        ['24', '24 is k = PV. Now divide it by the new volume.'],
        ['5', 'Pressure doesn’t rise by the liters taken away. Find k = PV first.'],
      ],
      fallback: 'Find k = P · V for the first state, then the new P = k ÷ 6.',
    }));
    // the givens, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    S.ytL = new Label(`\\begin{array}{c} ${pink('P')} = 3\\ \\text{atm} \\\\[6pt] ${gold('V')} = 8\\ \\text{L} \\to 6\\ \\text{L} \\end{array}`, { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ctx.narrow ? 28 : 38, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  const YT = FIG.yt, WHY = WD.why;
  beat('your-turn-why', {
    learn: 'PV stays 24, so P = 24/6 = 4 atm. Getting 2.25 from 3 · 6/8 treats it as direct, but less room can\'t mean less pressure.',
    teach: 'Compare the two rectangles\' areas.',
    ask: 'Why isn\'t the new pressure 3 · 6/8 = 2.25 atm?',
    answer: 'That assumes P is proportional to V. Pressure varies inversely: PV stays 3 · 8 = 24, so at 6 L, P = 24/6 = 4 atm, higher, as squeezing should make it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('P'), TG('V')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = eqsOf(ctx);
    await ctx.play(pvPlane(ctx, WHY, S.eq.inset(), 0));
    const ls = sz(ctx, 17, 14);
    const A = [YT.V, YT.P], B = [YT.V2, YT.P2];
    const r1 = E.Poly(rectPts(0, 0, ...A), { closed: true, stroke: K.text, width: 1.5, fill: K.text, fillOpacity: 0.12, z: 3 });
    const l1 = wl('8 \\cdot 3 = 24', [4, 1.3], ls, K.text, { cls: 'ap-eq' });
    await ctx.play(AnimGroup([Create(r1, { runTime: 0.8 }), FadeIn(dot(A), { runTime: 0.3 }), Write(l1, { runTime: 0.5 })]));
    const fr = (t, b) => `\\dfrac{${t}}{${b}}`;
    await ctx.play(S.eq.add(`${pink('P')} = ${fr('k', gold('V'))}`, { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', `${pink('3')} = ${fr('k', gold('8'))}`, ['a'], { runTime: 1.2 }));
    await ctx.play(fromLine(S.eq, 'c', `k = ${pink('3')} \\cdot ${gold('8')} = 24`, ['b'], { runTime: 1.2 }));
    await ctx.play(S.eq.remove('a'));
    const p6 = `${pink('P')} = ${fr('24', gold('6'))}`;
    await ctx.play(fromLine(S.eq, 'd', p6, ['c'], { runTime: 1.2 }));
    await ctx.play(step(S.eq, 'd', p6, `= ${blue('4')}`));
    await ctx.play(S.eq.remove('b'));
    const C = curveOf(ctx, FIG.inv, YT.k, K.truth, { domain: [0.02, 60] });
    await ctx.play(C.show({ runTime: 1.2 }));
    const r2 = E.Poly(rectPts(0, 0, ...B), { closed: true, stroke: K.truth, width: 1.5, fill: K.truth, fillOpacity: 0.12, z: 3 });
    const l2 = wl(blue('6 \\cdot 4 = 24'), [3, 3.5], ls, K.truth, { cls: 'ap-eq' });
    await ctx.play(AnimGroup([Create(r2, { runTime: 0.8 }), FadeIn(dot(B, K.truth, 6), { runTime: 0.3 }), Write(l2, { runTime: 0.5 })]));
    // the tempting answer: P proportional to V through (8, 3), which gives 2.25 at 6 L
    const bad = curveOf(ctx, FIG.lin, YT.P / YT.V, K.muted, { dash: '6 6', width: 2, figName: 'direct', domain: [0, 12] });
    const wp = [YT.V2, YT.wrong];
    await ctx.play(bad.show({ runTime: 1 }));
    await ctx.play(AnimGroup([FadeIn(dot(wp, K.muted, 5), { runTime: 0.3 }), Write(name(ctx, gray('2.25'), wp, 'dr', K.muted, ls), { runTime: 0.4 })]));
    const e0 = '3 \\cdot \\tfrac{6}{8} = ';
    await ctx.play(S.eq.add(gray(`${e0}2.25`), { id: 'e', color: K.muted }).anim);
    // the wrong 2.25 slashed by KaTeX's \\cancel, inside the line: the kits' strikes are drawn under the lines' black ground
    await ctx.play(S.eq.replace('e', gray(`${e0}\\cancel{2.25}`), { runTime: 0.6 }));
  });

  // ================================================================== combined variation: brightness
  const BF = (L = lav('L'), d = sq(gold('d'))) => `k\\dfrac{${L}}{${d}}`;
  const bLine = () => `${pink('B')} = ${BF()}`;
  beat('brightness', {
    learn: 'Back to light. Brightness B varies directly as the lamp\'s power L and inversely as the square of the distance d: B = kL/d².',
    teach: 'Watch the formula build.',
    ask: 'Write the brightness model as an equation.',
    answer: 'B = k·L/d²: proportional to the luminosity L and inversely proportional to d², for a constant k.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TP('B'), TL('L'), TG('d')]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.eq = topEqs(ctx);
    await ctx.play(S.eq.add(pink('B'), { id: 'a' }).anim);
    await ctx.play(S.eq.replace('a', `${pink('B')} = k${lav('L')}`, { key: [[pink('B'), pink('B')]], runTime: 1 }));
    await ctx.play(S.eq.replace('a', bLine(), { runTime: 1.2 }));
    S.br = [AP.sym.brace(S.eq, 'a', ['L', 0], ['L', 0], { side: 'above', color: K.muted, label: '\\text{directly as } L', size: sz(ctx, 18, 15) }),
      AP.sym.brace(S.eq, 'a', ['d', 0], ['2', 0], { side: 'below', color: K.muted, label: '\\text{inversely as } d^2', size: sz(ctx, 18, 15) })];
    await ctx.play(Succession(S.br.map((b) => b.show())));
  });

  const FAC_OPTS = [{ id: 'x18', text: '18 times as bright' }, { id: 'x6', text: '6 times as bright' }, { id: 'x29', text: '2/9 as bright' }];
  const FAC_SAY = {
    x18: 'Right: twice the power gives ×2, and a third of the distance gives ×3² = ×9. Together, ×18.',
    x6: 'The distance is squared: a third of d makes d² a ninth, so ×9, then ×2 for the power: ×18.',
    x29: 'Dividing by a smaller distance makes it brighter, not dimmer: ×2 · 9 = ×18.',
  };
  beat('factor-guess', {
    learn: 'Double the lamp\'s power and move to a third of the distance. How does the brightness change?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How does B = kL/d² change when L doubles and d becomes d/3?',
    answer: 'It is multiplied by 18: 2 from the power and 3² = 9 from the distance.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('power'), TG('distance')]);
    ctx.say();
    await ctx.play(AnimGroup(S.br.map((b) => b.hide())));
    const { w, g } = await ask(ctx, FAC_OPTS, 'x18');
    say(ctx, FAC_SAY[g] || FAC_SAY.x18, '×2 from the power, ×9 from the distance.');
    await ctx.play(w.reveal('x18'));
  });

  beat('factor', {
    learn: 'Replace L by 2L and d by d/3. Then (d/3)² = d²/9, and dividing by a ninth multiplies by 9: 2 · 9 = 18 times as bright.',
    teach: 'Watch the 2 and the 9 combine.',
    ask: 'Show that the brightness becomes 18 times as great.',
    answer: 'k(2L)/(d/3)² = k·2L/(d²/9) = 18·kL/d²: the factor 2 from L and 9 from the squared third.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('L'), TL('2L'), TG('d'), TG('d/3')]);
    ctx.say();
    await wipeBut(ctx, [S.eq.mobs, S.eq.classer]);
    const L2 = lav('2L'), d3 = `(${gold('d')}/3)^{${vio('2')}}`, d9 = `${gold('d')}^{${vio('2')}}/9`;
    await ctx.play(S.eq.add(`${lav('L')} \\to ${L2},\\quad ${gold('d')} \\to ${gold('d')}/3`, { id: 'b' }).anim);
    await ctx.play(S.eq.replace('b', BF(L2, d3), { extra: ['a'], runTime: 1.3 }));
    await ctx.play(step(S.eq, 'b', BF(L2, d3), `= ${BF(L2, d9)}`, { runTime: 1.2 }));
    await ctx.play(fromLine(S.eq, 'c', `= ${blue('18')} \\cdot ${BF()}`, ['b'], { runTime: 1.3 }));
  });

  // ================================================================== why the square, and the hook resolved
  beat('spread', {
    learn: 'Why the square? Light through a 1-by-1 window at 1 m spreads over 2 by 2 at 2 m and 3 by 3 at 3 m: 1, 4, then 9 squares.',
    teach: 'Count the squares at each distance.',
    ask: 'Why is brightness inversely proportional to the square of the distance?',
    answer: 'The same light spreads over an area that grows with the square of the distance (in 3D, a sphere of area 4πr²); at 3 times the distance it covers 9 times the area, so each square gets 1/9.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, WD.spread);
    const bulb = dot([0, 0], K.text, 7);
    const rays = [0.5, -0.5].map((y) => seg([0, 0], [3.2, 3.2 * y], K.muted, { width: 1.5, z: 3 }));
    await ctx.play(AnimGroup([FadeIn(bulb, { runTime: 0.4 }), ...rays.map((r) => Create(r, { runTime: 0.8 }))]));
    const ls = sz(ctx, 18, 15), cs = sz(ctx, 22, 18);
    for (const W0 of FIG.windows()) {
      const { x, n, cy, box } = W0;
      const bar = E.Poly(rectPts(x - 0.035, -n / 2, x + 0.035, n / 2), { closed: true, stroke: K.text, width: 1.5, fill: K.text, fillOpacity: 1, z: 6 });
      const dl = wl(`${n}\\text{ m}`, [x, -1.62], ls, K.gold, { valign: 'top', cls: 'ap-eq' });
      const parts = Array.from({ length: n }, () => ({ tex: '', len: FIG.tile }));
      const A = AP.area(ctx.scene, { at: [box[0], box[1]], across: parts, up: parts.map((p) => Object.assign({}, p)), tile: () => '', colors: { across: K.gold, up: K.pink, tile: K.text, fill: 0.15 }, z: 6 });
      const cnt = wl(`${n * n}`, [x, cy + n * FIG.tile / 2], cs, K.text, { valign: 'bottom', dy: -6 * ctx.uiScale, cls: 'ap-eq' });
      await ctx.play(AnimGroup([Create(bar, { runTime: 0.6 }), Write(dl, { runTime: 0.4 }), A.show({ runTime: 0.9 }), Succession([E.Wait(0.6), Write(cnt, { runTime: 0.4 })])]));
    }
  });

  const RESOLVE_SAY = {
    ninth: 'You picked a ninth: right. Three times as far, the light covers 3² = 9 times the area: 900 ÷ 9 = 100 lux.',
    third: 'You picked a third. That forgets the square: three times as far spreads the light over 9 times the area. 900 ÷ 9 = 100 lux.',
    cube: 'You picked a 27th. Light spreads over an area, so the distance is squared, not cubed: 900 ÷ 9 = 100 lux.',
  };
  beat('resolve', {
    learn: 'At 3 m the light covers 9 times the area: B = kL/(3d)² is $\\tfrac{1}{9}$ as much. 900 ÷ 9 = 100 lux, not 300.',
    teach: 'Compare your guess with the blue.',
    ask: 'How much light reaches the book at 3 m, and why not 300 lux?',
    answer: '100 lux: brightness varies inversely as d², so tripling d divides it by 3² = 9. 300 lux would be inverse variation with d itself; 33 lux would be the cube.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, [TB('100 lux')]);
    ctx.say();
    S.bx = LP.d2; S.lux = '?';
    const w = options(ctx, LAMP_OPTS);
    w.setDraft(S.lGuess); w.lock();
    S.optBottom = ctx.narrow ? w.inset().bottom : 0;
    S.meter = meterOf(ctx);
    S.eq = eqsOf(ctx, { offset: under(ctx, S.meter, 'B') });
    camNow(ctx, WD.lamp, ins(insMax(S.eq.inset(), S.meter.inset()), ctx.narrow ? {} : { bottom: w.inset().bottom }));
    S.lamp = lampOf(ctx);
    await ctx.play(AnimGroup([S.lamp.show(), S.meter.show()]));
    const t = 0.25, n = 3, x0 = LP.d2 + LP.book.w / 2 - (n * t) / 2, y0 = 2.25;
    const parts = Array.from({ length: n }, () => ({ tex: '', len: t }));
    const A = AP.area(ctx.scene, { at: [x0, y0], across: parts, up: parts.map((p) => Object.assign({}, p)), tile: () => '', colors: { across: K.gold, up: K.pink, tile: K.text, fill: 0.15 }, z: 6 });
    await ctx.play(A.show({ runTime: 0.8 }));
    await ctx.play(S.eq.add(`${pink('B')} = ${BF(lav('L'), `(3${gold('d')})^{${vio('2')}}`)}`, { id: 'a' }).anim);
    await ctx.play(fromLine(S.eq, 'b', `${pink('B')} = \\tfrac{1}{9} \\cdot ${BF()}`, ['a'], { runTime: 1.3 }));
    await ctx.play(fromLine(S.eq, 'c', `\\tfrac{900}{9} = ${blue('100')}`, ['b'], { runTime: 1.2 }));
    S.lux = LUX(100);
    S.meter.set('B', { color: K.truth });
    await ctx.play(S.meter.flash('B'));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    say(ctx, RESOLVE_SAY[S.lGuess] || RESOLVE_SAY.ninth, 'A ninth: 100 lux.');
    await ctx.play(w.reveal('ninth'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Direct: y = kx, a line through the origin. Double x and y doubles.',
    'Inverse: y = k/x, so xy stays k. Double x and y halves.',
    'Several at once, like B = kL/d²: find k from one case, change one thing at a time; a square turns ×3 into ×9.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'Direct variation y = kx (a line through the origin); inverse variation y = k/x (the product is constant); joint and combined variations are found the same way, from k, and powers multiply the effect.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Each model here gives one output for each input: a delay gives one distance, a volume one pressure. Next: functions.',
    teach: 'Next: Functions',
    ask: 'What question does the next chapter start from?',
    answer: 'What a function is: a rule that gives exactly one output for each input, like d = t/3 or P = 12/V, written P = f(V), and how its graph shows it.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    await ctx.play(pvPlane(ctx, WD.pv));
    const C = curveOf(ctx, FIG.inv, GS.k, K.text, { domain: [0.02, 60] });
    await ctx.play(C.show({ runTime: 1.2 }));
    const f = name(ctx, `${pink('P')} = f(${gold('V')})`, [3, 8], 'ur', K.text, sz(ctx, 22, 18));
    await ctx.play(Write(f, { runTime: 0.6 }));
    S.V = 2;
    const pt = () => [S.V, 12 / S.V];
    const inDot = liveDot(() => [S.V, 0], K.gold, 7), outDot = liveDot(() => [0, 12 / S.V], K.pink, 7);
    const up = liveSeg(() => [S.V, 0], pt, K.gold, { width: 2, dash: '6 5', z: 7 }), over = liveSeg(pt, () => [0, 12 / S.V], K.pink, { width: 2, dash: '6 5', z: 7 });
    await ctx.play(AnimGroup([FadeIn(inDot, { runTime: 0.3 }), Create(up, { runTime: 0.4 }), Succession([E.Wait(0.3), AnimGroup([Create(over, { runTime: 0.4 }), FadeIn(outDot, { runTime: 0.3 })])])]));
    await ctx.play(anim(1.6, (t) => { S.V = 2 + 4 * t; }));
    await ctx.play(anim(1.6, (t) => { S.V = 6 - 4 * t; }));
  });

  root.LESSON = { title: 'Modeling Variation', beats, tint: [] };
})(window);
