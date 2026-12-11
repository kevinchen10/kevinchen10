// "Betweenness of Rays": the opening quote, then 34 beats, written for someone meeting the topic for the first time:
// every object is shown before it is named or asked about, one idea per caption, and a takeaway before the teaser.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (zones) resets it, so replaying the beats up to any step always
// rebuilds the same picture.
// Colors: ray coordinates teal, the two smaller angles gold, the whole angle pink, the date line periwinkle;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): a coordinate, an angle or the date line drawn in
// color is that color in the words while its picture is up, never more than three tinted quantities in one caption.
// Rewritten lines move their symbols (TransformMatchingTex): the guess becomes x, the measures fly from their arcs into
// the sum, the proof's lines combine, b and -b drop out, ∡AOC flies in for c - a, and 90 crosses the equals sign.
(function (root) {
  const { Line, Poly, Dot, Label, Text, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, Anim, TransformMatchingTex } = E;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', part: '#f0ac5f', whole: '#ee8fc6', date: '#8c93f5', guess: '#ffff00', truth: '#58c4dd' };
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the
  // rest off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays agree.
  const ang = (n, color) => [[`∠${n}`, color], [`∡${n}`, color], [`\\measuredangle ${n}`, color], [`\\angle ${n}`, color]];
  const TT = {
    date: [['date line', K.date, 'text']],
    rd: [['20', K.coord], ['90', K.coord]],
    x: [['x', K.coord]],
    abc: [['a', K.coord, 'tex'], ['b', K.coord, 'tex'], ['c', K.coord, 'tex']],
    ac: [['a', K.coord, 'tex'], ['c', K.coord, 'tex']],
    red: ang('RED', K.whole),
    parts: [...ang('REX', K.part), ...ang('XED', K.part)],
    m3: [['30', K.part], ['40', K.part], ['70', K.whole]],
    aob: [...ang('AOB', K.part), ...ang('BOC', K.part)],
    aoc: ang('AOC', K.whole),
    bis: [['35', K.part], ['70', K.whole]],
    rex: ang('REX', K.whole),
    dex: [...ang('DEX', K.part), ['70', K.part]],
    d90: [['90', K.coord]],
    c3: [['0', K.coord], ['45', K.coord], ['105', K.coord]],
    flip: [['180', K.coord], ['135', K.coord], ['75', K.coord]],
    ramp: [['23°', K.part, 'text']],
    // the live sums of the drag (sum): every number it can show, listed so the next step's tints() clears them
    live: [...Array.from({ length: 37 }, (_, k) => [String(5 * k), K.part, 'tex']), ...['RED', 'REX', 'XED', 'XER', 'DEX'].flatMap((n) => ang(n, K.whole))],
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...[...new Set(ALLT.map(([p]) => p))].filter((p) => !keep.has(p)).map((p) => [p, null]), ...on]);
  }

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

  // a copy of a label laid over it, whose glyphs can fly off (TransformMatchingTex) while the label itself stays
  const ghost = (l) => {
    const g = new Label(l.content, { space: l.space, at: Array.isArray(l.at) ? l.at.slice() : l.at, dx: l.dx, dy: l.dy, align: l.align, valign: l.valign, size: l.size, color: l.color, z: l.z });
    l.scene.add(g);
    return g;
  };
  // a label in the same place as `l`, with new content
  const twin = (l, tex) => new Label(tex, { space: l.space, at: Array.isArray(l.at) ? l.at.slice() : l.at, dx: l.dx, dy: l.dy, align: l.align, valign: l.valign, size: l.size, color: l.color, z: l.z });
  // a row of a proof table: its number, statement or reason label
  const cellOf = (p, id, c) => p.mobs.find((m) => m.attrs && m.attrs['data-row'] === id && m.attrs['data-cell'] === c);
  // a centered row rewritten in place keeps its old left edge, so the symbols that stay do not slide when it gets shorter
  const leftTwin = (ctx, l, tex) => {
    const w = W.measure(l.content, { tex: true, size: l.size * ctx.uiScale }).w;
    const at = l.align === 'left' ? l.at.slice() : [l.at[0] - w / 2, l.at[1]];
    return M(tex, at, { size: l.size, align: 'left' });
  };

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

  // ================================================================== the time zones (hook, `hard`, `resolve` and after)
  const hh = (h) => ZN.hourHeading(h);
  // where the labels start; the rays stop 0.2 short of it (a phone is narrow, so its zones are a little smaller)
  let RIM = 5.4;
  const zoneExt = (ctx, o = {}) => { RIM = ctx.narrow ? 4.9 : 5.4; return Object.assign({ x0: -RIM, x1: RIM, y0: -RIM, y1: RIM, l: ctx.narrow ? 46 : 66, r: ctx.narrow ? 46 : 66, t: 30, b: 30 }, o); };
  const zoneCam = (ctx, ins, extra, o) => cam(ctx, Object.assign(zoneExt(ctx, o), { ins }), extra);
  const zoneCamNow = (ctx, ins, o) => camNow(ctx, Object.assign(zoneExt(ctx, o), { ins }));

  // a label whose inner edge sits at the rim in a given direction
  function rimLabel(ctx, tex, deg, color, size) {
    const ui = ctx.uiScale, m = W.measure(tex, { tex: true, size: size * ui }), c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180);
    return new Label(tex, { at: pointAt(deg, RIM), dx: c * (m.w / 2 + 5 * ui), dy: -s * (m.h / 2 + 5 * ui), size, color, z: 30 });
  }

  // Earth, 24 fixed rays, hour labels and the date line's ray (at dlDeg); nothing is in the scene yet
  function zoneArt(ctx, dlDeg, keys) {
    const ui = ctx.uiScale, size = ctx.narrow ? 13 : 15;
    const z = {};
    RIM = ctx.narrow ? 4.9 : 5.4;
    const LEN = RIM - 0.2;
    z.dl = AN.fan(ctx.scene, { at: PL, len: LEN, z: 12, rays: [{ id: 'dl', deg: dlDeg, color: K.date, width: 3.5 }] });
    z.rays = AN.fan(ctx.scene, { at: PL, len: LEN, z: 6, rays: Array.from({ length: 24 }, (_, i) => ({ id: 'h' + i, deg: hh(i), color: K.muted, width: 1.5, arrow: false })) });
    z.disk = Poly(FIG.circle(PL, 2.4, 96), { closed: true, stroke: K.text, width: 2, z: 3 });
    z.pole = new Dot(PL, { r: 4.5, style: { fill: K.text, stroke: 'none' }, z: 14 }); // the North Pole
    z.land = FIG.land().map((base) => {
      const m = Poly(base, { closed: true, stroke: K.muted, width: 1.5, z: 4 });
      m.addUpdater(() => { m.pts = base.map((p) => FIG.rot(p, z.dl.ray('dl').deg() - 210)); });
      return m;
    });
    const LABS = { mid: ['\\text{midnight}', 0], a5: ['\\text{5 a.m.}', 5], a6: ['\\text{6 a.m.}', 6], noon: ['\\text{noon}', 12], p3: ['\\text{3 p.m.}', 15], p6: ['\\text{6 p.m.}', 18], p10: ['\\text{10 p.m.}', 22] };
    z.labs = {};
    for (const k of keys) z.labs[k] = rimLabel(ctx, LABS[k][0], hh(LABS[k][1]), K.text, size);
    // the date line's name rides out along its ray
    const dlTex = '\\text{date line}';
    let dm = W.measure(dlTex, { tex: true, size: size * ui });
    z.dlLab = new Label(dlTex, { at: pointAt(dlDeg, RIM), size, color: K.date, z: 30 });
    z.dlLab.addUpdater(() => {
      const a = z.dl.ray('dl').deg() * Math.PI / 180;
      z.dlLab.at = pointAt(z.dl.ray('dl').deg(), RIM);
      z.dlLab.dx = Math.cos(a) * (dm.w / 2 + 5 * ui); z.dlLab.dy = -Math.sin(a) * (dm.h / 2 + 5 * ui);
    });
    // the label can also say which hour the date line points to (two lines: its name, then the hour)
    z.dlHour = (hour) => {
      const tex = hour ? `\\begin{array}{c}\\text{date line}\\\\\\text{${hour}}\\end{array}` : dlTex;
      dm = W.measure(tex, { tex: true, size: size * ui });
      z.dlLab.setContent(tex);
    };
    return z;
  }
  // brighten or dim hour rays
  const lit = (z, ids, on) => AnimGroup(ids.map((id) => Transform(z.rays.ray(id).mobs, { stroke: on ? K.text : K.muted, width: on ? 3 : 1.5 }, { runTime: 0.6 })));
  const arcPts = (r, a, sweep) => { const n = Math.max(4, Math.ceil(Math.abs(sweep) / 3)); return Array.from({ length: n + 1 }, (_, i) => AN.polar(PL, r, a + sweep * i / n)); };


  // ================================================================== zones: the Earth from above the pole
  beat('zones', {
    learn: 'Picture the Earth from high above the North Pole: the dot at the center. The Earth turns around the pole once a day.',
    teach: 'The Earth seen from above the North Pole.',
    ask: 'Where is the North Pole in this picture, and how often does the Earth turn around it?',
    answer: 'At the center, the dot. The Earth turns around it once a day, counterclockwise as seen from above.',
  }, async (ctx) => {
    tints(ctx);
    reset();
    ctx.say();
    const z = (S.z = zoneArt(ctx, 330, ['mid', 'a6', 'noon', 'p6']));
    zoneCamNow(ctx, null);
    await ctx.play(AnimGroup([Create(z.disk, { runTime: 1.2 }), LaggedStart(z.land.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.3 }), FadeIn(z.pole, { runTime: 0.8 })]));
    // the Earth turns (the date line's ray is not drawn yet; the coastlines follow it)
    await ctx.play(z.dl.turn('dl', 90, { by: 120, runTime: 2.4 }));
    z.dl.set('dl', 90);
  });

  // ================================================================== time-zones
  beat('time-zones', {
    learn: 'A day has 24 hours, so there are 24 *time zones*, one gray ray each. Each marks an hour; the rays stay put while the land turns.',
    teach: '24 time zones, one gray ray each.',
    ask: 'Why are there 24 time zones, and what happens to the gray rays as the land turns?',
    answer: 'One for each hour of the day; each gray ray marks an hour. The rays stay where they are while the land turns under them.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const z = S.z;
    await ctx.play(z.rays.show({ lag: 0.06 }));
    await ctx.play(LaggedStart(Object.values(z.labs).map((l) => Write(l, { runTime: 0.7 })), { lagRatio: 0.3 }));
  });

  // ================================================================== date-line
  beat('date-line', {
    learn: 'The *date line* is where the calendar date jumps by one day. It turns with the land; here it stops at 8 a.m.',
    teach: 'The date line turns with the land.',
    ask: 'Which rays stay fixed, and which ray moves? Where does the date line stop?',
    answer: 'The 24 time-zone rays stay fixed; the date line’s ray turns with the land, once a day. Here it stops at 8 a.m.',
  }, async (ctx) => {
    tints(ctx, TT.date);
    ctx.say();
    const z = S.z;
    await ctx.play(AnimGroup([z.dl.show({ lag: 0 }), Write(z.dlLab, { runTime: 0.8 })]));
    await ctx.wait(0.3);
    await ctx.play(z.dl.turn('dl', 210, { by: 120, runTime: 2.6 }));
    z.dl.set('dl', 210);
    z.dlHour('8 a.m.');
  });

  // ================================================================== easy: 5 a.m. and noon
  beat('easy', {
    learn: 'The date line is at 8 a.m. Take the 5 a.m. and noon rays: the white arc from one to the other passes the date line, so it is between.',
    teach: 'Date line between 5 a.m. and noon.',
    ask: 'Is the date line’s ray between the 5 a.m. and noon rays? How can you tell?',
    answer: 'Yes: going the short way around from 5 a.m. to noon, you pass the date line (at 8 a.m.).',
  }, async (ctx) => {
    tints(ctx, TT.date);
    ctx.say();
    const z = S.z;
    const size = ctx.narrow ? 13 : 15;
    z.labs.a5 = rimLabel(ctx, '\\text{5 a.m.}', hh(5), K.text, size);
    S.easy = AN.arc(ctx.scene, PL, pointAt(hh(5)), pointAt(hh(12)), { dir: 'ccw', rpx: Math.round(0.7 * (RIM - 0.2) * ctx.scene.cam.s / ctx.uiScale), color: K.text, width: 2.5 });
    await ctx.play(AnimGroup([Write(z.labs.a5, { runTime: 0.7 }), lit(z, ['h5', 'h12'], true)]));
    await ctx.play(S.easy.show({ runTime: 1 }));
    await ctx.play(Indicate(z.dl.ray('dl').mobs, { scale: 1.2, runTime: 0.9 }));
  });

  // ================================================================== hard: 3 p.m. and 10 p.m. (held until resolve)
  beat('hard', {
    learn: 'Now the rays for 3 p.m. and 10 p.m. Is the date line’s ray between these two? Tap Yes or No below, then the › arrow.',
    teach: 'Tap Yes or No below, then the › arrow.',
    ask: 'Is the date line’s ray between the 3 p.m. and 10 p.m. rays?',
    answer: 'Hold the answer; the lesson returns to it once “between” is defined.',
  }, async (ctx) => {
    tints(ctx, TT.date);
    ctx.say();
    const z = S.z;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    const ins = w.inset();
    const size = ctx.narrow ? 13 : 15;
    z.labs.p3 = rimLabel(ctx, '\\text{3 p.m.}', hh(15), K.text, size);
    z.labs.p10 = rimLabel(ctx, '\\text{10 p.m.}', hh(22), K.text, size);
    await ctx.play(AnimGroup([S.easy.hide(), lit(z, ['h5', 'h12'], false), FadeOut(z.labs.a5, { runTime: 0.5 })]));
    await ctx.play(zoneCam(ctx, ins, { runTime: 1 }));
    await ctx.play(AnimGroup([Write(z.labs.p3, { runTime: 0.7 }), Write(z.labs.p10, { runTime: 0.7 }), lit(z, ['h15', 'h22'], true)]));
    await ctx.play(w.show());
    S.hard = await ctx.ask(w, { default: 'no' });
    ctx.say('Along the solid arc the date line is outside; along the dashed arc it’s inside. Which counts? “Between” needs a definition.', 'Two ways around.');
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
  const pext = (ctx, o = {}) => Object.assign({ x0: -4.6, x1: 4.6, y0: 0, y1: 4.6, l: ctx.narrow ? 20 : 44, r: ctx.narrow ? 22 : 44, t: ctx.narrow ? 44 : 34, b: 36 }, o);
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
    // on a phone the point names stand past the rim readouts, without a dot; a small protractor drops the dots too
    // (they would sit on the arrowheads)
    const rs = ctx.narrow ? rays.map((r) => (r.name ? Object.assign({}, r, { at: 4.9, dot: false }) : r))
      : o.small ? rays.map((r) => (r.name ? Object.assign({}, r, { dot: false }) : r)) : rays;
    S.fan = AN.fan(ctx.scene, { at: PL, name: `\\mathit{${vname}}`, nameDeg: 270, len: 4.6, rays: rs });
    // a phone's protractor and the small one beside the proof carry no tick numbers: the teal readouts give the
    // coordinates, and the numbers would crowd the angle marks (on a phone) or be struck through by the ticks (small)
    const avoid = [...rays.map((r) => r.coord), ...(o.avoid || [])];
    const nums = []; if (!ctx.narrow && !o.small) for (let c = 0; c <= 180; c += 10) if (!avoid.some((a) => Math.abs(a - c) < 6)) nums.push(c);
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
  // (the pink arc stands past the gold measures and their black boxes, so a small protractor still shows it whole;
  // on a phone it stays inside the protractor's inner arc, clear of the scale)
  const radii = () => {
    const r = 4 * S.cs / S.ctx.uiScale, gold = Math.max(22, Math.round(0.17 * r));
    const pink = Math.max(48, Math.round(0.46 * r), gold + 14 + Math.round(aSize() * 1.6) + 8);
    return { gold, pink: S.ctx.narrow ? Math.min(pink, Math.round(0.85 * 0.8 * r)) : pink };
  };
  const boxed = (a) => { a.parts.label.box = true; return a; }; // a black box behind the number hides the ray it sits on
  const aSize = () => (S.ctx.narrow ? 12 : 18);
  const angArc = (a, b, o = {}) => boxed(S.fan.arc(a, b, Object.assign({ label: 'measure', size: aSize() }, o)));
  const goldArc = (a, b, o = {}) => angArc(a, b, Object.assign({ color: K.part, rpx: radii().gold }, o));
  // the whole angle's measure stays off the figure (the middle ray runs through the middle of its arc); the maths rows carry it
const pinkArc = (a, b, o = {}) => angArc(a, b, Object.assign({ color: K.whole, rpx: radii().pink, label: '' }, o));
  // the same marks between two coordinates of the protractor (no ray of the fan needed)
  const cArc = (c1, c2, o = {}) => boxed(AN.arc(S.ctx.scene, PL, pointAt(S.prot.heading(c1)), pointAt(S.prot.heading(c2)), Object.assign({ label: 'measure', size: aSize() }, o)));
  const goldC = (c1, c2) => cArc(c1, c2, { color: K.part, rpx: radii().gold });
  const pinkC = (c1, c2) => cArc(c1, c2, { color: K.whole, rpx: radii().pink, label: '' });
  // the guess marker names its ray: before x is named the readout reads EX and the coordinate; from then on, x = the coordinate
  const MARKER = (label, named = true) => ({ range: [0, 180], snap: 5, start: 150, id: 'x', label,
    fmt: named ? (v) => `\\mathit{x}=${fmt(v)}` : (v) => `\\mathit{EX}:\\ ${fmt(v)}` });
  // the letter X at the tip of the gray guess ray, before the learner has moved it
  // (it goes as soon as the guess is made: from then on the readout beside the tip names the ray)
  function xTag(ctx) {
    const ui = ctx.uiScale, hd = S.prot.heading(150), a = hd * Math.PI / 180, w = S.marker;
    const t = (S.xtag = new Label('\\mathit{X}', { at: pointAt(hd, 4), dx: Math.cos(a) * 16 * ui, dy: -Math.sin(a) * 16 * ui, size: 18, color: K.text, z: 30 }));
    t.addUpdater(() => { if (w.draft !== undefined) t.reveal = 0; });
    return t;
  }
  // a label on a black box, so a ray running behind it does not cross its digits
  class BoxLabel extends Label { createEl() { const el = super.createEl(); el.style.background = '#000000'; el.style.padding = '0 3px'; return el; } }
  const dropTag = () => (S.xtag && S.xtag.scene ? FadeOut(S.xtag, { runTime: 0.5 }) : null);

  // ================================================================== er-ed: the simplest case, two rays on a protractor
  beat('er-ed', {
    learn: 'A simpler case first. A half protractor, as in the last lesson, centered at a point E. Ray ER crosses it at 20, and ray ED at 90.',
    teach: 'Ray ER at 20, ray ED at 90.',
    ask: 'What are the coordinates of rays ER and ED, and what is ∡RED?',
    answer: 'ER has coordinate 20 and ED has 90, so ∡RED = 90 − 20 = 70° (Protractor Postulate).',
  }, async (ctx) => {
    tints(ctx, TT.rd);
    await wipe(ctx);
    ctx.say();
    protScene(ctx, 'E', [named('R', 20, 'R'), named('D', 90, 'D')], null);
    await protShow(ctx, ['R', 'D']);
  });

  // ================================================================== ex-ray: the third ray, named
  beat('ex-ray', {
    learn: 'A third ray, EX, also starts at E and passes through a point X (points get capital letters). It is gray and can turn anywhere.',
    teach: 'A third ray, EX, in gray.',
    ask: 'Where does ray EX start, and which point is on it?',
    answer: 'It starts at E and passes through X; the gray ray can point anywhere on the protractor.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    S.marker = S.prot.marker(MARKER('Your guess for ray EX: tap or drag on the protractor', false));
    await ctx.play(Write(xTag(ctx), { runTime: 0.8 }));
    // the gray ray and its letter pulse once, so the learner sees which ray is EX before it is asked about
    await ctx.play(AnimGroup([Indicate(S.marker.mobs.filter(hasKid), { scale: 1.06, runTime: 1 }), Indicate(S.xtag, { scale: 1.3, runTime: 1 })]));
  });

  // ================================================================== inside
  beat('inside', {
    learn: 'By your own idea of “between”, where could EX sit between ER and ED? Drag the gray dot on EX or tap the protractor, then the › arrow.',
    teach: 'Drag the gray dot between ER and ED.',
    ask: 'Where can ray EX be if it is between ER (20) and ED (90)?',
    answer: 'Anywhere with coordinate x such that 20 < x < 90.',
  }, async (ctx) => {
    tints(ctx, TT.rd);
    ctx.say();
    const box = (S.box = rowsBox(ctx, 1));
    const w = S.marker;
    const g = await ctx.ask(w, { default: 50 });
    const inside = (S.inside = g > 20 && g < 90);
    const mid = g <= 20 ? 'ER' : g >= 90 ? 'ED' : 'EX';
    const order = [20, 90, g].sort((a, b) => a - b).map(fmt);
    ctx.say(inside ? `Yes: its coordinate, ${fmt(g)}, is between 20 and 90, so EX is between ER and ED. So is every ray in the blue wedge.`
      : g === 20 || g === 90 ? `At ${fmt(g)} it lies right on ${g === 20 ? 'ER' : 'ED'}, not between them. EX is between them anywhere in the blue wedge.`
        : `At ${fmt(g)} it’s outside: look at ${nb(order.join(' < '))}. ${mid} is in the middle, not EX. EX is between them in the blue wedge.`, 'Between, by coordinates.');
    await ctx.play(AnimGroup([w.reveal([20, 90], { open: true }), dropTag()].filter(Boolean)));
    S.eq = dyn(rowAt(ctx, box, co(order.join('<')), 0));
    await ctx.play(AnimGroup([protCam(ctx, box.inset, { runTime: 1 }), Write(S.eq, { runTime: 1.2 })].filter(Boolean)));
    if (!inside && g !== 20 && g !== 90) await ctx.play(Indicate(S.fan.ray(g < 20 ? 'R' : 'D').mobs, { scale: 1.3, runTime: 0.9 }));
  });

  // ================================================================== x-coord: a letter for EX's coordinate
  beat('x-coord', {
    learn: `Name EX’s coordinate with the small letter x. EX is between when ${nb('20 < x < 90')}: x is more than 20 and less than 90.`,
    teach: 'EX is between when 20 < x < 90.',
    ask: 'Read 20 < x < 90 aloud. Which coordinates of EX does it allow?',
    answer: '“x is more than 20 and less than 90”: every coordinate in the blue wedge, such as 21, 50 or 89.5, but not 20, 90 or anything outside.',
  }, async (ctx) => {
    tints(ctx, TT.rd, TT.x);
    ctx.say();
    // a guess inside the angle turns into x where it stands: the 20 and 90 stay, only the guessed number changes
    if (S.inside && hasKid(S.eq)) {
      const next = dyn(leftTwin(ctx, S.eq, co('20<x<90')));
      await ctx.play(TransformMatchingTex(S.eq, next, { runTime: 1.2 }));
      S.eq = next;
      await ctx.play(Indicate(next, { scale: 1.12, runTime: 0.8 }));
      return;
    }
    const next = dyn(rowAt(ctx, S.box, co('20<x<90'), 0));
    await ctx.play(FadeOut(S.eq, { runTime: 0.5 }));
    S.eq = next;
    await ctx.play(Write(next, { runTime: 1.2 }));
  });

  // ================================================================== three-rays: any three rays in a half-turn
  const Wait0 = () => E.Wait(0.01);
  const DEF = { a: 0, b: 45, c: 105 }; // the half-turn from the 5 a.m. ray round to noon, as in the hook
  beat('three-rays', {
    learn: 'Now three rays from a point O: OA, OB, OC, in one *half-turn* (half a full turn around O), so one half protractor reads all three.',
    teach: 'Three rays OA, OB, OC in one half-turn.',
    ask: 'What is a half-turn, and why must the three rays lie in one?',
    answer: 'A half-turn is half of a full turn around O, the span of a half protractor (OA may lie right on its flat edge). Only then does one half protractor give all three rays coordinates to compare.',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const box = (S.box = rowsBox(ctx, 4));
    protScene(ctx, 'O', [named('A', DEF.a, 'A'), named('B', DEF.b, 'B'), named('C', DEF.c, 'C')], box.inset, { avoid: [180, 135, 75] });
    await protShow(ctx, ['A', 'B', 'C']);
  });

  // ================================================================== abc: the letters a, b, c
  const abcRow = () => `${co('a')}=${co('0')},\\ ${co('b')}=${co('45')},\\ ${co('c')}=${co('105')}`;
  beat('abc', {
    learn: `Name each ray’s coordinate by the small letter of its point: ${nb('a')} for OA, ${nb('b')} for OB and ${nb('c')} for OC.`,
    teach: 'Coordinates a, b, c: here 0, 45, 105.',
    ask: 'What are a, b and c here?',
    answer: 'a = 0 (ray OA), b = 45 (ray OB), c = 105 (ray OC).',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    S.defNums = dyn(rowAt(ctx, S.box, abcRow(), 0, 20));
    await ctx.play(Write(S.defNums, { runTime: 1.2 }));
  });

  // ================================================================== definition
  beat('definition', {
    learn: `Definition: for rays in one half-turn, OB is *between* OA and OC, written OA‑OB‑OC, iff (if and only if) ${nb('a < b < c')} or ${nb('a > b > c')}.`,
    teach: 'Betweenness of rays, defined.',
    ask: 'State the definition of betweenness of rays. What must be true of the three rays first?',
    answer: 'If OA, OB, OC lie in a half-turn with coordinates a, b, c, then OB is between OA and OC (OA-OB-OC) iff a < b < c or a > b > c.',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    const box = S.box;
    const half = dyn(rowAt(ctx, box, '\\text{For rays in one half-turn:}', 1, 20));
    const def = dyn(rowAt(ctx, box, `\\mathit{OA}\\text{-}\\mathit{OB}\\text{-}\\mathit{OC}\\ \\text{ iff }\\ ${co('a<b<c')}\\ \\text{ or }\\ ${co('a>b>c')}`, 2, 20));
    const sub = dyn(rowAt(ctx, box, co('a<b<c'), 3, 20));
    S.defIneq = dyn(rowAt(ctx, box, co('0<45<105'), 3, 20));
    await ctx.play(Write(half, { runTime: 1 }));
    await ctx.play(Write(def, { runTime: 2 }));
    // here: the numbers fly down from the row a = 0, b = 45, c = 105 into the places of the letters
    await ctx.play(Write(sub, { runTime: 0.7 }));
    await ctx.play(TransformMatchingTex(sub, S.defIneq, { extra: [S.defNums], key: [['a', null], ['b', null], ['c', null]], runTime: 1.3 }));
    await ctx.play(Indicate(S.fan.ray('B').mobs, { scale: 1.3, runTime: 0.9 }));
  });

  // ================================================================== flip: why "or a > b > c"
  beat('flip', {
    learn: `Why “or ${nb('a > b > c')}”? Count the other way: ${nb('a = 180')}, ${nb('b = 135')}, ${nb('c = 75')}. OB stays in the middle, as B did when the ruler turned around.`,
    teach: 'Count the other way: 180 > 135 > 75.',
    ask: 'Why does the definition allow a > b > c as well as a < b < c?',
    answer: 'The protractor can be numbered either way around; with the numbering reversed, the middle ray still has the middle coordinate, with the inequalities reversed.',
  }, async (ctx) => {
    tints(ctx, TT.abc, TT.flip);
    ctx.say();
    const box = S.box;
    const nums = dyn(rowAt(ctx, box, `${co('a')}=${co('180')},\\ ${co('b')}=${co('135')},\\ ${co('c')}=${co('75')}`, 0, 20));
    const ineq = dyn(rowAt(ctx, box, co('180>135>75'), 3, 20));
    await ctx.play(AnimGroup([S.prot.flip({ runTime: 1.6 }), FadeOut([S.defNums, S.defIneq], { runTime: 0.8 })]));
    S.defNums = nums; S.defIneq = ineq;
    await ctx.play(Write(nums, { runTime: 1 }));
    await ctx.play(Write(ineq, { runTime: 1 }));
    await ctx.play(Indicate(S.fan.ray('B').mobs, { scale: 1.3, runTime: 0.9 }));
  });

  // ================================================================== the three angles at E (angles, measures, sum)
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
  // the two maths rows for EX at x: the angles by name, then by number
  function eqRow(x) {
    const sh = sumShape(x), nm = (p) => `\\measuredangle ${p[0]}E${p[1]}`;
    if (sh.same) return { sym: `\\mathit{EX}\\text{ lies along }\\mathit{${x === 20 ? 'ER' : 'ED'}}`, num: '\\text{no angle between them}' };
    const sym = `${gd(nm(sh.parts[0]))}+${gd(nm(sh.parts[1]))}=${pk(nm(sh.whole))}`;
    // when EX leaves the angle the row also says which ray is in the middle now
    const sum = `${gd(fmt(sh.p))}+${gd(fmt(sh.q))}=${pk(fmt(sh.r))}`;
    const num = sh.mid === 'X' ? sum : `\\mathit{E${sh.mid}}\\text{ is between: }${sum}`;
    return { sym, num };
  }
  // the arcs follow EX: gold for the two smaller angles, pink for the whole, and the rows follow too
  function sumRestyle(x) {
    const sh = sumShape(x);
    const R = radii();
    const key = (a, b) => [a, b].sort().join('');
    // a smaller angle shows its measure (never a 0° one); the whole angle's measure is in the pink number of the row
    const part = (m) => (m < 0.5 ? '' : `${fmt(Math.round(m))}^{\\circ}`);
    for (const k of Object.keys(S.arcs)) S.arcs[k].set({ color: K.part, labelColor: K.part, rpx: R.gold, label: part });
    S.arcs[key(sh.whole[0], sh.whole[1])].set({ color: K.whole, labelColor: K.whole, rpx: R.pink, label: '' });
    const e = eqRow(x);
    S.rowSym.setContent(e.sym); S.rowNum.setContent(e.num);
  }
  beat('angles', {
    learn: 'Back to ER and ED, with ray EX at 50. EX splits the whole angle ∠RED, in pink, into two smaller gold angles: ∠REX and ∠XED.',
    teach: 'EX splits angle RED into two gold angles.',
    ask: 'Which three angles do the rays ER, EX and ED make?',
    answer: '∠REX and ∠XED (the two smaller angles, side by side) and ∠RED (the whole angle).',
  }, async (ctx) => {
    tints(ctx, TT.red, TT.parts);
    await wipe(ctx);
    ctx.say();
    const box = (S.box = rowsBox(ctx, 3));
    protScene(ctx, 'E', [named('R', SUM.R, 'R'), named('D', SUM.D, 'D'), named('X', 50, 'X', { color: K.text })], box.inset, { avoid: [35, 70, 130] });
    S.arcs = { RX: goldArc('R', 'X'), DX: goldArc('X', 'D'), DR: pinkArc('R', 'D') };
    const e0 = eqRow(50);
    S.rowSym = dyn(rowAt(ctx, box, e0.sym, 0, 20));
    S.rowNum = dyn(rowAt(ctx, box, e0.num, 1, 20));
    await protShow(ctx, ['R', 'D', 'X']);
    sumRestyle(50);
    await ctx.play(LaggedStart([S.arcs.RX, S.arcs.DX].map((a) => a.show({ runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(S.arcs.DR.show({ runTime: 0.8 }));
  });

  beat('measures', {
    learn: `Measure each by subtracting: ${nb('50 − 20 = 30')} and ${nb('90 − 50 = 40')}. Then ${nb('30 + 40 = 70')}, and ${nb('∡RED = 90 − 20 = 70')} too.`,
    teach: '30° + 40° = 70°: the parts make the whole.',
    ask: 'Find ∡REX, ∡XED and ∡RED. What do you notice?',
    answer: '∡REX = 50 − 20 = 30°, ∡XED = 90 − 50 = 40°, ∡RED = 90 − 20 = 70°, and 30 + 40 = 70.',
  }, async (ctx) => {
    tints(ctx, TT.m3);
    ctx.say();
    await ctx.play(Write(S.rowSym, { runTime: 1.2 }));
    // the measures fly from their arcs into the places of the angles' names; + and = come down from the row above
    await ctx.play(AnimGroup([S.arcs.RX.flash(), S.arcs.DX.flash()]));
    await ctx.play(TransformMatchingTex(ghost(S.rowSym), S.rowNum, { extra: [S.arcs.RX.parts.label, S.arcs.DX.parts.label], runTime: 1.4 }));
    await ctx.play(Indicate(S.rowNum, { scale: 1.1, runTime: 0.8 }));
  });

  beat('sum', {
    learn: 'Is that luck? Drag the gray ring at the tip of ray EX to 3 new places, between ER and ED or outside them. Watch the numbers.',
    teach: 'Drag the ring on ray EX to 3 new places.',
    ask: 'If EX is between ER and ED, what is true of the three angles?',
    answer: '∡REX + ∡XED = ∡RED. When EX is outside, ER or ED is in the middle: for x > 90, ∡RED + ∡DEX = ∡REX; for x < 20, ∡XER + ∡RED = ∡XED.',
  }, async (ctx) => {
    tints(ctx);
    const st = ctx.store;
    st.places = st.places || [];
    ctx.say();
    const box = S.box;
    if (st.at !== undefined) { S.fan.set('X', S.prot.heading(st.at)); sumRestyle(st.at); }
    S.count = dyn(T(`places ${Math.min(st.places.length, 3)} of 3`, box.at(2), { size: ctx.narrow ? 16 : 18, color: K.muted }));
    await ctx.play(FadeIn(S.count, { runTime: 0.6 }));
    const tell = (x) => {
      const n = st.places.length, left = 3 - n, sh = sumShape(x);
      const mid = sh.mid !== 'X' ? ` E${sh.mid} is between now, so ∠${sh.whole[0]}E${sh.whole[1]} is the whole.` : '';
      S.count.setContent(`places ${Math.min(n, 3)} of 3`);
      const out = st.places.some((p) => p < 20 || p > 90);
      try {
        // the numbers in the words take the colors of the row: the two smaller angles gold, the whole pink (the whole
        // angle's name stays white: three tinted quantities are enough)
        if (n < 3) tints(ctx, [[String(sh.p), K.part, 'tex'], [String(sh.q), K.part, 'tex'], [String(sh.r), K.whole, 'tex']]);
        else tints(ctx);
        if (n >= 3) ctx.say('Whenever one ray is between, the two smaller angles add up to the whole. Tap the › arrow to continue.', 'Three places. Tap the › arrow.');
        else ctx.say(`${nb(`${sh.p} + ${sh.q} = ${sh.r}`)}.${mid} Keep going${out ? '' : ': try a place outside the angle too'}.`, `Drag ${left} more ${left === 1 ? 'time' : 'times'}.`);
      } catch (e) { /* the beat changed */ }
    };
    const drag = S.fan.drag('X', {
      coords: [0, 180], snap: 5, label: 'Ray EX: drag it around the protractor',
      onRelease: (d) => {
        st.at = d.coord;
        if (d.coord === 20 || d.coord === 90) { try { ctx.say(`EX is on top of ${d.coord === 20 ? 'ER' : 'ED'}. Try a new place.`, 'Try a new place.'); } catch (e) { /* ignore */ } return; }
        if (d.coord === 50 || st.places.includes(d.coord)) { try { ctx.say(d.coord === 50 ? 'Back where it started. Try a new place.' : 'You have been there. Try a new place.', 'Try a new place.'); } catch (e) { /* ignore */ } return; }
        st.places.push(d.coord);
        tell(d.coord);
        ctx.poke();
      },
    });
    drag.on((d) => { sumRestyle(d.coord); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) { drag.lock(); return; }
    await ctx.explore({
      done: () => st.places.length >= 3,
      progress: () => st.places.length,
      autoComplete: () => { for (const x of [35, 70, 130]) { S.fan.set('X', x); sumRestyle(x); st.at = x; st.places.push(x); } tell(130); },
    });
    drag.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== theorem: the pattern, for any three rays
  const THM_B = 124; // px under the baseline: the vertex name and, in the confession, the theorem
  const numSum = () => `${gd('45^{\\circ}')}+${gd('60^{\\circ}')}=${pk('105^{\\circ}')}`;
  const protArcs = () => {
    const lab = (m) => `${Math.round(m)}^{\\circ}`;
    S.arcs = { AB: goldArc('A', 'B', { label: lab }), BC: goldArc('B', 'C', { label: lab }), AC: pinkArc('A', 'C') };
  };
  const AOB = '\\measuredangle AOB', BOC = '\\measuredangle BOC', AOC = '\\measuredangle AOC';
  const THM = `${gd(AOB)}+${gd(BOC)}=${pk(AOC)}`;
  beat('theorem', {
    learn: 'Like the Betweenness of Points Theorem: if OA‑OB‑OC, the two smaller angles add up to the whole: the *Betweenness of Rays Theorem*.',
    teach: 'The Betweenness of Rays Theorem.',
    ask: 'State the Betweenness of Rays Theorem.',
    answer: 'If OA-OB-OC, then ∡AOB + ∡BOC = ∡AOC. It is the partner of the Betweenness of Points Theorem (if A-B-C, then AB + BC = AC).',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx);
    ctx.say();
    const box = (S.box = rowsBox(ctx, 3));
    protScene(ctx, 'O', [named('A', DEF.a, 'A'), named('B', DEF.b, 'B'), named('C', DEF.c, 'C')], box.inset, { avoid: [180, 135, 75] });
    await protShow(ctx, ['A', 'B', 'C']);
    protArcs();
    await ctx.play(LaggedStart([S.arcs.AB.show({ runTime: 0.7 }), S.arcs.BC.show({ runTime: 0.7 }), S.arcs.AC.show({ runTime: 0.7 })], { lagRatio: 0.3 }));
    const rows = [`\\text{If }\\mathit{OA}\\text{-}\\mathit{OB}\\text{-}\\mathit{OC}\\text{, then}`, THM, numSum()].map((t, k) => dyn(rowAt(ctx, box, t, k, 20)));
    await ctx.play(LaggedStart(rows.map((r) => Write(r, { runTime: 1 })), { lagRatio: 0.6 }));
  });

  // ================================================================== proof-intro, proof, proof-add, proof-end, proof-subst
  // The table is built in full but written a row at a time: the given and the definition first (what we know), the
  // Protractor Postulate only once the learner has said what turns angles into numbers, then each rewrite in place.
  // `rev` is the second case (a > b > c), shown whole in the confession.
  const proofRows = (rev, narrow) => {
    const d = rev ? { ab: 'a-b', bc: 'b-c', ac: 'a-c' } : { ab: 'b-a', bc: 'c-b', ac: 'c-a' };
    const sum = `${gd(AOB)}+${gd(BOC)}`, parts = `(${co(d.ab)})+(${co(d.bc)})`;
    return [
      { id: 's0', s: '\\mathit{OA}\\text{-}\\mathit{OB}\\text{-}\\mathit{OC}', r: 'Given' },
      { id: 's1', s: rev ? co('a>b>c') : co('a<b<c'), r: 'Definition of betweenness of rays' },
      { id: 's2', s: `\\begin{array}{l}${gd(AOB)}=${co(d.ab)}\\\\${gd(BOC)}=${co(d.bc)}\\\\${pk(AOC)}=${co(d.ac)}\\end{array}`, r: 'Protractor Postulate' },
      // the first case writes step 4 as the sum of the parts, then rewrites it to c - a; the second shows the whole chain
      { id: 's3', s: !rev ? `${sum}=${parts}` : narrow ? `\\begin{array}{l}${sum}\\\\=${parts}=${co(d.ac)}\\end{array}` : `${sum}=${parts}=${co(d.ac)}`, r: 'Addition' },
      { id: 's4', s: THM, r: 'Substitution' },
    ];
  };
  const S3_DONE = `${gd(AOB)}+${gd(BOC)}=${co('c-a')}`;
  // the small protractor beside the proof: fewer tick numbers, so 105 and the readouts are not crowded (flipped: 180, 135, 75 and 60, 90, 120)
  const SMALL_AVOID = [180, 135, 75, 120, 90, 60];
  const proofOpts = (ctx) => ({ size: ctx.narrow ? 14 : 16, width: ctx.narrow ? undefined : Math.min(ctx.size.w * 0.5, 560) });
  // a row of the table that does not appear by plain writing: its number and reason write on beside the statement
  const rowExtras = (p, id) => [cellOf(p, id, 'n'), cellOf(p, id, 'r')].filter(Boolean).map((m) => Write(m, { runTime: 0.6 }));
  beat('proof-intro', {
    learn: `Three tries don’t prove it for every ray; a proof does. Given OA‑OB‑OC, with our rays at 0, 45, 105, the definition says ${nb('a < b < c')}.`,
    teach: 'A proof, from the given: a < b < c.',
    ask: 'Why is trying three places not enough, and what does the definition tell us about a, b and c?',
    answer: 'Three places are three examples; the theorem claims it for every ray between. A proof covers them all at once. From OA-OB-OC, the definition gives a < b < c (or a > b > c).',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'prot', text: 'Protractor Postulate' }, { id: 'ruler', text: 'Ruler Postulate' }, { id: 'subst', text: 'Substitution' }]));
    const p = (S.proof = W.proof(ctx.scene, proofRows(false, ctx.narrow), proofOpts(ctx)));
    p.blank('s2', 'r');
    const ins = merge(p.inset(), w.inset());
    // a phone has no room for a figure between the table and the boxes: the protractor comes in the confession
    if (!ctx.narrow) {
      protScene(ctx, 'O', [named('A', DEF.a, 'A'), named('B', DEF.b, 'B'), named('C', DEF.c, 'C')], ins, { ext: { b: 78 }, avoid: SMALL_AVOID, small: true });
      S.ro = S.prot.readout(S.fan, ['A', 'B', 'C'], { color: K.coord });
      S.dyn = [];
      await ctx.play(AnimGroup([S.prot.show({ runTime: 1.2 }), S.fan.show({ lag: 0.25 })]));
      await ctx.play(S.ro.show());
    }
    await ctx.play(p.show({ from: 's0', upTo: 's1' }));
    // what the proof must reach stays on screen, in gray, just under the place where its last step will stand
    const last = p.rowBox('s4'), ui = ctx.uiScale;
    S.goal = new Label(`\\text{Prove: }${AOB}+${BOC}=${AOC}`, { space: 'hud', at: [last.x, last.y + last.h + 14 * ui], align: 'left', valign: 'top', size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 });
    await ctx.play(Write(S.goal, { runTime: 1 }));
  });

  beat('proof', {
    learn: `All we know is the order ${nb('a < b < c')}. What turns each angle into numbers we can add? Tap one of the three rules below, then ›.`,
    teach: 'Tap a rule below, then the › arrow.',
    ask: 'Which rule turns each angle into a difference of coordinates, such as ∡AOB = b − a?',
    answer: 'The Protractor Postulate: ∡AOB = b − a, ∡BOC = c − b and ∡AOC = c − a, each the larger coordinate minus the smaller.',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    const w = S.opts, p = S.proof;
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'prot' });
    tints(ctx, TT.abc, ang('AOB', K.part));
    ctx.say(g === 'prot' ? `Yes: the Protractor Postulate says each measure is the difference of the rays’ coordinates, the larger minus the smaller: ${nb('∡AOB = b − a')}.`
      : g === 'ruler' ? 'Close, but these are angles, not distances. The Protractor Postulate says each measure is the larger coordinate minus the smaller.'
        : 'Nothing is substituted yet. The Protractor Postulate says each measure is the larger coordinate minus the smaller.', 'The Protractor Postulate.');
    await ctx.play(AnimGroup([w.reveal('prot'), p.show({ from: 's2', upTo: 's2' })]));
    await ctx.play(p.fill('s2', 'r', 'Protractor Postulate'));
    await ctx.play(p.flash('s2'));
  });

  beat('proof-add', {
    learn: `We want ${nb('∡AOB + ∡BOC')}, so add the first two lines of step 3: ${nb('(b − a) + (c − b)')}. That is step 4.`,
    teach: 'Step 4: add the first two lines of step 3.',
    ask: 'What do the first two lines of step 3 give when you add them?',
    answer: '∡AOB + ∡BOC = (b − a) + (c − b), by adding equal things to equal things (the addition property of equality).',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    const p = S.proof;
    // the rule is chosen: its three boxes make room for the growing table
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    // the two lines of step 3 slide down and join into step 4; the third line (∡AOC) stays where it is
    const s2 = cellOf(p, 's2', 's'), s3 = cellOf(p, 's3', 's');
    await ctx.play(TransformMatchingTex(ghost(s2), s3, { key: [['\\measuredangle AOC', null], ['c-a', null]], runTime: 1.5 }));
    await ctx.play(AnimGroup(rowExtras(p, 's3')));
    if (!ctx.narrow) {
      // the two gold angles and the pink whole on the protractor beside it
      protArcs();
      S.numLab = new Label(numSum(), { at: PL, dy: 58 * ctx.uiScale, size: 18, color: K.text, z: 30 });
      await ctx.play(LaggedStart([S.arcs.AB.show({ runTime: 0.7 }), S.arcs.BC.show({ runTime: 0.7 }), S.arcs.AC.show({ runTime: 0.7 })], { lagRatio: 0.3 }));
      await ctx.play(Write(S.numLab, { runTime: 0.9 }));
    } else await ctx.play(p.flash('s3'));
  });

  beat('proof-end', {
    learn: `In ${nb('(b − a) + (c − b)')}, the ${nb('b')} and the ${nb('−b')} make 0, leaving ${nb('c − a')}. Step 4 becomes ${nb('∡AOB + ∡BOC = c − a')}.`,
    teach: 'The b and the −b make 0: c − a is left.',
    ask: 'Why does (b − a) + (c − b) equal c − a?',
    answer: 'The b and the −b make 0: (b − a) + (c − b) = b − a + c − b = c − a.',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    const p = S.proof, s3 = cellOf(p, 's3', 's');
    // b and -b and the brackets drop out; c hops over to stand in front of -a
    const to = twin(s3, S3_DONE);
    await ctx.play(TransformMatchingTex(s3, to, { key: [['c', 'c'], ['-a', '-a']], runTime: 1.4 }));
    p.set('s3', 's', S3_DONE, { color: K.text });
    if (to.scene) to.scene.remove(to);
    await ctx.play(p.flash('s3'));
  });

  beat('proof-subst', {
    learn: `But step 3 also says ${nb('∡AOC = c − a')}. *Substitution* puts ∡AOC in the place of ${nb('c − a')}, and the proof is done.`,
    teach: 'Step 5: ∡AOC takes the place of c − a.',
    ask: 'What does substitution mean, and what does it do in step 5?',
    answer: 'Putting one thing in place of something equal to it. Step 3 says ∡AOC = c − a, so ∡AOC replaces c − a in step 4, giving ∡AOB + ∡BOC = ∡AOC.',
  }, async (ctx) => {
    tints(ctx, TT.ac, TT.aoc);
    ctx.say();
    const p = S.proof, s2 = cellOf(p, 's2', 's'), s3 = cellOf(p, 's3', 's'), s4 = cellOf(p, 's4', 's');
    // step 4 comes down a row; c - a fades and ∡AOC flies in from the last line of step 3
    await ctx.play(TransformMatchingTex(ghost(s3), s4, { extra: [s2], key: [['c-a', null]], runTime: 1.4 }));
    await ctx.play(AnimGroup(rowExtras(p, 's4')));
    await ctx.play(p.flash('s4'));
  });

  // ================================================================== confess
  beat('confess', {
    learn: `I have to confess: that proof covered only ${nb('a < b < c')}. Numbered the other way, ${nb('a > b > c,')} the same five steps work too.`,
    teach: 'The proof, numbering reversed.',
    ask: 'Complete the proof for a > b > c.',
    answer: '∡AOB = a − b, ∡BOC = b − c, ∡AOC = a − c (Protractor Postulate); (a − b) + (b − c) = a − c (addition); so ∡AOB + ∡BOC = ∡AOC (substitution).',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    const gone = [S.opts ? S.opts.hide() : null, S.proof.hide(), S.goal && S.goal.scene ? FadeOut(S.goal, { runTime: 0.5 }) : null].filter(Boolean);
    S.opts = null;
    await ctx.play(AnimGroup(gone));
    const p2 = (S.proof2 = W.proof(ctx.scene, proofRows(true, ctx.narrow), proofOpts(ctx)));
    const ins = p2.inset();
    if (ctx.narrow) {
      // the figure is built here on a phone: the table above, nothing else in the way
      protScene(ctx, 'O', [named('A', DEF.a, 'A'), named('B', DEF.b, 'B'), named('C', DEF.c, 'C')], ins, { ext: { b: THM_B }, avoid: SMALL_AVOID, small: true });
      await protShow(ctx, ['A', 'B', 'C']);
      protArcs();
      await ctx.play(LaggedStart([S.arcs.AB.show({ runTime: 0.7 }), S.arcs.BC.show({ runTime: 0.7 }), S.arcs.AC.show({ runTime: 0.7 })], { lagRatio: 0.3 }));
    } else await ctx.play(protCam(ctx, ins, { runTime: 1 }, { b: THM_B }));
    await ctx.play(AnimGroup([S.prot.flip({ runTime: 1.6 })]));
    await ctx.play(p2.show({ from: 's0', upTo: 's4' }));
    if (S.numLab) await ctx.play(FadeOut(S.numLab, { runTime: 0.5 }));
    const name = (S.thm = new Label(`\\begin{array}{c}\\text{Betweenness of Rays Theorem}\\\\${THM}\\\\${numSum()}\\end{array}`, { at: PL, dy: 76 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.text, z: 30 }));
    await ctx.play(Write(name, { runTime: 1.6 }));
  });

  // ================================================================== bisect, bisects, halves, bisector-theorem
  // the rows of the bisector: the subtraction, the word, and (from halves on) each half against the whole, for ED at d
  const bisRow0 = (d) => { const m = (20 + d) / 2, h = m - 20; return `${co(fmt(m))}-${co('20')}=${gd(fmt(h))}=${co(fmt(d))}-${co(fmt(m))}`; };
  // the word's row; on a phone it takes two rows, so it keeps a readable size
  const bisRow1 = (d, narrow) => {
    const h = (d - 20) / 2, a = `\\mathit{ER}\\text{-}\\mathit{EX}\\text{-}\\mathit{ED}\\text{ and }${gd(fmt(h))}=${gd(fmt(h))}`, b = `\\mathit{EX}\\text{ bisects }${pk('\\angle\\mathit{RED}')}`;
    return narrow ? [a, `\\text{so }${b}`] : [`${a}\\text{, so }${b}`];
  };
  const bisN = (ctx) => (ctx.narrow ? 2 : 1); // how many rows the word's row takes: the half against the whole comes after them
  const bisRow2 = (d) => `${gd(fmt((d - 20) / 2))}=\\tfrac{1}{2}\\cdot${pk(fmt(d - 20))}`;
  beat('bisect', {
    learn: 'ER at 20, ED at 90 again. Where must EX go to split ∠RED into two equal angles? Drag the gray dot on EX or tap the protractor, then ›.',
    teach: 'Drag the gray dot to halve angle RED.',
    ask: 'Where is the ray that cuts ∠RED into two equal angles? How big is each?',
    answer: 'At 55, halfway between 20 and 90. Each angle is 35°, half of ∡RED = 70°.',
  }, async (ctx) => {
    tints(ctx, TT.rd, TT.red);
    await wipe(ctx);
    ctx.say();
    const box = (S.box = rowsBox(ctx, 2 + bisN(ctx)));
    protScene(ctx, 'E', [named('R', 20, 'R'), named('D', 90, 'D')], null);
    await protShow(ctx, ['R', 'D']);
    const w = (S.marker = S.prot.marker(MARKER('Your guess for ray EX: tap or drag on the protractor')));
    await ctx.play(Write(xTag(ctx), { runTime: 0.6 }));
    const g = await ctx.ask(w, { default: 55 });
    tints(ctx, TT.bis, TT.red);
    ctx.say(g === 55 ? `55: then ${nb('55 − 20 = 35')} and ${nb('90 − 55 = 35')}. Two equal angles of 35°, and each is half of the 70° whole.`
      : g === 45 ? `45 is half of 90, but ∠RED starts at 20, not 0. Halfway from 20 to 90 is ${nb('(20 + 90) ÷ 2 = 55')}: 35° on each side.`
        : `It’s 55: halfway from 20 to 90 is ${nb('(20 + 90) ÷ 2 = 55')}, with 35° on each side, and 35 is half of 70.`, 'Two equal angles at 55.');
    await ctx.play(AnimGroup([w.reveal(55, g === 55 ? { label: '' } : {}), dropTag()].filter(Boolean))); // a right guess carries its own number; no second 55 on top
    await ctx.play(protCam(ctx, box.inset, { runTime: 1 }) || Wait0());
    S.arcs = { RX: goldC(20, 55), XD: goldC(55, 90), RD: pinkC(20, 90) };
    await ctx.play(LaggedStart([S.arcs.RX.show({ runTime: 0.8 }), S.arcs.XD.show({ runTime: 0.8 }), S.arcs.RD.show({ runTime: 0.8 })], { lagRatio: 0.35 }));
    S.bisRows = [dyn(rowAt(ctx, box, bisRow0(90), 0))];
    await ctx.play(Write(S.bisRows[0], { runTime: 1.2 }));
  });

  beat('bisects', {
    learn: 'A ray between an angle’s sides that cuts it into two equal angles *bisects* it, as a midpoint bisects a segment. EX bisects ∠RED.',
    teach: 'EX bisects angle RED.',
    ask: 'What does it mean for a ray to bisect an angle?',
    answer: 'The ray lies between the angle’s two sides and splits it into two angles of the same measure, just as a midpoint splits a segment into two equal segments.',
  }, async (ctx) => {
    tints(ctx, TT.red);
    ctx.say();
    const said = bisRow1(90, ctx.narrow).map((t, k) => dyn(rowAt(ctx, S.box, t, 1 + k)));
    S.bisRows.push(...said);
    await ctx.play(LaggedStart(said.map((r) => Write(r, { runTime: 1.2 })), { lagRatio: 0.6 }));
  });

  // halves: ED turns, EX stays halfway, and each gold angle stays half of the pink one, whatever the angle
  beat('halves', {
    learn: 'Only for this angle? Watch ED turn while EX stays halfway between ER and ED: each gold angle is always half of the pink ∠RED.',
    teach: 'ED turns; EX keeps halving angle RED.',
    ask: 'As ED turns and EX keeps bisecting ∠RED, how does each gold angle compare with ∠RED?',
    answer: 'Each gold angle is always half of ∡RED: with ED at 150, ∡RED = 130° and each half is 65°; with ED at 50, ∡RED = 30° and each half is 15°.',
  }, async (ctx) => {
    tints(ctx, TT.red);
    ctx.say();
    const box = S.box, rows = S.bisRows;
    // the guessed and revealed rays give way to a white ray X that follows ED, with arcs that follow the rays
    const old = [...S.marker.mobs, ...Object.values(S.arcs)].filter(hasKid);
    const xr = named('X', 55, 'X');
    if (ctx.narrow) Object.assign(xr, { at: 4.9, dot: false });
    const add = S.fan.add(xr);
    S.arcs = { RX: goldArc('R', 'X'), XD: goldArc('X', 'D'), RD: pinkArc('R', 'D') };
    await ctx.play(AnimGroup([FadeOut(old, { runTime: 0.6 }), add, ...Object.values(S.arcs).map((a) => a.show({ runTime: 0.6 }))]));
    const last = 1 + bisN(ctx);
    const r2 = (rows[last] = dyn(rowAt(ctx, box, bisRow2(90), last)));
    await ctx.play(Write(r2, { runTime: 0.9 }));
    // ED at d (an even number, so the halfway ray has a whole-number coordinate); the rows follow
    let shown = 90;
    const setD = (d) => {
      d = Math.round(d / 2) * 2;
      S.fan.set('D', S.prot.heading(d)); S.fan.set('X', S.prot.heading((20 + d) / 2));
      if (d !== shown) { shown = d; rows[0].setContent(bisRow0(d)); bisRow1(d, ctx.narrow).forEach((t, k) => rows[1 + k].setContent(t)); r2.setContent(bisRow2(d)); }
      ctx.scene.requestRender();
    };
    const turnD = (to, rt) => { let from = 90; return new Anim({ runTime: rt }, { begin: () => { from = shown; }, update: (a) => setD(from + (to - from) * a) }); };
    await ctx.play(turnD(150, 2));
    await ctx.wait(0.6);
    await ctx.play(turnD(50, 2.4));
    await ctx.wait(0.6);
    await ctx.play(turnD(90, 1.4));
    setD(90);
    await ctx.play(AnimGroup([S.arcs.RX.flash(), S.arcs.XD.flash()]));
  });

  beat('bisector-theorem', {
    learn: 'This is the *Angle Bisector Theorem*: each of the two angles is half the whole, because the two equal angles add up to the whole.',
    teach: 'Each half is half the whole angle.',
    ask: 'A ray bisects an angle of 70°. How big is each of the two angles, and which theorem says so?',
    answer: '35° each, by the Angle Bisector Theorem: the two equal angles add up to 70°, so each is half of 70°. It is the angle version of the Midpoint Theorem.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const last = 1 + bisN(ctx);
    const named2 = dyn(rowAt(ctx, S.box, `\\text{Angle Bisector Theorem: }${bisRow2(90)}`, last));
    await ctx.play(AnimGroup([FadeOut(S.bisRows[last], { runTime: 0.5 }), Write(named2, { runTime: 1.2 })]));
    S.bisRows[last] = named2;
    await ctx.play(AnimGroup([S.arcs.RX.flash(), S.arcs.XD.flash()]));
  });

  // ================================================================== your-turn
  beat('your-turn', {
    learn: 'Your turn. Place EX so that ED, at 90, bisects ∠REX. Drag the gray dot on EX or tap the protractor, then the › arrow.',
    teach: 'Drag the gray dot so ED bisects ∠REX.',
    ask: 'ED bisects ∠REX, with ER at 20 and ED at 90. Find the coordinate of EX.',
    answer: '160. ED is between ER and EX with equal halves: 90 − 20 = 70. With x the coordinate of EX, ∡DEX = x − 90 (Protractor Postulate), so x − 90 = 70 and x = 70 + 90 = 160.',
  }, async (ctx) => {
    tints(ctx, TT.d90, TT.rex);
    await wipe(ctx);
    ctx.say();
    const box = rowsBox(ctx, 3);
    // a guess at 160 puts its number on the left: on a phone the protractor keeps room for it while the learner aims
    const wideL = ctx.narrow ? { l: 46 } : undefined;
    protScene(ctx, 'E', [named('R', 20, 'R'), named('D', 90, 'D')], null, { ext: wideL });
    await protShow(ctx, ['R', 'D']);
    const w = (S.marker = S.prot.marker(MARKER('Your guess for ray EX: tap or drag on the protractor')));
    const read = w.mobs[w.mobs.length - 1]; // the guess's own readout, x = ...
    await ctx.play(Write(xTag(ctx), { runTime: 0.6 }));
    const g = await ctx.ask(w, { default: 160 });
    tints(ctx, TT.x, TT.dex);
    ctx.say(g === 160 ? `160. ${nb('∡RED = 90 − 20 = 70')}, and ED bisects ∠REX, so ${nb('∡DEX = 70')} too: ${nb('x − 90 = 70')}, so ${nb('x = 70 + 90 = 160.')}`
      : g === 55 ? `That bisects ∠RED. Here ED must do the bisecting, so ED sits in the middle, 70° on each side: ${nb('x = 90 + 70 = 160')}.`
        : `ED, at 90, must be in the middle with 70° on each side: ${nb('90 − 20 = 70')}, so ${nb('x = 70 + 90 = 160')}.`, 'ED in the middle.');
    const shown = w.reveal(160, Object.assign({ markWrong: true }, g === 160 ? { label: '' } : {}));
    let hideRead = null;
    if (ctx.narrow) {
      // on a phone the rows (x = 160) carry the number: the guess's readout goes, and its check or cross moves in to
      // stand just past the tip, so the protractor keeps the size it had while the learner aimed
      hideRead = read.scene ? FadeOut(read, { runTime: 0.4 }) : null;
      const m = w.judge() ? w.mobs[w.mobs.length - 1] : null, ui = ctx.uiScale; // the mark is the last thing the reveal made
      if (m) m.addUpdater(() => { const a = S.prot.heading(w.draft) * Math.PI / 180; m.dx = Math.cos(a) * 26 * ui; m.dy = -Math.sin(a) * 26 * ui; });
    }
    await ctx.play(AnimGroup([protCam(ctx, box.inset, { runTime: 1 }, wideL), shown, dropTag(), hideRead].filter(Boolean)));
    S.arcs = { RD: goldC(20, 90), DX: goldC(90, 160), RX: pinkC(20, 160) };
    await ctx.play(LaggedStart([S.arcs.RD.show({ runTime: 0.8 }), S.arcs.DX.show({ runTime: 0.8 }), S.arcs.RX.show({ runTime: 0.8 })], { lagRatio: 0.35 }));
    const r0 = dyn(rowAt(ctx, box, `${co('90')}-${co('20')}=${gd('70')}`, 0));
    await ctx.play(Write(r0, { runTime: 1 }));
    // the other half, x − 90, is 70 too; adding 90 to both sides carries the 90 across the equals sign
    const r1 = dyn(rowAt(ctx, box, `${co('x')}-${co('90')}=${gd('70')}`, 1));
    await ctx.play(Write(r1, { runTime: 0.9 }));
    const r1b = dyn(leftTwin(ctx, r1, `${co('x')}=${gd('70')}+${co('90')}`));
    await ctx.play(TransformMatchingTex(r1, r1b, { key: [['90', '90'], ['-', null], [null, '+']], runTime: 1.3 }));
    const r2 = dyn(rowAt(ctx, box, `${co('x')}=${co('160')}`, 2));
    await ctx.play(Write(r2, { runTime: 0.8 }));
    await ctx.play(Indicate(r2, { scale: 1.15, runTime: 0.8 }));
  });

  // ================================================================== resolve, sweep, six-pm: back to the time zones
  // a half-turn (a half disk, 10% fill) that sweeps round the pole; S.half.start is the heading where it starts
  const sweep = (to, rt) => { let from = 0; return new Anim({ runTime: rt }, { begin: () => { from = S.half.start; }, update: (a) => { S.half.start = from + (to - from) * a; } }); };
  beat('resolve', {
    learn: 'Back to the time zones and your answer. The definition needs all three rays in one half-turn: this shaded half disk.',
    teach: 'Back to the time zones: a half-turn.',
    ask: 'What must be true of three rays before one can be between the other two?',
    answer: 'All three must lie in one half-turn, so that one half protractor gives them coordinates.',
  }, async (ctx) => {
    tints(ctx, TT.date);
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }]));
    w.setDraft(S.hard); w.lock();
    const z = (S.z = zoneArt(ctx, 210, ['noon', 'p3', 'p10']));
    z.dlHour('8 a.m.');
    const rb = (S.rb = ctx.narrow ? rowsBox(ctx, 1) : null); // on a phone the coordinates go in a row above the figure
    zoneCamNow(ctx, merge(w.inset(), rb && rb.inset), { r: ctx.narrow ? 74 : 84 });
    z.dl.set('dl', 210);
    await ctx.play(AnimGroup([Create(z.disk, { runTime: 0.8 }), LaggedStart(z.land.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }), FadeIn(z.pole, { runTime: 0.5 }), z.rays.show({ lag: 0.03 })]));
    await ctx.play(AnimGroup([z.dl.show({ lag: 0 }), Write(z.dlLab, { runTime: 0.6 }), ...Object.values(z.labs).map((l) => Write(l, { runTime: 0.6 })), lit(z, ['h15', 'h22'], true), w.show()]));
    S.half = { start: 180 };
    const hd = Poly([PL, PL, PL], { closed: true, stroke: K.text, width: 1.5, z: 2, style: { fill: K.text, fillOpacity: 0.1 } });
    hd.addUpdater(() => { hd.pts = [PL, ...arcPts(RIM - 0.3, S.half.start, 180)]; });
    S.halfDisk = hd;
    await ctx.play(Create(hd, { runTime: 1 }));
  });

  beat('sweep', {
    learn: 'The half disk holds two of the three rays at a time, never all three; the long way around is more than a half-turn. So: No.',
    teach: 'Watch the half disk: two rays, never three.',
    ask: 'Is the date line’s ray between the 3 p.m. and 10 p.m. rays?',
    answer: 'Not at 8 a.m.: no half-turn contains all three rays, so none of them is between the other two.',
  }, async (ctx) => {
    tints(ctx, TT.date);
    ctx.say();
    await ctx.wait(0.5);
    await ctx.play(sweep(270, 1.6));
    await ctx.wait(0.8);
    await ctx.play(sweep(405, 1.6));
    await ctx.wait(0.5);
    await ctx.play(S.opts.reveal('no'));
  });

  beat('six-pm', {
    learn: 'Hours later the date line has turned to 6 p.m. Now one half-turn holds all three rays, so the date line can be between them.',
    teach: 'At 6 p.m. one half-turn holds all three.',
    ask: 'When can the date line’s ray be between the 3 p.m. and 10 p.m. rays?',
    answer: 'When one half-turn holds all three rays, for example at 6 p.m. (the date line then lies on the short way around from 3 p.m. to 10 p.m.).',
  }, async (ctx) => {
    tints(ctx, TT.date);
    ctx.say();
    const z = S.z;
    // the held Yes or No was about 8 a.m.; it leaves the screen now that the date line has moved
    const gone = S.opts ? S.opts.hide() : null;
    S.opts = null;
    await ctx.play(AnimGroup([z.dl.turn('dl', 0, { runTime: 2.4 }), sweep(660, 2.4), gone].filter(Boolean)));
    z.dl.set('dl', 0);
    z.dlHour('6 p.m.');
    await ctx.play(Indicate(z.dlLab, { scale: 1.15, runTime: 0.8 }));
  });

  beat('six-pm-coords', {
    learn: `The half-turn starts at the 3 p.m. ray: call it 0 and count 15° an hour (${nb('360 ÷ 24 = 15')}): 6 p.m. is 45, 10 p.m. is 105. ${nb('0 < 45 < 105')}.`,
    teach: 'Count 15° an hour from the 3 p.m. ray.',
    ask: 'Using the 3 p.m. ray as 0, what are the coordinates of the date line and the 10 p.m. ray?',
    answer: 'Each hour is 360 ÷ 24 = 15°. The date line at 6 p.m. is 3 hours on: 45. The 10 p.m. ray is 7 hours on: 105. And 0 < 45 < 105.',
  }, async (ctx) => {
    tints(ctx, TT.c3);
    ctx.say();
    const z = S.z;
    // one half-turn from the 3 p.m. ray holds all three; their coordinates in it
    const R3 = ZN.between({ dl: 0, p3: hh(15), p10: hh(22) });
    if (ctx.narrow) {
      const row = dyn(rowAt(ctx, S.rb, `\\text{3 p.m.}\\ ${co(`${R3.coords.p3}`)}\\ <\\ ${tc(K.date, '\\text{date line}')}\\ ${co(`${R3.coords.dl}`)}\\ <\\ \\text{10 p.m.}\\ ${co(`${R3.coords.p10}`)}`, 0, 18));
      S.coords = [row];
      await ctx.play(Write(row, { runTime: 1.6 }));
      await ctx.play(Indicate(row, { scale: 1.1, runTime: 0.9 }));
      return;
    }
    // each number stands in the gap just past its ray, clear of the rays and their names
    const tag = (deg, text) => new BoxLabel(text, { at: pointAt(deg, 4.2), size: 18, color: K.coord, z: 31 });
    const coords = [tag(hh(15) + 7.5, `${R3.coords.p3}`), tag(7.5, `${R3.coords.dl}`), tag(hh(22) + 7.5, `${R3.coords.p10}`)];
    S.coords = coords;
    await ctx.play(LaggedStart(coords.map((c) => Write(c, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(Indicate(coords[1], { scale: 1.5, runTime: 0.9 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    'Betweenness of rays: if OA, OB, OC lie in one half-turn with coordinates a, b, c, then OA‑OB‑OC iff a\u00a0<\u00a0b\u00a0<\u00a0c or a\u00a0>\u00a0b\u00a0>\u00a0c.',
    'Betweenness of Rays Theorem: if OA‑OB‑OC, then ∡AOB\u00a0+\u00a0∡BOC\u00a0=\u00a0∡AOC.',
    'To bisect an angle, a ray must lie between its sides and split it into two equal angles.',
    'Angle Bisector Theorem: if OB bisects ∠AOC, then ∡AOB\u00a0=\u00a0∡BOC\u00a0=\u00a0½\u00a0∡AOC.',
  ];
  beat('takeaway', {
    learn: 'Four things to keep. The Betweenness of Rays Theorem is the key one: the two smaller angles add up to the whole.',
    teach: 'What to keep from this lesson.',
    ask: 'State the definition of betweenness of rays and the two theorems of this lesson.',
    answer: 'OA-OB-OC iff a < b < c or a > b > c (rays in one half-turn). If OA-OB-OC, then ∡AOB + ∡BOC = ∡AOC. If OB bisects ∠AOC, then ∡AOB = ∡BOC = ½ ∡AOC (Angle Bisector Theorem).',
  }, async (ctx) => {
    tints(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    // on a laptop the list is a centered column, not the full width, so the lines stay short enough to read
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 700 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    // lines per item, by measuring the words in the page's font, so the rows stack without touching
    const hs = KEEP.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = 12 * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = KEEP.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    dyn(S.keep);
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser
  const RAMP = { foot: [-5.6, 0], run: 8.2, ang: 23 };
  const TEASER = {
    learn: 'Next: a 1902 magazine photo showed a car driven up a ramp onto a house to prove its power. The ramp met the ground at 23°.',
    teach: 'Next: Complementary and Supplementary Angles.',
    ask: 'The ramp makes 23° with the ground. What angle does it make with the ground on its other side?',
    answer: '157°, since the two angles fill a straight line. The next lesson names such pairs.',
  };
  beat('teaser', TEASER, async (ctx) => {
    tints(ctx, TT.ramp);
    await wipe(ctx);
    // the next lesson's full title takes three lines in a phone's direction corner, which holds two: a short form there
    ctx.say(TEASER.learn, ctx.narrow ? 'Next: Complements and Supplements.' : TEASER.teach);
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
