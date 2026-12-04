// "Betweenness of Rays": the opening quote, then 12 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (zones) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Colors: ray coordinates teal, the two smaller angles gold, the whole angle pink, the date line periwinkle;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Line, Poly, Dot, Label, Text, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, Anim } = E;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', part: '#f0ac5f', whole: '#ee8fc6', date: '#8c93f5', guess: '#ffff00', truth: '#58c4dd' };
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const PL = [0, 0];
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const co = (s) => tc(K.coord, s);   // a ray coordinate
  const gd = (s) => tc(K.part, s);    // one of the two smaller angles
  const pk = (s) => tc(K.whole, s);   // the whole angle
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const pointAt = (deg, r = 1) => AN.polar(PL, r, deg);
  const fmt = (c) => NL.fmt(c);
// a piece of maths in a caption becomes one unbreakable KaTeX word, so it never splits across two lines
const nb = (t) => `\${${t.replace(/ /g, '').replace(/−/g, '-').replace(/·/g, '\\cdot ').replace(/°/g, '^\\circ ').replace(/∡/g, '\\measuredangle ')}}$`; // the braces keep KaTeX from breaking after a relation

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  function fitTex(tex, ctx, size, maxW) {
    let px = size;
    while (px > 11 && W.measure(tex, { tex: true, size: px * ctx.uiScale }).w > maxW) px -= 1;
    return px;
  }
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;

  // The camera region for a drawing whose extent is x0..x1, y0..y1 in world units plus l/r/t/b screen pixels of labels,
  // so the labels always have room whatever the zoom. `ins` are extra insets (an options band, a column of text).
  function fitPx(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = o.pad ?? (ctx.narrow ? 10 : 16), ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const s = Math.max(4, Math.min((bw - ((o.l || 0) + (o.r || 0)) * ui) / (o.x1 - o.x0), (bh - ((o.t || 0) + (o.b || 0)) * ui) / Math.max(1e-6, o.y1 - o.y0)));
    return [o.x0 - (o.l || 0) * ui / s, o.y0 - (o.b || 0) * ui / s, o.x1 + (o.r || 0) * ui / s, o.y1 + (o.t || 0) * ui / s];
  }
  const padOf = (ctx) => (ctx.narrow ? 10 : 16);
  const camNow = (ctx, o) => ctx.frameNow(fitPx(ctx, o), { insets: o.ins, pad: padOf(ctx) });
  const cam = (ctx, o, extra) => ctx.frame(fitPx(ctx, o), Object.assign({ insets: o.ins, pad: padOf(ctx) }, extra));

  // rows of maths: a column on the left of a wide stage, a band on top of a narrow one
  function rowsBox(ctx, n) {
    const ui = ctx.uiScale, rowH = (ctx.narrow ? 28 : 36) * ui, i = ctx.insets;
    const colW = Math.min(ctx.size.w * 0.36, 430 * ui);
    if (ctx.narrow) {
      return { inset: { top: Math.ceil(n * rowH + 10 * ui) }, width: stageW(ctx), at: (k) => [centerX(ctx), i.top + (k + 0.5) * rowH + 4 * ui] };
    }
    const midY = (i.top + ctx.size.h - i.bottom) / 2;
    return { inset: { left: Math.ceil(colW + 16 * ui) }, width: colW, at: (k) => [i.left + 8 * ui + colW / 2, midY + (k - (n - 1) / 2) * rowH * 1.25] };
  }
  const rowAt = (ctx, box, tex, k, size = 21, o = {}) => {
    const px = fitTex(tex, ctx, ctx.narrow ? Math.min(size, 18) : size, box.width - 8);
    return M(tex, box.at(k), Object.assign({ size: px }, o));
  };

  // ================================================================== the time zones (hook, `hard`, `resolve`)
  const hh = (h) => ZN.hourHeading(h);
  // where the labels start; the rays stop 0.2 short of it (a phone is narrow, so its zones are a little smaller)
  let RIM = 5.4;
  const zoneExt = (ctx, o = {}) => { RIM = ctx.narrow ? 4.9 : 5.4; return Object.assign({ x0: -RIM, x1: RIM, y0: -RIM, y1: RIM, l: ctx.narrow ? 46 : 66, r: ctx.narrow ? 46 : 66, t: 30, b: 52 }, o); };
  const zoneCam = (ctx, ins, extra, o) => cam(ctx, Object.assign(zoneExt(ctx, o), { ins }), extra);
  const zoneCamNow = (ctx, ins, o) => camNow(ctx, Object.assign(zoneExt(ctx, o), { ins }));

  // a label whose inner edge sits at the rim in a given direction
  function rimLabel(ctx, tex, deg, color, size) {
    const ui = ctx.uiScale, m = W.measure(tex, { tex: true, size: size * ui }), c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
    return new Label(tex, { at: pointAt(deg, RIM), dx: c * (m.w / 2 + 5 * ui), dy: -s * (m.h / 2 + 5 * ui), size, color, z: 30 });
  }

  // Earth, 24 fixed rays, hour labels, the sun and the date line's ray (at dlDeg); nothing is in the scene yet
  function zoneArt(ctx, dlDeg, keys) {
    const ui = ctx.uiScale, size = ctx.narrow ? 13 : 15;
    const z = {};
    RIM = ctx.narrow ? 4.9 : 5.4;
    const LEN = RIM - 0.2;
    z.dl = AN.fan(ctx.scene, { at: PL, len: LEN, z: 12, rays: [{ id: 'dl', deg: dlDeg, color: K.date, width: 3.5 }] });
    z.rays = AN.fan(ctx.scene, { at: PL, len: LEN, z: 6, rays: Array.from({ length: 24 }, (_, i) => ({ id: 'h' + i, deg: hh(i), color: K.muted, width: 1.5, arrow: false })) });
    z.disk = Poly(FIG.circle(PL, 2.4, 96), { closed: true, stroke: K.text, width: 2, z: 3 });
    z.land = FIG.land().map((base) => {
      const m = Poly(base, { closed: true, stroke: K.muted, width: 1.5, z: 4 });
      m.addUpdater(() => { m.pts = base.map((p) => FIG.rot(p, z.dl.ray('dl').deg() - 210)); });
      return m;
    });
    const LABS = { mid: ['\\text{midnight}', 0], a5: ['\\text{5 a.m.}', 5], a6: ['\\text{6 a.m.}', 6], noon: ['\\text{noon}', 12], p3: ['\\text{3 p.m.}', 15], p6: ['\\text{6 p.m.}', 18], p10: ['\\text{10 p.m.}', 22] };
    z.labs = {};
    for (const k of keys) z.labs[k] = rimLabel(ctx, LABS[k][0], hh(LABS[k][1]), K.text, size);
    // the date line's name rides out along its ray
    const dlTex = '\\text{date line}', dm = W.measure(dlTex, { tex: true, size: size * ui });
    z.dlLab = new Label(dlTex, { at: pointAt(dlDeg, RIM), size, color: K.date, z: 30 });
    z.dlLab.addUpdater(() => {
      const a = z.dl.ray('dl').deg() * Math.PI / 180;
      z.dlLab.at = pointAt(z.dl.ray('dl').deg(), RIM);
      z.dlLab.dx = Math.cos(a) * (dm.w / 2 + 5 * ui); z.dlLab.dy = -Math.sin(a) * (dm.h / 2 + 5 * ui);
    });
    // the sun below the noon ray, drawn in px so it keeps its size at any zoom
    const sunC = () => { const s = ctx.scene.cam.s; return [0, -RIM - (5 + 19 + 6 + 8) * ui / s]; };
    const sunDisk = Poly(FIG.circle(PL, 1, 28), { closed: true, stroke: K.text, width: 1.5, z: 5 });
    sunDisk.addUpdater(() => { const s = ctx.scene.cam.s, c = sunC(); sunDisk.pts = FIG.circle(c, 7 * ui / s, 28); });
    const sunRays = Array.from({ length: 8 }, (_, i) => {
      const m = Line(PL, PL, { stroke: K.text, width: 1.5, z: 5 });
      m.addUpdater(() => { const s = ctx.scene.cam.s, c = sunC(), a = i * Math.PI / 4; m.pts = [[c[0] + 10.5 * ui / s * Math.cos(a), c[1] + 10.5 * ui / s * Math.sin(a)], [c[0] + 14 * ui / s * Math.cos(a), c[1] + 14 * ui / s * Math.sin(a)]]; });
      return m;
    });
    z.sun = [sunDisk, ...sunRays];
    return z;
  }
  // brighten or dim hour rays
  const lit = (z, ids, on) => AnimGroup(ids.map((id) => Transform(z.rays.ray(id).mobs, { stroke: on ? K.text : K.muted, width: on ? 3 : 1.5 }, { runTime: 0.6 })));
  const arcPts = (r, a, sweep) => { const n = Math.max(4, Math.ceil(Math.abs(sweep) / 3)); return Array.from({ length: n + 1 }, (_, i) => AN.polar(PL, r, a + sweep * i / n)); };

  // ================================================================== 2 zones
  beat('zones', {
    learn: 'The Earth from above the North Pole. 24 fixed rays mark the time zones; the date line’s ray turns with the Earth.',
    teach: 'Time zones from above the North Pole.',
    ask: 'Which rays stay fixed, and which ray moves?',
    answer: 'The 24 time-zone rays stay fixed (they keep facing the same way toward the sun); the date line’s ray turns with the Earth, once a day.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const z = (S.z = zoneArt(ctx, 330, ['mid', 'a6', 'noon', 'p6']));
    zoneCamNow(ctx, null);
    await ctx.play(AnimGroup([Create(z.disk, { runTime: 1.2 }), LaggedStart(z.land.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.3 })]));
    await ctx.play(z.rays.show({ lag: 0.06 }));
    await ctx.play(LaggedStart(Object.values(z.labs).map((l) => Write(l, { runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(z.sun.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.08 }));
    await ctx.play(AnimGroup([z.dl.show({ lag: 0 }), Write(z.dlLab, { runTime: 0.8 })]));
    await ctx.wait(0.3);
    await ctx.play(z.dl.turn('dl', 210, { by: 240, runTime: 3.2 }));
    z.dl.set('dl', 210);
  });

  // ================================================================== 3 hard
  beat('hard', {
    learn: 'The date line is clearly between the 5 a.m. and noon rays. Is it between the 3 p.m. and 10 p.m. rays? Tap your answer.',
    teach: 'Tap: is it between 3 p.m. and 10 p.m.?',
    ask: 'Is the date line’s ray between the 3 p.m. and 10 p.m. rays?',
    answer: 'Hold the answer; the lesson returns to it once “between” is defined.',
  }, async (ctx) => {
    ctx.say();
    const z = S.z;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    const ins = w.inset();
    const size = ctx.narrow ? 13 : 15;
    z.labs.a5 = rimLabel(ctx, '\\text{5 a.m.}', hh(5), K.text, size);
    z.labs.p3 = rimLabel(ctx, '\\text{3 p.m.}', hh(15), K.text, size);
    z.labs.p10 = rimLabel(ctx, '\\text{10 p.m.}', hh(22), K.text, size);
    await ctx.play(zoneCam(ctx, ins, { runTime: 1 }));
    // the easy pair: the date line sits plainly inside the arc from 5 a.m. to noon
    const easy = AN.arc(ctx.scene, PL, pointAt(hh(5)), pointAt(hh(12)), { dir: 'ccw', rpx: Math.round(0.7 * (RIM - 0.2) * ctx.scene.cam.s / ctx.uiScale), color: K.text, width: 2.5 });
    await ctx.play(AnimGroup([Write(z.labs.a5, { runTime: 0.7 }), lit(z, ['h5', 'h12'], true)]));
    await ctx.play(easy.show({ runTime: 1 }));
    await ctx.wait(0.9);
    await ctx.play(AnimGroup([easy.hide(), lit(z, ['h5', 'h12'], false), FadeOut(z.labs.a5, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Write(z.labs.p3, { runTime: 0.7 }), Write(z.labs.p10, { runTime: 0.7 }), lit(z, ['h15', 'h22'], true)]));
    await ctx.play(w.show());
    S.hard = await ctx.ask(w, { default: 'no' });
    ctx.say('Round one way, the date line is outside; round the other way, inside. Which counts? We need a definition.', 'Two ways round.');
    await ctx.play(w.hide());
    S.opts = null;
    const lenPx = (RIM - 0.2) * ctx.scene.cam.s / ctx.uiScale;
    const short = AN.arc(ctx.scene, PL, pointAt(hh(15)), pointAt(hh(22)), { dir: 'ccw', rpx: Math.round(0.6 * lenPx), color: K.text, width: 2.5 });
    const long = AN.arc(ctx.scene, PL, pointAt(hh(15)), pointAt(hh(22)), { dir: 'cw', rpx: Math.round(0.8 * lenPx), color: K.text, width: 2 });
    long.set({ dash: '7 6' });
    S.hardArcs = [short, long];
    await ctx.play(short.show({ runTime: 1 }));
    await ctx.wait(0.4);
    await ctx.play(long.show({ runTime: 1.8 }));
  });

  // ================================================================== the half-protractor scenes
  const pext = (ctx, o = {}) => Object.assign({ x0: -4.6, x1: 4.6, y0: 0, y1: 4.6, l: ctx.narrow ? 30 : 44, r: ctx.narrow ? 34 : 44, t: ctx.narrow ? 44 : 34, b: 36 }, o);
  // frame the protractor, now or by animation; S.cs keeps the camera scale it ends at (arc radii are drawn from it)
  function protCam(ctx, ins, extra, o) {
    const region = fitPx(ctx, Object.assign(pext(ctx, o), { ins }));
    if (!extra) { ctx.frameNow(region, { insets: ins, pad: padOf(ctx) }); S.cs = ctx.scene.cam.s; return null; }
    const a = ctx.frame(region, Object.assign({ insets: ins, pad: padOf(ctx) }, extra));
    S.cs = (a && a.target && a.target.s) || ctx.scene.cam.s;
    return a;
  }
  const named = (id, coord, name, extra = {}) => Object.assign({ id, coord, len: 4.6, name: `\\mathit{${name}}`, at: 4.2, color: K.text, width: 2 }, extra);
  // vertex name, rays and a protractor that shares the fan's numbering
  function protScene(ctx, vname, rays, ins, o = {}) {
    S.ctx = ctx;
    // on a phone the point names stand past the rim readouts, without a dot
    const rs = ctx.narrow ? rays.map((r) => (r.name ? Object.assign({}, r, { at: 4.9, dot: false }) : r)) : rays;
    S.fan = AN.fan(ctx.scene, { at: PL, name: `\\mathit{${vname}}`, nameDeg: 270, len: 4.6, rays: rs });
    const step = ctx.narrow ? 30 : 10, avoid = [...rays.map((r) => r.coord), ...(o.avoid || [])];
    const nums = []; for (let c = 0; c <= 180; c += step) if (!avoid.some((a) => Math.abs(a - c) < 6)) nums.push(c);
    S.prot = AN.protractor(ctx.scene, Object.assign({ fan: S.fan, r: 4, ticks: { label: nums } }, o.prot));
    protCam(ctx, ins, null, o.ext);
    return { fan: S.fan, prot: S.prot };
  }
  async function protShow(ctx, ids) {
    S.ro = S.prot.readout(S.fan, ids, { color: K.coord });
    await ctx.play(AnimGroup([S.prot.show({ runTime: 1.4 }), S.fan.show({ lag: 0.3 })]));
    await ctx.play(S.ro.show());
  }
  // angle marks in px radii that follow the size of the protractor: the two smaller angles close to the vertex, the whole outside them
  const radii = () => { const r = 4 * S.cs / S.ctx.uiScale; return { gold: Math.max(22, Math.round(0.17 * r)), pink: Math.max(48, Math.round(0.46 * r)) }; };
  const boxed = (a) => { a.parts.label.box = true; return a; }; // a black box behind the number hides the ray it sits on
  const aSize = () => (S.ctx.narrow ? 14 : 18);
  const angArc = (a, b, o = {}) => boxed(S.fan.arc(a, b, Object.assign({ label: 'measure', size: aSize() }, o)));
  const goldArc = (a, b, o = {}) => angArc(a, b, Object.assign({ color: K.part, rpx: radii().gold }, o));
  // the whole angle's measure stays off the figure (the middle ray runs through the middle of its arc); the maths rows carry it
const pinkArc = (a, b, o = {}) => angArc(a, b, Object.assign({ color: K.whole, rpx: radii().pink, label: '' }, o));
  // the same marks between two coordinates of the protractor (no ray of the fan needed)
  const cArc = (c1, c2, o = {}) => boxed(AN.arc(S.ctx.scene, PL, pointAt(S.prot.heading(c1)), pointAt(S.prot.heading(c2)), Object.assign({ label: 'measure', size: aSize() }, o)));
  const goldC = (c1, c2) => cArc(c1, c2, { color: K.part, rpx: radii().gold });
  const pinkC = (c1, c2) => cArc(c1, c2, { color: K.whole, rpx: radii().pink, label: '' });
  const MARKER = (label) => ({ range: [0, 180], snap: 5, start: 150, id: 'x', label });

  // ================================================================== 4 inside
  beat('inside', {
    learn: 'Rays ER and ED sit at 20 and 90. Drag ray EX to a place where you’d say it’s between them.',
    teach: 'Drag ray EX between ER and ED.',
    ask: 'Where can ray EX be if it is between ER (20) and ED (90)?',
    answer: 'Anywhere with coordinate x such that 20 < x < 90.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = rowsBox(ctx, 1);
    protScene(ctx, 'E', [named('R', 20, 'R'), named('D', 90, 'D')], null);
    await protShow(ctx, ['R', 'D']);
    const w = (S.marker = S.prot.marker(MARKER('Your guess for ray EX: tap or drag on the protractor')));
    const g = await ctx.ask(w, { default: 50 });
    const inside = g > 20 && g < 90;
    const mid = g <= 20 ? 'ER' : g >= 90 ? 'ED' : 'EX';
    ctx.say(inside ? `Yes: its coordinate, ${fmt(g)}, is between 20 and 90. That’s what “between” will mean for rays: ${nb(`20 < ${fmt(g)} < 90`)}.`
      : g === 20 || g === 90 ? `At ${fmt(g)} it lies right on ${g === 20 ? 'ER' : 'ED'}, not between. EX is between when ${nb('20 < x < 90')}.`
        : `At ${fmt(g)} it’s outside: the three coordinates in order put ${mid} in the middle, not EX. EX is between when ${nb('20 < x < 90')}.`, 'Between, by coordinates.');
    await ctx.play(w.reveal([20, 90], { open: true }));
    const order = [20, 90, g].sort((a, b) => a - b).map(fmt);
    const eq = inside ? `${co('20<x<90')}` : `${co(order.join('<'))}`;
    S.eq = dyn(rowAt(ctx, box, eq, 0));
    await ctx.play(AnimGroup([protCam(ctx, box.inset, { runTime: 1 }), Write(S.eq, { runTime: 1.2 })].filter(Boolean)));
    if (!inside && g !== 20 && g !== 90) await ctx.play(Indicate(S.fan.ray(g < 20 ? 'R' : 'D').mobs, { scale: 1.3, runTime: 0.9 }));
  });

  // ================================================================== 5 definition
  const Wait0 = () => E.Wait(0.01);
  const DEF = { a: 0, b: 45, c: 105 }; // the half-turn from the 5 a.m. ray round to noon, as in the hook
  beat('definition', {
    learn: `Three rays in a half-turn, at a, b, c: OB is between OA and OC when ${nb('a < b < c')} or ${nb('a > b > c')}. We write OA‑OB‑OC.`,
    teach: 'Betweenness of rays, defined.',
    ask: 'Why does the definition allow a > b > c as well as a < b < c?',
    answer: 'The protractor can be numbered either way round; with the numbering reversed, the middle ray still has the middle coordinate, with the inequalities reversed.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = rowsBox(ctx, 2);
    protScene(ctx, 'O', [named('A', DEF.a, 'A'), named('B', DEF.b, 'B'), named('C', DEF.c, 'C')], null, { avoid: [180, 135, 75] });
    await protShow(ctx, ['A', 'B', 'C']);
    await ctx.play(protCam(ctx, box.inset, { runTime: 1 }) || Wait0());
    const def = dyn(rowAt(ctx, box, `\\mathit{OA}\\text{-}\\mathit{OB}\\text{-}\\mathit{OC}\\ \\text{ iff }\\ a<b<c\\ \\text{ or }\\ a>b>c`, 0, 20));
    S.defNums = dyn(rowAt(ctx, box, `a=${co('0')},\\ b=${co('45')},\\ c=${co('105')}\\ \\Rightarrow\\ ${co('0<45<105')}`, 1, 20));
    await ctx.play(Write(def, { runTime: 2 }));
    await ctx.play(Write(S.defNums, { runTime: 1.4 }));
    await ctx.wait(0.8);
    // the protractor turned the other way round: the same ray is still in the middle
    const flipped = M(`a=${co('180')},\\ b=${co('135')},\\ c=${co('75')}\\ \\Rightarrow\\ ${co('180>135>75')}`, box.at(1), { size: fitTex(`a=${co('180')},\\ b=${co('135')},\\ c=${co('75')}\\ \\Rightarrow\\ ${co('180>135>75')}`, ctx, ctx.narrow ? 18 : 20, box.width - 8) });
    S.defFlip = dyn(flipped);
    await ctx.play(AnimGroup([S.prot.flip({ runTime: 1.6 }), FadeOut(S.defNums, { runTime: 0.8 })]));
    await ctx.play(Write(flipped, { runTime: 1.2 }));
    await ctx.play(Indicate(S.fan.ray('B').mobs, { scale: 1.3, runTime: 0.9 }));
  });

  // ================================================================== 6 sum
  const SUM = { R: 20, D: 90 };
  // which of the three rays is between the others, the two smaller angles and the whole, for EX at x
  function sumShape(x) {
    const rays = { R: 20, D: 90, X: x };
    const mid = x < 20 ? 'R' : x > 90 ? 'D' : 'X';
    const same = x === 20 || x === 90; // EX lies right on ER or ED: not between, and no new angle
    const [lo, hi] = ['R', 'D', 'X'].filter((k) => k !== mid).sort((a, b) => rays[a] - rays[b]);
    const parts = [[lo, mid], [mid, hi]].sort((p, q) => rays[p[0]] - rays[q[0]]);
    const ang = (p) => Math.abs(rays[p[0]] - rays[p[1]]);
    return { mid, same, whole: [lo, hi], parts, p: ang(parts[0]), q: ang(parts[1]), r: ang([lo, hi]) };
  }
  beat('sum', {
    learn: 'Drag ray EX to three different places, between ER and ED or outside them. Watch the three angles.',
    teach: 'Drag ray EX to three places.',
    ask: 'If EX is between ER and ED, what is true of the three angles?',
    answer: '∡REX + ∡XED = ∡RED. When EX is outside, ER or ED is in the middle: for x > 90, ∡RED + ∡DEX = ∡REX; for x < 20, ∡XER + ∡RED = ∡XED.',
  }, async (ctx) => {
    const st = ctx.store;
    st.places = st.places || [];
    await wipe(ctx);
    ctx.say();
    const box = rowsBox(ctx, 3), ins = merge(box.inset);
    protScene(ctx, 'E', [named('R', SUM.R, 'R'), named('D', SUM.D, 'D'), named('X', st.at ?? 50, 'X', { color: K.text })], ins, { avoid: [35, 70, 130] });
    S.ro = S.prot.readout(S.fan, ['R', 'D', 'X'], { color: K.coord });
    const key = (a, b) => [a, b].sort().join('');
    S.arcs = { RX: goldArc('R', 'X'), DX: goldArc('X', 'D'), DR: pinkArc('R', 'D') };
    const arcOf = (a, b) => S.arcs[key(a, b)];
    const eqRow = (x) => {
      const sh = sumShape(x), nm = (p) => `\\measuredangle ${p[0]}E${p[1]}`;
      if (sh.same) return { sym: `\\mathit{EX}\\text{ lies along }\\mathit{${x === 20 ? 'ER' : 'ED'}}`, num: '\\text{no angle between them}' };
      const sym = `${gd(nm(sh.parts[0]))}+${gd(nm(sh.parts[1]))}=${pk(nm(sh.whole))}`;
      const num = `\\mathit{E${sh.mid}}\\text{ is between: }${gd(fmt(sh.p))}+${gd(fmt(sh.q))}=${pk(fmt(sh.r))}`;
      return { sym, num };
    };
    const restyle = (x) => {
      const sh = sumShape(x);
      const R = radii();
      // a smaller angle shows its measure (never a 0° one); the whole angle's measure is in the pink number of the row
      const part = (m) => (m < 0.5 ? '' : `${fmt(Math.round(m))}^{\\circ}`);
      for (const k of Object.keys(S.arcs)) S.arcs[k].set({ color: K.part, labelColor: K.part, rpx: R.gold, label: part });
      arcOf(sh.whole[0], sh.whole[1]).set({ color: K.whole, labelColor: K.whole, rpx: R.pink, label: '' });
      // the arcs follow the rays by their own ids; the order of the pair only picks the side
      const e = eqRow(x);
      S.rowSym.setContent(e.sym); S.rowNum.setContent(e.num);
    };
    const e0 = eqRow(st.at ?? 50);
    S.rowSym = dyn(rowAt(ctx, box, e0.sym, 0, 20));
    S.rowNum = dyn(rowAt(ctx, box, e0.num, 1, 20));
    S.count = dyn(T(`places ${Math.min(st.places.length, 3)} of 3`, box.at(2), { size: ctx.narrow ? 16 : 18, color: K.muted }));
    await protShow(ctx, ['R', 'D', 'X']);
    restyle(st.at ?? 50);
    await ctx.play(LaggedStart(Object.values(S.arcs).map((a) => a.show({ runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([Write(S.rowSym, { runTime: 1.2 }), Write(S.rowNum, { runTime: 1.2 }), FadeIn(S.count, { runTime: 0.6 })]));
    const tell = (x) => {
      const n = st.places.length, left = 3 - n, sh = sumShape(x);
      S.count.setContent(`places ${Math.min(n, 3)} of 3`);
      const out = st.places.some((p) => p < 20 || p > 90);
      try {
        if (n >= 3) ctx.say('Whenever one ray is between, the two smaller angles add up to the whole. Tap the arrow to continue.', 'Three places. Continue.');
        else ctx.say(`${nb(`${sh.p} + ${sh.q} = ${sh.r}`)}. Keep going${out ? '' : ': try a place outside the angle too'}.`, `Drag ${left} more ${left === 1 ? 'time' : 'times'}.`);
      } catch (e) { /* the beat changed */ }
    };
    const drag = S.fan.drag('X', {
      coords: [0, 180], snap: 5, label: 'Ray EX: drag it round the protractor',
      onRelease: (d) => {
        st.at = d.coord;
        if (d.coord === 20 || d.coord === 90) { try { ctx.say(`EX is on top of ${d.coord === 20 ? 'ER' : 'ED'}. Try a new place.`, 'Try a new place.'); } catch (e) { /* ignore */ } return; }
        if (d.coord === 50 || st.places.includes(d.coord)) { try { ctx.say(d.coord === 50 ? 'Back where it started. Try a new place.' : 'You have been there. Try a new place.', 'Try a new place.'); } catch (e) { /* ignore */ } return; }
        st.places.push(d.coord);
        tell(d.coord);
        ctx.poke();
      },
    });
    drag.on((d) => { restyle(d.coord); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) { drag.lock(); return; }
    await ctx.explore({
      done: () => st.places.length >= 3,
      progress: () => st.places.length,
      autoComplete: () => { for (const x of [35, 70, 130]) { S.fan.set('X', x); restyle(x); st.at = x; st.places.push(x); } tell(130); },
    });
    drag.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 7 proof
  const THM_B = 124; // px under the baseline: the vertex name and, in the confession, the theorem
  const numSum = () => `${gd('45^{\\circ}')}+${gd('60^{\\circ}')}=${pk('105^{\\circ}')}`;
  const protArcs = () => {
    const lab = (m) => `${Math.round(m)}^{\\circ}`;
    S.arcs = { AB: goldArc('A', 'B', { label: lab }), BC: goldArc('B', 'C', { label: lab }), AC: pinkArc('A', 'C') };
  };
  const AOB = '\\measuredangle AOB', BOC = '\\measuredangle BOC', AOC = '\\measuredangle AOC';
  const proofRows = (rev, narrow) => {
    const d = rev ? { ab: 'a-b', bc: 'b-c', ac: 'a-c' } : { ab: 'b-a', bc: 'c-b', ac: 'c-a' };
    return [
      { id: 's1', s: rev ? co('a>b>c') : co('a<b<c'), r: 'Definition of betweenness of rays' },
      { id: 's2', s: `\\begin{array}{l}${gd(AOB)}=${co(d.ab)}\\\\${gd(BOC)}=${co(d.bc)}\\\\${pk(AOC)}=${co(d.ac)}\\end{array}`, r: 'Protractor Postulate' },
      { id: 's3', s: narrow ? `\\begin{array}{l}${gd(AOB)}+${gd(BOC)}\\\\=(${co(d.ab)})+(${co(d.bc)})=${co(d.ac)}\\end{array}` : `${gd(AOB)}+${gd(BOC)}=(${co(d.ab)})+(${co(d.bc)})=${co(d.ac)}`, r: 'Addition' },
      { id: 's4', s: `${gd(AOB)}+${gd(BOC)}=${pk(AOC)}`, r: 'Substitution' },
    ];
  };
  const proofOpts = (ctx) => ({ size: ctx.narrow ? 14 : 16, width: ctx.narrow ? undefined : Math.min(ctx.size.w * 0.5, 560) });
  beat('proof', {
    learn: 'Why does it always work? Here’s the proof when a < b < c. Step 2 needs a reason. Which one? Tap it.',
    teach: 'Tap the reason for step 2.',
    ask: 'Which postulate gives ∡AOB = b − a? Finish the proof.',
    answer: 'The Protractor Postulate. Then ∡AOB + ∡BOC = (b − a) + (c − b) = c − a = ∡AOC.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'prot', text: 'Protractor Postulate' }, { id: 'ruler', text: 'Ruler Postulate' }, { id: 'subst', text: 'Substitution' }]));
    const p = (S.proof = W.proof(ctx.scene, proofRows(false, ctx.narrow), proofOpts(ctx)));
    p.blank('s2', 'r');
    const ins = merge(p.inset(), w.inset());
    // a phone has no room for a figure between the table and the boxes: the protractor comes in the next beat
    if (!ctx.narrow) {
      protScene(ctx, 'O', [named('A', DEF.a, 'A'), named('B', DEF.b, 'B'), named('C', DEF.c, 'C')], ins, { ext: { b: 78 }, avoid: [180, 135, 75] });
      S.ro = S.prot.readout(S.fan, ['A', 'B', 'C'], { color: K.coord });
      S.dyn = [];
      await ctx.play(AnimGroup([S.prot.show({ runTime: 1.2 }), S.fan.show({ lag: 0.25 })]));
      await ctx.play(S.ro.show());
    }
    await ctx.play(p.show({ from: 's1', upTo: 's4' }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'prot' });
    ctx.say(g === 'prot' ? 'Yes: the Protractor Postulate says each measure is the difference of the rays’ coordinates.'
      : g === 'ruler' ? 'Close, but these are angles, not distances. The Protractor Postulate says each measure is a difference of coordinates.'
        : 'Nothing is substituted yet. The Protractor Postulate says each measure is a difference of coordinates.', 'The finished proof.');
    await ctx.play(AnimGroup([w.reveal('prot'), p.fill('s2', 'r', 'Protractor Postulate')]));
    if (ctx.narrow) {
      await ctx.play(p.flash('s2'));
      await ctx.play(p.flash('s3'));
      return;
    }
    protArcs();
    S.numLab = new Label(numSum(), { at: PL, dy: 58 * ctx.uiScale, size: 18, color: K.text, z: 30 });
    await ctx.play(AnimGroup([p.flash('s2'), S.arcs.AB.show({ runTime: 0.8 })]));
    await ctx.play(S.arcs.BC.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.arcs.AC.show({ runTime: 0.8 }), Write(S.numLab, { runTime: 0.9 })]));
    await ctx.play(p.flash('s3'));
  });

  // ================================================================== 8 confess
  beat('confess', {
    learn: `I have to confess: that proof covered only ${nb('a < b < c')}. With the numbers running the other way, the same steps give ${nb('a − c')} again.`,
    teach: 'The proof, numbering reversed.',
    ask: 'Complete the proof for a > b > c.',
    answer: '∡AOB = a − b, ∡BOC = b − c, ∡AOC = a − c (Protractor Postulate); (a − b) + (b − c) = a − c (addition); so ∡AOB + ∡BOC = ∡AOC (substitution).',
  }, async (ctx) => {
    ctx.say();
    const gone = [S.opts ? S.opts.hide() : null, S.proof.hide()].filter(Boolean);
    S.opts = null;
    await ctx.play(AnimGroup(gone));
    const p2 = (S.proof2 = W.proof(ctx.scene, proofRows(true, ctx.narrow), proofOpts(ctx)));
    const ins = p2.inset();
    if (ctx.narrow) {
      // the figure is built here on a phone: the table above, nothing else in the way
      protScene(ctx, 'O', [named('A', DEF.a, 'A'), named('B', DEF.b, 'B'), named('C', DEF.c, 'C')], ins, { ext: { b: THM_B }, avoid: [180, 135, 75] });
      await protShow(ctx, ['A', 'B', 'C']);
      protArcs();
      await ctx.play(LaggedStart([S.arcs.AB.show({ runTime: 0.7 }), S.arcs.BC.show({ runTime: 0.7 }), S.arcs.AC.show({ runTime: 0.7 })], { lagRatio: 0.3 }));
    } else await ctx.play(protCam(ctx, ins, { runTime: 1 }, { b: THM_B }));
    await ctx.play(AnimGroup([S.prot.flip({ runTime: 1.6 })]));
    await ctx.play(p2.show({ from: 's1', upTo: 's4' }));
    if (S.numLab) await ctx.play(FadeOut(S.numLab, { runTime: 0.5 }));
    const name = (S.thm = new Label(`\\begin{array}{c}\\text{Betweenness of Rays Theorem}\\\\${gd(AOB)}+${gd(BOC)}=${pk(AOC)}\\\\${numSum()}\\end{array}`, { at: PL, dy: 76 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.text, z: 30 }));
    await ctx.play(Write(name, { runTime: 1.6 }));
  });

  // ================================================================== 9 jade
  const JADE = { E: 20, D: 77, A: 106 };
  const JEXT = (ctx) => ({ x0: -1.3, x1: 4.3, y0: 0, y1: 4.4, l: 40, r: ctx.narrow ? 30 : 40, t: ctx.narrow ? 66 : 52, b: 38 });
  beat('jade', {
    learn: `JA‑JD‑JE. The angles are ${nb('(4x + 5)°')} and ${nb('(10x − 3)°')}, the whole is ${nb('(15x − 4)°')}. How big is ∠AJE? Tap your answer.`,
    teach: 'Tap the size of angle AJE.',
    ask: 'Find x and the three angles.',
    answer: 'By the Betweenness of Rays Theorem, (4x + 5) + (10x − 3) = 15x − 4, so 14x + 2 = 15x − 4 and x = 6: ∡AJD = 29°, ∡DJE = 57°, ∡AJE = 86°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'd6', text: '6°' }, { id: 'd57', text: '57°' }, { id: 'd86', text: '86°' }]));
    const box = rowsBox(ctx, 4);
    S.solved = false;
    S.ctx = ctx;
    const fan = (S.fan = AN.fan(ctx.scene, { at: PL, name: '\\mathit{J}', nameDeg: 250, len: 4.4, rays: [
      { id: 'E', deg: JADE.E, len: 4.4, name: '\\mathit{E}', at: 4.0, color: K.text, width: 2 },
      { id: 'D', deg: JADE.D, len: 4.4, name: '\\mathit{D}', at: 4.0, color: K.text, width: 2 },
      { id: 'A', deg: JADE.A, len: 4.4, name: '\\mathit{A}', at: 4.0, color: K.text, width: 2 }] }));
    camNow(ctx, Object.assign(JEXT(ctx), { ins: w.inset() }));
    const L = 4.4 * ctx.scene.cam.s / ctx.uiScale;
    const lab = (expr) => (m) => (S.solved ? `${Math.round(m)}^{\\circ}` : expr);
    // gold arcs side by side near J, the pink one outside them; each label is set inside its own wedge at a chosen distance
    const fs = ctx.narrow ? 13 : 17, ui = ctx.uiScale;
    const mk = (a, b, color, rpx, expr, rc, bis) => {
      const m = W.measure(expr, { tex: true, size: fs * ui }), u = [Math.cos(bis * Math.PI / 180), Math.sin(bis * Math.PI / 180)];
      const half = Math.abs(u[0]) * m.w / 2 + Math.abs(u[1]) * m.h / 2;
      return boxed(fan.arc(a, b, { color, rpx, label: lab(expr), size: fs, labelGap: rc * L - rpx - half / ui }));
    };
    S.arcs = {
      // on a phone the labels stand out past the ray tips, where the stage is empty
      AD: mk('A', 'D', K.part, Math.round(0.26 * L), '(4x+5)^{\\circ}', ctx.narrow ? 1.1 : 0.82, 91.5),
      DE: mk('D', 'E', K.part, Math.round(0.26 * L), '(10x-3)^{\\circ}', ctx.narrow ? 0.72 : 0.46, 48.5),
      AE: mk('A', 'E', K.whole, Math.round(0.6 * L), '(15x-4)^{\\circ}', ctx.narrow ? 0.9 : 0.7, 63),
    };
    await ctx.play(fan.show({ lag: 0.3 }));
    await ctx.play(LaggedStart([S.arcs.AD.show({ runTime: 0.8 }), S.arcs.DE.show({ runTime: 0.8 }), S.arcs.AE.show({ runTime: 0.8 })], { lagRatio: 0.35 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd86' });
    ctx.say(g === 'd86' ? `86°. The theorem gives ${nb('(4x + 5) + (10x − 3) = 15x − 4')}, so ${nb('x = 6')}, and ${nb('29 + 57 = 86')}.`
      : g === 'd6' ? `6 is x, not the angle. Put ${nb('x = 6')} back in: ${nb('∡AJE = 15 · 6 − 4 = 86°')}. Check: ${nb('29 + 57 = 86')}.`
        : `57° is ∡DJE, one part. The theorem gives ${nb('x = 6')}, and the whole is ${nb('15 · 6 − 4 = 86°')}: ${nb('29 + 57 = 86')}.`, 'Solved with the theorem.');
    await ctx.play(AnimGroup([w.reveal('d86'), cam(ctx, Object.assign(JEXT(ctx), { ins: merge(w.inset(), box.inset) }), { runTime: 1 })]));
    const r0 = dyn(rowAt(ctx, box, `(${gd('4x+5')})+(${gd('10x-3')})=${pk('15x-4')}`, 0));
    const r1 = dyn(rowAt(ctx, box, '14x+2=15x-4', 1)), r2 = dyn(rowAt(ctx, box, 'x=6', 2));
    await ctx.play(Write(r0, { runTime: 1.2 }));
    await ctx.play(Write(r1, { runTime: 0.9 }));
    await ctx.play(Write(r2, { runTime: 0.7 }));
    S.solved = true;
    ctx.scene.requestRender();
    for (const a of Object.values(S.arcs)) a.set({});
    const r3 = dyn(rowAt(ctx, box, `${gd('29')}+${gd('57')}=${pk('86')}`, 3));
    await ctx.play(Write(r3, { runTime: 0.9 }));
    await ctx.play(Indicate(S.arcs.AE.parts.label, { scale: 1.25, runTime: 0.8 }));
  });

  // ================================================================== 10 bisect
  beat('bisect', {
    learn: 'Now drag ray EX so it cuts ∠RED into two equal angles. Where does it go?',
    teach: 'Drag EX to split angle RED in half.',
    ask: 'Where is the ray that bisects ∠RED? How big is each half?',
    answer: 'At 55, halfway between 20 and 90. Each half is 35°, half of ∡RED = 70°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = rowsBox(ctx, 3);
    protScene(ctx, 'E', [named('R', 20, 'R'), named('D', 90, 'D')], null);
    await protShow(ctx, ['R', 'D']);
    const w = (S.marker = S.prot.marker(MARKER('Your guess for ray EX: tap or drag on the protractor')));
    const g = await ctx.ask(w, { default: 55 });
    ctx.say(g === 55 ? `55: then ${nb('55 − 20 = 35')} and ${nb('90 − 55 = 35')}. EX bisects ∠RED: each half is half of 70°, the Angle Bisector Theorem.`
      : g === 45 ? '45 is half of 90, but ∠RED starts at 20, not 0. Halfway from 20 to 90 is 55: 35° on each side.'
        : 'It’s 55: halfway from 20 to 90, with 35° on each side. EX bisects ∠RED, and each half is half of 70°.', 'The bisector of angle RED.');
    await ctx.play(w.reveal(55, g === 55 ? { label: '' } : {})); // a right guess carries its own number; no second 55 on top
    await ctx.play(protCam(ctx, box.inset, { runTime: 1 }) || Wait0());
    S.arcs = { RX: goldC(20, 55), XD: goldC(55, 90), RD: pinkC(20, 90) };
    await ctx.play(LaggedStart([S.arcs.RX.show({ runTime: 0.8 }), S.arcs.XD.show({ runTime: 0.8 }), S.arcs.RD.show({ runTime: 0.8 })], { lagRatio: 0.35 }));
    const r0 = dyn(rowAt(ctx, box, `${co('55')}-${co('20')}=${gd('35')}=${co('90')}-${co('55')}`, 0));
    await ctx.play(Write(r0, { runTime: 1.2 }));
    const r1 = dyn(rowAt(ctx, box, `\\mathit{ER}\\text{-}\\mathit{EX}\\text{-}\\mathit{ED}\\text{ and }${gd('35')}=${gd('35')}\\text{, so }\\mathit{EX}\\text{ bisects }\\angle\\mathit{RED}`, 1));
    await ctx.play(Write(r1, { runTime: 1 }));
    const r2 = dyn(rowAt(ctx, box, `\\text{Angle Bisector Theorem: }${gd('35')}=\\tfrac{1}{2}\\cdot${pk('70')}`, 2));
    await ctx.play(Write(r2, { runTime: 1 }));
  });

  // ================================================================== 11 your-turn
  beat('your-turn', {
    learn: 'Your turn. Now ED must bisect ∠REX. Where does ray EX go? Drag it there.',
    teach: 'Your turn: drag EX so ED bisects angle REX.',
    ask: 'ED bisects ∠REX, with ER at 20 and ED at 90. Find the coordinate of EX.',
    answer: '160. ED is between ER and EX with equal halves: 90 − 20 = 70, so x − 90 = 70 and x = 160.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const box = rowsBox(ctx, 3);
    const wideL = ctx.narrow ? { l: 70 } : undefined; // a guess at 160 puts its number and mark on the left: keep them off the side zone
    protScene(ctx, 'E', [named('R', 20, 'R'), named('D', 90, 'D')], null, { ext: wideL });
    await protShow(ctx, ['R', 'D']);
    const w = (S.marker = S.prot.marker(MARKER('Your guess for ray EX: tap or drag on the protractor')));
    const g = await ctx.ask(w, { default: 160 });
    ctx.say(g === 160 ? `160. ED, at 90, must be in the middle: ${nb('90 − 20 = 70')}, so ${nb('x − 90 = 70')} and ${nb('x = 160')}.`
      : g === 55 ? `That bisects ∠RED. Here ED is the bisector, so ED sits in the middle, with 70° on each side: ${nb('x = 160')}.`
        : `ED, at 90, must be in the middle with 70° on each side: ${nb('90 − 20 = 70')}, so ${nb('x = 90 + 70 = 160')}.`, 'ED in the middle.');
    await ctx.play(w.reveal(160, Object.assign({ markWrong: true }, g === 160 ? { label: '' } : {})));
    await ctx.play(protCam(ctx, box.inset, { runTime: 1 }, wideL) || Wait0());
    S.arcs = { RD: goldC(20, 90), DX: goldC(90, 160), RX: pinkC(20, 160) };
    await ctx.play(LaggedStart([S.arcs.RD.show({ runTime: 0.8 }), S.arcs.DX.show({ runTime: 0.8 }), S.arcs.RX.show({ runTime: 0.8 })], { lagRatio: 0.35 }));
    const r0 = dyn(rowAt(ctx, box, `${co('90')}-${co('20')}=${gd('70')},\\ \\ ${co('160')}-${co('90')}=${gd('70')}`, 0));
    await ctx.play(Write(r0, { runTime: 1.2 }));
    const r1 = dyn(rowAt(ctx, box, `${co('160')}-${co('20')}=${pk('140')}`, 1));
    await ctx.play(Write(r1, { runTime: 1 }));
    const r2 = dyn(rowAt(ctx, box, `\\mathit{ED}\\text{ bisects }\\angle\\mathit{REX}`, 2));
    await ctx.play(Write(r2, { runTime: 1 }));
  });

  // ================================================================== 12 resolve
  beat('resolve', {
    learn: 'No half-turn holds all three rays, so none of them is between the others. The date line is not between them, for now.',
    teach: 'Back to the time zones.',
    ask: 'Is the date line’s ray between the 3 p.m. and 10 p.m. rays? When would it be?',
    answer: 'Not at 8 a.m.: no half-rotation contains all three rays. It is between them whenever it lies on the short way round from 3 p.m. to 10 p.m. (at 6 p.m., for example).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    w.setDraft(S.hard); w.lock();
    const z = (S.z = zoneArt(ctx, 210, ['noon', 'p3', 'p10']));
    const rb = ctx.narrow ? rowsBox(ctx, 1) : null; // on a phone the coordinates go in a row above the figure
    zoneCamNow(ctx, merge(w.inset(), rb && rb.inset), { r: ctx.narrow ? 74 : 84 });
    z.dl.set('dl', 210);
    await ctx.play(AnimGroup([Create(z.disk, { runTime: 0.8 }), LaggedStart(z.land.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }), z.rays.show({ lag: 0.03 })]));
    await ctx.play(AnimGroup([z.dl.show({ lag: 0 }), Write(z.dlLab, { runTime: 0.6 }), ...Object.values(z.labs).map((l) => Write(l, { runTime: 0.6 })), ...z.sun.map((m) => Create(m, { runTime: 0.5 })), lit(z, ['h15', 'h22'], true), w.show()]));
    await ctx.play(w.reveal('no'));
    // a half-turn (half disk, 10% fill) sweeps round the pole and stops where it holds two of the three rays
    const half = { start: 180 };
    const hd = Poly([PL, PL, PL], { closed: true, stroke: K.text, width: 1.5, z: 2, style: { fill: K.text, fillOpacity: 0.1 } });
    hd.addUpdater(() => { hd.pts = [PL, ...arcPts(RIM - 0.3, half.start, 180)]; });
    S.half = hd;
    await ctx.play(Create(hd, { runTime: 1 }));
    const sweep = (to, rt) => { let from = 0; return new Anim({ runTime: rt }, { begin: () => { from = half.start; }, update: (a) => { half.start = from + (to - from) * a; } }); };
    await ctx.wait(0.8);
    await ctx.play(sweep(270, 1.6));
    await ctx.wait(0.8);
    await ctx.play(sweep(405, 1.6));
    await ctx.wait(0.8);
    ctx.say('Turn the Earth until the date line reads 6 p.m.: now one half-turn holds all three, and the date line is between.', 'Turn the Earth to 6 p.m.');
    await ctx.play(AnimGroup([z.dl.turn('dl', 0, { runTime: 2.4 }), sweep(660, 2.4)]));
    z.dl.set('dl', 0);
    // one half-turn from the 3 p.m. ray holds all three; their coordinates in it
    const R3 = ZN.between({ dl: 0, p3: hh(15), p10: hh(22) });
    if (ctx.narrow) {
      const row = dyn(rowAt(ctx, rb, `\\text{3 p.m.}\\ ${co(`${R3.coords.p3}`)}\\ <\\ ${tc(K.date, '\\text{date line}')}\\ ${co(`${R3.coords.dl}`)}\\ <\\ \\text{10 p.m.}\\ ${co(`${R3.coords.p10}`)}`, 0, 18));
      S.coords = [row];
      await ctx.play(Write(row, { runTime: 1.6 }));
      await ctx.play(Indicate(row, { scale: 1.1, runTime: 0.9 }));
      return;
    }
    // each number stands in the gap just past its ray, clear of the rays and their names
    const tag = (deg, text) => new Label(text, { at: pointAt(deg, 4.2), size: 18, color: K.coord, z: 31 });
    const coords = [tag(hh(15) + 7.5, `${R3.coords.p3}`), tag(7.5, `${R3.coords.dl}`), tag(hh(22) + 7.5, `${R3.coords.p10}`)];
    S.coords = coords;
    await ctx.play(LaggedStart(coords.map((c) => Write(c, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(Indicate(coords[1], { scale: 1.5, runTime: 0.9 }));
  });

  // ================================================================== 13 teaser
  const RAMP = { foot: [-5.6, 0], run: 8.2, ang: 23 };
  beat('teaser', {
    learn: 'Next: in 1902, a car was driven up a ramp onto a house to show off its power. The ramp met the ground at 23°.',
    teach: 'Next: Complements and Supplements.',
    ask: 'The ramp makes 23° with the ground. What angle does it make with the ground on its other side?',
    answer: '157°, since the two angles fill a straight line. The next lesson names such pairs.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const ui = ctx.uiScale, t = Math.tan(RAMP.ang * Math.PI / 180);
    const top = [RAMP.foot[0] + RAMP.run, RAMP.run * t];
    camNow(ctx, { x0: -6.2, x1: 7.4, y0: -0.2, y1: 5.2, l: 0, r: 0, t: 30, b: 26 });
    const ground = Line([-6.2, 0], [7.4, 0], { stroke: K.text, width: 2, z: 3 });
    const hx0 = top[0], hx1 = hx0 + 4.2, hy = top[1];
    const house = [
      Poly([[hx0, 0], [hx0, hy], [hx1, hy], [hx1, 0]], { stroke: K.text, width: 2, z: 4 }),
      Line([hx0 - 0.15, hy], [hx1 + 0.15, hy], { stroke: K.text, width: 2, z: 4 }),
      Poly([[hx0 + 0.6, 0], [hx0 + 0.6, 1.4], [hx0 + 1.4, 1.4], [hx0 + 1.4, 0]], { stroke: K.text, width: 1.5, z: 4 }),
      Poly([[hx0 + 2.3, 0.9], [hx0 + 3.4, 0.9], [hx0 + 3.4, 1.9], [hx0 + 2.3, 1.9]], { closed: true, stroke: K.text, width: 1.5, z: 4 }),
    ];
    const ramp = [
      Line(RAMP.foot, top, { stroke: K.text, width: 2.5, z: 5 }),
      Line([RAMP.foot[0] + 0.35, 0.35 * t - 0.16], [top[0] - 0.05, top[1] - 0.16], { stroke: K.text, width: 1.5, z: 5 }),
    ];
    const car = { p: [RAMP.foot[0] + 0.4, 0.4 * t], ang: RAMP.ang, roll: 0 };
    const sz = 1.25, parts = FIG.car(car, sz);
    const cm = [];
    parts.body.forEach((_, k) => {
      const m = Poly(parts.body[k], { closed: parts.closed[k], stroke: K.text, width: 2, z: 8 });
      m.addUpdater(() => { m.pts = FIG.car(car, sz).body[k]; });
      cm.push(m);
    });
    [0, 1].forEach((wi) => {
      const ring = Poly(parts.wheels[wi].ring, { closed: true, stroke: K.text, width: 2, z: 8 });
      ring.addUpdater(() => { ring.pts = FIG.car(car, sz).wheels[wi].ring; });
      cm.push(ring);
      [0, 1, 2].forEach((si) => { const sp = Line(parts.wheels[wi].spokes[si][0], parts.wheels[wi].spokes[si][1], { stroke: K.text, width: 1.2, z: 8 }); sp.addUpdater(() => { sp.pts = FIG.car(car, sz).wheels[wi].spokes[si]; }); cm.push(sp); });
    });
    const arc = AN.arc(ctx.scene, RAMP.foot, top, [RAMP.foot[0] + 1, 0], { dir: 'short', rpx: 40, color: K.part, label: '23^{\\circ}', size: ctx.narrow ? 16 : 18 });
    const year = new Label('1902', { at: [-4.4, 4.2], size: ctx.narrow ? 24 : 30, color: K.text, z: 30 });
    await ctx.play(LaggedStart([Create(ground, { runTime: 0.8 }), ...house.map((m) => Create(m, { runTime: 0.8 })), ...ramp.map((m) => Create(m, { runTime: 0.8 }))], { lagRatio: 0.2 }));
    await ctx.play(AnimGroup([LaggedStart(cm.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.05 }), Write(year, { runTime: 0.9 })]));
    await ctx.play(arc.show({ runTime: 0.8 }));
    // the car drives up the ramp, wheels turning
    const dist = RAMP.run / Math.cos(RAMP.ang * Math.PI / 180) - 1.5;
    await ctx.play(new Anim({ runTime: 3.6 }, {
      update: (a) => { const d = 0.4 + dist * a, c = Math.cos(RAMP.ang * Math.PI / 180); car.p = [RAMP.foot[0] + d * c, d * Math.sin(RAMP.ang * Math.PI / 180)]; car.roll = -d / (0.5 * sz) * 180 / Math.PI; },
    }));
    void ui;
  });

  root.LESSON = { title: 'Betweenness of Rays', beats };
})(window);
