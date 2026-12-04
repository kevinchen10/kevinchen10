// "Betweenness of Points": the opening quote, then 12 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (upside-down) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Colors: coordinates teal, the trip by way of the middle point gold, the direct distance pink, the three cities in play white;
// the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate } = E;
  const MP = root.MAP;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', path: '#f0ac5f', direct: '#ee8fc6', guess: '#ffff00', truth: '#58c4dd' };
  const fmt = NL.fmt;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; S.dyn = []; };
  const dyn = (...ms) => { S.dyn.push(...ms.flat(Infinity).filter(Boolean)); return ms[0]; };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const co = (s) => tc(K.coord, s);    // a coordinate
  const go = (s) => tc(K.path, s);     // the trip by way of the middle point
  const pk = (s) => tc(K.direct, s);   // the direct distance
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    S.dyn = []; S.opts = null;
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // fade out the temporary mobs, the answer boxes of the last guess and anything else passed in
  async function clearDyn(ctx, runTime = 0.6, extra = []) {
    const list = [...S.dyn.splice(0).filter(hasKid), ...extra.filter(hasKid)];
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    if (list.length || boxes) await ctx.play(AnimGroup([list.length ? FadeOut(list, { runTime }) : null, boxes].filter(Boolean)));
  }
  // a HUD row's tex, shrunk until it fits the width
  function fitTex(tex, ctx, size, maxW) {
    let px = size;
    while (px > 11 && W.measure(tex, { tex: true, size: px * ctx.uiScale }).w > maxW) px -= 1;
    return px;
  }
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // a centered HUD line of KaTeX at screen height y
  function line(ctx, tex, y, size = 20, o = {}) {
    const px = fitTex(tex, ctx, ctx.narrow ? Math.min(size, 17) : size, stageW(ctx));
    return M(tex, [centerX(ctx), y], Object.assign({ size: px }, o));
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus `topPx`/`botPx` screen pixels of labels,
  // so the labels always have room whatever the zoom. `ins` are extra insets (an options band, rows of text).
  function fitBox(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const tp = (o.topPx || 0) * ui, bp = (o.botPx || 0) * ui;
    const s = Math.max(4, 0.6 * bw / (o.x1 - o.x0), Math.min(bw / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0)));
    return [o.x0, o.y0 - bp / s, o.x1, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));

  // ---------------------------------------------------------------- the map
  const MAPBOX = { x0: -15, y0: -7.5, x1: 16, y1: 10.5 };
  const CORR = { x0: 4.4, x1: 15.2, y0: 0.85, y1: 2.29 };       // San Francisco, Las Vegas, Santa Fe
  const MID = { x0: -4.0, x1: 6.2, y0: -4.14, y1: 0.26 };       // St. Louis, Minneapolis, Denver
  const LAB = { sf: [0, -24], lv: [0, -24], sfe: [0, -24], stl: [0, -24], min: [0, 28], den: [0, 28] }; // label offsets in px (y down)
  const FIRST = ['sf', 'lv', 'sfe'], SECOND = ['stl', 'min', 'den'];
  const NORTH = [-13.3, 6.8], NORTH_TIP = [-13.3, 4.5];

  function buildMap(ctx) {
    const ui = ctx.uiScale, fs = ctx.narrow ? 13 : 15;
    S.outline = Poly(MP.outline, { closed: true, stroke: K.muted, width: 1.5, z: 1 });
    S.grey = MP.context.map((p) => new Dot(p, { r: 3, style: { fill: '#777777', stroke: 'none' }, z: 4 }));
    S.city = {};
    for (const id in MP.cities) {
      const c = MP.cities[id];
      S.city[id] = {
        p: c.p,
        dot: new Dot(c.p, { r: 5.5, style: { fill: K.text, stroke: 'none' }, z: 12 }),
        lab: Text(c.name, { at: c.p, dx: LAB[id][0] * ui, dy: LAB[id][1] * ui, size: fs, z: 13 }),
      };
    }
    S.compass = [
      Line(NORTH, NORTH_TIP, { stroke: K.muted, width: 2, z: 5 }),
      W.chevron(NORTH_TIP, [0, -1], { stroke: K.muted, width: 2, z: 5 }),
      Text('N', { at: NORTH_TIP, dy: 15 * ui, size: fs + 1, color: K.muted, z: 5 }),
    ];
    S.mapAll = () => [S.outline, ...S.grey, ...Object.values(S.city).flatMap((c) => [c.dot, c.lab]), ...S.compass];
  }
  // brighten and grow the cities in `ids`, dim everything else (no ids: everything back to normal)
  function focus(ids, runTime = 0.8) {
    const all = !ids;
    const list = [];
    for (const id in S.city) {
      const on = all || ids.includes(id);
      list.push(Transform(S.city[id].dot, { opacity: on ? 1 : 0.2, r: all ? 5.5 : on ? 7.5 : 5.5, fill: K.text }, { runTime }));
      list.push(Transform(S.city[id].lab, { opacity: on ? 1 : 0 }, { runTime }));
    }
    list.push(Transform(S.grey, { opacity: all ? 1 : 0.15 }, { runTime }));
    list.push(Transform(S.outline, { opacity: all ? 1 : 0.25 }, { runTime }));
    list.push(Transform(S.compass, { opacity: all ? 1 : 0.2 }, { runTime }));
    return AnimGroup(list);
  }
  // a ring around a city: grey while waiting to be tapped, yellow when picked; `hit` is the big invisible target
  function pickable(scene, ids) {
    const rings = [], hits = [];
    const items = ids.map((id) => {
      const p = S.city[id].p;
      const ring = new Dot(p, { r: 13, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 14 });
      const hit = new Dot(p, { r: 24, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, z: 15 });
      rings.push(ring); hits.push(hit);
      return { id, mob: ring, hit, label: MP.cities[id].name };
    });
    const w = W.choice(scene, items, { pickWidth: 2.5 });
    w.mobs = [...rings, ...hits];
    w.rings = rings;
    w.on((id) => { for (const c of ids) S.city[c].dot.set({ fill: c === id ? K.guess : K.text }); });
    return w;
  }

  // the straight path through some points, as a thick poly
  const trip = (pts, color, o = {}) => Poly(pts, Object.assign({ stroke: color, width: 3.5, z: 8, join: 'round' }, o));
  const miles = (n) => `${n}`;
  // a label beside the straight leg p-q, on the side away from the point `away`, `d` px off the leg
  function legTag(ctx, p, q, away, tex, color, d = 24) {
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    let nx = -(q[1] - p[1]), ny = q[0] - p[0];
    const L = Math.hypot(nx, ny); nx /= L; ny /= L;
    const sgn = (away[0] - mx) * nx + (away[1] - my) * ny > 0 ? -1 : 1;
    return new Label(tex, { at: [mx, my], dx: sgn * nx * d * ctx.uiScale, dy: -sgn * ny * d * ctx.uiScale, size: ctx.narrow ? 15 : 17, color, z: 20 });
  }
  const tagAt = (ctx, at, tex, color, dy, o = {}) => new Label(tex, Object.assign({ at, dy: dy * ctx.uiScale, size: ctx.narrow ? 15 : 17, color, z: 20 }, o));

  // ---------------------------------------------------------------- 2 upside-down
  beat('upside-down', {
    learn: 'A map of the United States, upside down. Why must north be on top? Had the south drawn the first maps, this might look normal.',
    teach: 'An upside-down map.',
    ask: 'Find San Francisco, Las Vegas and Santa Fe. What do you notice about them?',
    answer: 'They look almost lined up, with Las Vegas in the middle.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, Object.assign({}, MAPBOX, { topPx: 20, botPx: 20 }));
    buildMap(ctx);
    await ctx.play(Create(S.outline, { runTime: 2 }));
    await ctx.play(LaggedStart(S.grey.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.06 }));
    const ids = Object.keys(S.city);
    await ctx.play(LaggedStart(ids.map((id) => AnimGroup([FadeIn(S.city[id].dot, { runTime: 0.5 }), Write(S.city[id].lab, { runTime: 0.8 })])), { lagRatio: 0.18 }));
    await ctx.play(AnimGroup([Create(S.compass[0], { runTime: 0.9 }), FadeIn(S.compass[1], { runTime: 0.9 }), Write(S.compass[2], { runTime: 0.9 })]));
  });

  // ---------------------------------------------------------------- 3 between-guess
  beat('between-guess', {
    learn: 'San Francisco, Las Vegas, Santa Fe. One of them sits in between the others. Tap it.',
    teach: 'Tap the city between the other two.',
    ask: 'Of these three cities, which lies in between?',
    answer: 'Las Vegas.',
  }, async (ctx) => {
    ctx.say();
    const w = pickable(ctx.scene, FIRST);
    dyn(w.mobs);
    await ctx.play(AnimGroup([focus(FIRST), cam(ctx, Object.assign({}, CORR, { topPx: 60, botPx: 60 }), { runTime: 1.4 })]));
    await ctx.play(LaggedStart(w.rings.map((r) => FadeIn(r, { runTime: 0.5 })), { lagRatio: 0.2 }));
    const g = await ctx.ask(w, { default: 'lv' });
    ctx.say(g === 'lv'
      ? 'Las Vegas. The three cities lie almost on one line, and Las Vegas sits along it, between the others.'
      : 'Las Vegas. The three lie almost on one line, and Las Vegas is the one in the middle of it.', 'A line through the three cities.');
    const lv = S.city.lv.p, sf = S.city.sf.p, sfe = S.city.sfe.p;
    S.guide3 = dyn(Line(sf, sfe, { stroke: K.text, width: 1.5, z: 6 }));
    const truth = dyn(new Dot(lv, { r: 19, style: { fill: 'none', stroke: K.truth, width: 2.5 }, z: 13 }));
    await ctx.play(Create(S.guide3, { runTime: 1.4 }));
    await ctx.play(Create(truth, { runTime: 0.8 }));
    if (g === 'lv') {
      const m = dyn(W.mark(lv, true, { dx: 26, dy: -26, mobOpts: { z: 53 } }));
      await ctx.play(FadeIn(m, { runTime: 0.5 }));
    }
  });

  // ---------------------------------------------------------------- 4 no-between
  // the line through two points, clipped to the picture, and the gap that the third city leaves
  function missLine(a, b, c, box) {
    const [p, q] = G.clipLine(a, b, box);
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    const t = ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / L2;
    const foot = [a[0] + t * dx, a[1] + t * dy];
    return { line: Line(p, q, { stroke: K.text, width: 1.5, z: 6 }), gap: Line(c, foot, { stroke: K.muted, width: 2, dash: '5 4', z: 7 }) };
  }
  beat('no-between', {
    learn: 'Now St. Louis, Minneapolis and Denver. Does one of them sit in between the others? Tap your answer.',
    teach: 'Tap the city between, or the last box.',
    ask: 'Why doesn’t "between" make sense for these three?',
    answer: 'They are not collinear: no line contains all three.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'stl', text: 'St. Louis' }, { id: 'min', text: 'Minneapolis' }, { id: 'den', text: 'Denver' }, { id: 'none', text: 'None of them' }]));
    for (const id of FIRST) S.city[id].dot.set({ fill: K.text });
    const gone = S.dyn.splice(0).filter(hasKid);
    await ctx.play(AnimGroup([gone.length ? FadeOut(gone, { runTime: 0.6 }) : null, focus(SECOND), cam(ctx, Object.assign({}, MID, { topPx: 40, botPx: 50, ins: w.inset() }), { runTime: 1.4 })].filter(Boolean)));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'none' });
    ctx.say(g === 'none'
      ? 'Right. These three don’t lie on one line. Each city sits off the line through the other two, so none is between.'
      : 'None of them. These three don’t lie on one line: each sits well off the line through the other two.', 'Three cities, three lines.');
    await ctx.play(w.reveal('none'));
    const [a, b, c] = SECOND.map((id) => S.city[id].p);
    const tri = dyn(Poly([a, b, c], { closed: true, stroke: K.text, width: 1.5, z: 6 }));
    await ctx.play(Create(tri, { runTime: 1 }));
    const box = (() => { const r = fitBox(ctx, Object.assign({}, MID, { topPx: 40, botPx: 50, ins: w.inset() })); return r; })();
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]]) {
      const m = missLine(p, q, r, box);
      await ctx.play(Create(m.line, { runTime: 0.9 }));
      await ctx.play(Create(m.gap, { runTime: 0.6 }));
      await ctx.wait(0.35);
      await ctx.play(AnimGroup([FadeOut(m.line, { runTime: 0.5 }), FadeOut(m.gap, { runTime: 0.5 })]));
    }
  });

  // ---------------------------------------------------------------- 5 detour
  const topRowY = (ctx, k) => ctx.insets.top + (16 + 30 * k) * ctx.uiScale;
  const TOPROWS = (ctx) => Math.ceil(64 * ctx.uiScale);
  beat('detour', {
    learn: 'Flying straight from San Francisco to Santa Fe is 923 miles. By way of Las Vegas, how much farther is it? Tap.',
    teach: 'Tap how much farther via Las Vegas.',
    ask: 'Why does a stop in Las Vegas add so little?',
    answer: 'It lies nearly on the line from San Francisco to Santa Fe, so the two legs nearly add up to the direct distance.',
  }, async (ctx) => {
    ctx.say();
    await clearDyn(ctx, 0.6);
    const w = (S.opts = options(ctx, [{ id: 'd10', text: 'about 10 miles' }, { id: 'd100', text: 'about 100 miles' }, { id: 'd500', text: 'about 500 miles' }]));
    const ins = merge(w.inset(), { top: TOPROWS(ctx) });
    const spec = (box) => Object.assign({}, box, { topPx: 52, botPx: 62, ins });
    const [sf, lv, sfe] = FIRST.map((id) => S.city[id].p);
    const direct = dyn(trip([sf, sfe], K.direct, { width: 3.5 }));
    const via = dyn(trip([sf, lv, sfe], K.path, { width: 3.5, z: 9 }));
    const lDirect = dyn(legTag(ctx, sf, sfe, lv, pk(`${MP.MILES.sfSfe}\\text{ mi}`), K.direct, 24));
    for (const id of SECOND) S.city[id].dot.set({ fill: K.text });
    await ctx.play(AnimGroup([focus(FIRST), cam(ctx, spec(CORR), { runTime: 1.4 })]));
    await ctx.play(Create(direct, { runTime: 1.2 }));
    await ctx.play(Write(lDirect, { runTime: 0.8 }));
    await ctx.play(Create(via, { runTime: 1.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd10' });
    ctx.say(g === 'd10'
      ? 'About 10: 417 + 516 = 933, just over 923. But St. Louis to Denver by way of Minneapolis adds 369 miles.'
      : 'Only about 10: 417 + 516 = 933 against 923. A city near the line costs little; Minneapolis, off it, costs 369.', 'Two trips, measured.');
    await ctx.play(w.reveal('d10'));
    // the legs of the first trip get their lengths, then the sum against the direct distance
    const mid1 = [(sf[0] + sfe[0]) / 2, (sf[1] + sfe[1]) / 2];
    const legs = [[sf, lv, MP.MILES.sfLv], [lv, sfe, MP.MILES.lvSfe]].map(([p, q, n]) => dyn(legTag(ctx, p, q, mid1, go(String(n)), K.path, 20)));
    await ctx.play(LaggedStart(legs.map((l) => Write(l, { runTime: 0.7 })), { lagRatio: 0.4 }));
    const row0 = dyn(line(ctx, `${go('417+516=933')}\\;\\;\\text{vs}\\;\\;${pk('923')}\\;\\;\\left(+10\\right)`, topRowY(ctx, 0), 20));
    await ctx.play(Write(row0, { runTime: 1.4 }));
    await ctx.wait(0.6);
    // the second trip: Minneapolis is far off the line, so the detour is long
    const [stl, mn, den] = SECOND.map((id) => S.city[id].p);
    const first = [direct, via, lDirect, ...legs];
    S.dyn = S.dyn.filter((m) => !first.includes(m));
    const direct2 = dyn(trip([stl, den], K.direct));
    const via2 = dyn(trip([stl, mn, den], K.path, { z: 9 }));
    const l2 = [[stl, mn, den, MP.MILES.stlMin], [mn, den, stl, MP.MILES.minDen]].map(([p, q, far, n]) => dyn(legTag(ctx, p, q, far, go(String(n)), K.path, 20)));
    const lDirect2 = dyn(legTag(ctx, stl, den, mn, pk(`${MP.MILES.stlDen}\\text{ mi}`), K.direct, 22));
    await ctx.play(AnimGroup([FadeOut(first.filter(hasKid), { runTime: 0.6 }), focus(SECOND, 0.6), cam(ctx, spec(MID), { runTime: 1.4 })]));
    await ctx.play(Create(direct2, { runTime: 1 }));
    await ctx.play(Create(via2, { runTime: 1.4 }));
    await ctx.play(LaggedStart([...l2, lDirect2].map((l) => Write(l, { runTime: 0.7 })), { lagRatio: 0.3 }));
    const row1 = dyn(line(ctx, `${go('466+698=1{,}164')}\\;\\;\\text{vs}\\;\\;${pk('795')}\\;\\;\\left(+369\\right)`, topRowY(ctx, 1), 20));
    await ctx.play(Write(row1, { runTime: 1.4 }));
  });

  // ---------------------------------------------------------------- the ruler beats (6 to 8)
  const ABC = [['A', 4], ['B', 5], ['C', 7]];
  const ROW = (ctx) => (ctx.narrow ? 26 : 30) * ctx.uiScale;
  const OPTH = (ctx) => (ctx.narrow ? 96 : 52) * ctx.uiScale;
  const GAP = (ctx) => 20 * ctx.uiScale;     // room above the answer boxes for the check or cross   // room kept for a row or a column of two answer boxes
  const defY = (ctx) => ctx.insets.top + 18 * ctx.uiScale;
  // the two rows of numbers under the ruler: k = 0 above, 1 below
  const rowY = (ctx, k) => ctx.size.h - ctx.insets.bottom - OPTH(ctx) - GAP(ctx) - (2 - k) * ROW(ctx) + ROW(ctx) / 2;
  const rulerSpec = (ctx) => ({ x0: 0.55, x1: 10.45, y0: -0.9, y1: 0, topPx: 108, botPx: 14,
    ins: { top: Math.ceil(34 * ctx.uiScale), bottom: Math.ceil(OPTH(ctx) + GAP(ctx) + 2 * ROW(ctx) + 4 * ctx.uiScale) } });
  const numLabels = (nl, cs) => cs.map((c) => nl.mobs.find((m) => m instanceof Label && m.content === fmt(c))).filter(Boolean);
  // the ruler's own numbers that sit under the points glow teal, the rest stay grey
  const tintNums = (nl, glow, runTime = 0.6) => AnimGroup(Array.from({ length: 11 }, (_, c) => Transform(numLabels(nl, [c]), { color: glow.includes(c) ? K.coord : K.muted }, { runTime })));
  const DEF = `A\\text{-}B\\text{-}C\\;\\text{ iff }\\;${co('a')}<${co('b')}<${co('c')}\\;\\text{ or }\\;${co('a')}>${co('b')}>${co('c')}`;
  const rulerAt = (ctx, id) => NL.line(ctx.scene, { look: 'ruler', at: 0, unit: 1, span: [1, 10], ticks: { every: 1, label: ctx.narrow ? [1, 4, 5, 6, 7, 10] : 1 }, band: 0.9, id });
  function rebuildRuler(ctx, flipped = false) {
    S.nl = rulerAt(ctx, 'abc');
    S.pts = ABC.map(([n, x]) => S.nl.point(n, { x }, { coord: true }));
  }

  beat('ruler-abc', {
    learn: 'On a line, a ruler turns "between" into numbers. B is between A and C, written A-B-C, when b is between a and c: 4 < 5 < 7.',
    teach: 'A ruler under A, B and C.',
    ask: 'Why does the definition say "a < b < c or a > b > c"?',
    answer: 'Because the ruler may run either way; in both cases b lies between a and c.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, rulerSpec(ctx));
    rebuildRuler(ctx);
    await ctx.play(S.nl.show());
    await ctx.play(LaggedStart(S.pts.map((p) => p.show()), { lagRatio: 0.3 }));
    await ctx.play(tintNums(S.nl, [4, 5, 7]));
    S.ineq = dyn(line(ctx, `${co(4)}<${co(5)}<${co(7)}`, rowY(ctx, 0), 24));
    await ctx.play(Write(S.ineq, { runTime: 1.2 }));
    await ctx.wait(0.4);
    const abc = dyn(line(ctx, 'A\\text{-}B\\text{-}C', defY(ctx), 26));
    await ctx.play(Write(abc, { runTime: 0.9 }));
    await ctx.wait(0.5);
    S.def = dyn(line(ctx, DEF, defY(ctx), 22));
    S.dyn = S.dyn.filter((m) => m !== abc);
    await ctx.play(AnimGroup([FadeOut(abc, { runTime: 0.4 }), Write(S.def, { runTime: 1.8 })]));
  });

  // ---------------------------------------------------------------- 7 other-way
  beat('other-way', {
    learn: 'Flip the ruler over. Now A is at 7, B at 6 and C at 4. Is B still between A and C? Tap your answer.',
    teach: 'Tap: is B still between?',
    ask: 'With the ruler flipped, why is B still between A and C?',
    answer: 'Its coordinate is still between the other two: 7 > 6 > 4.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes.' }, { id: 'no', text: 'No.' }]));
    await ctx.play(AnimGroup([S.nl.flip(5.5, { runTime: 2 }), tintNums(S.nl, [7, 6, 4], 1.2)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(g === 'yes'
      ? 'Yes. The points didn’t move, only the ruler. Now 7 > 6 > 4: the second half of the definition.'
      : 'It is. The points didn’t move, only the ruler. 7 > 6 > 4 fits the second half of the definition.', 'The flipped ruler.');
    await ctx.play(w.reveal('yes'));
    S.ineq2 = dyn(line(ctx, `${co(7)}>${co(6)}>${co(4)}`, rowY(ctx, 1), 24));
    await ctx.play(Write(S.ineq2, { runTime: 1.2 }));
    await ctx.play(Indicate(S.def, { scale: 1.08, runTime: 0.9 }));
  });

  // ---------------------------------------------------------------- 8 sum
  // two gold parts end to end, lifted above one pink whole: the parts' labels sit above the parts, the whole's above it
  const LIFT = { part: 54, whole: 84 };
  function stack(ctx, nl, [p, q, r], names) {
    const sx = (a, b) => (a.x() + b.x()) / 2;
    const bars = {
      a: nl.bar(p, q, { color: K.path, width: 7, lift: 0 }),
      b: nl.bar(q, r, { color: K.path, width: 7, lift: 0 }),
      c: nl.bar(p, r, { color: K.direct, width: 7, lift: LIFT.whole }),
    };
    const tags = [
      new Label(names[0], { at: [sx(p, q), 0], dy: -(LIFT.part + 17) * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.path, z: 25 }),
      new Label(names[1], { at: [sx(q, r), 0], dy: -(LIFT.part + 17) * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.path, z: 25 }),
      new Label(names[2], { at: [sx(p, r), 0], dy: -(LIFT.whole + 17) * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.direct, z: 25 }),
    ];
    return { bars, tags };
  }
  beat('sum', {
    learn: 'When B is between, the two short distances add up to the long one: 1 + 2 = 3. This is the Betweenness of Points Theorem.',
    teach: 'AB, BC and AC.',
    ask: 'Use the coordinates to check AB + BC = AC.',
    answer: 'AB = 5 − 4 = 1, BC = 7 − 5 = 2, AC = 7 − 4 = 3, and 1 + 2 = 3.',
  }, async (ctx) => {
    ctx.say();
    const gone = [S.opts ? S.opts.hide() : null, FadeOut([S.ineq, S.ineq2, S.def].filter(hasKid), { runTime: 0.6 })];
    S.opts = null;
    await ctx.play(AnimGroup([...gone, S.nl.flip(5.5, { runTime: 2 }), tintNums(S.nl, [4, 5, 7], 1.2)].filter(Boolean)));
    S.dyn = [];
    const { bars, tags } = stack(ctx, S.nl, S.pts, ['1', '2', '3']);
    dyn(Object.values(bars), tags);
    await ctx.play(LaggedStart([Create(bars.a, { runTime: 0.7 }), Create(bars.b, { runTime: 0.7 })], { lagRatio: 0.5 }));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([bars.a.moveTo({ lift: LIFT.part }, { runTime: 1.2 }), bars.b.moveTo({ lift: LIFT.part }, { runTime: 1.2 })]));
    await ctx.play(LaggedStart([Write(tags[0], { runTime: 0.5 }), Write(tags[1], { runTime: 0.5 })], { lagRatio: 0.4 }));
    await ctx.play(Create(bars.c, { runTime: 1 }));
    await ctx.play(Write(tags[2], { runTime: 0.6 }));
    await ctx.wait(0.3);
    const r0 = dyn(line(ctx, `${go('AB+BC')}=${pk('AC')}\\qquad${go('1+2')}=${pk('3')}`, rowY(ctx, 0), 24));
    await ctx.play(Write(r0, { runTime: 1.3 }));
    const r1 = dyn(line(ctx, `\\text{If }A\\text{-}B\\text{-}C\\text{, then }${go('AB+BC')}=${pk('AC')}`, rowY(ctx, 1), 22));
    await ctx.play(Write(r1, { runTime: 1.5 }));
    const name = dyn(T('Betweenness of Points Theorem', [centerX(ctx), defY(ctx)], { size: ctx.narrow ? 18 : 24 }));
    await ctx.play(Write(name, { runTime: 1.6 }));
  });

  // ---------------------------------------------------------------- 9 proof, and 10 the other way round
  const PROOF = (flip) => {
    const v = (s) => co(s);
    const both = `${v('a')}<${v('b')}<${v('c')}\\text{ or }${v('a')}>${v('b')}>${v('c')}`;
    const [ab, bc, ac] = flip ? ['a-b', 'b-c', 'a-c'] : ['b-a', 'c-b', 'c-a'];
    const two = (x, y) => `\\lvert ${v(x)}-${v(y)}\\rvert`;
    return [
      { id: 's1', s: both, r: 'Definition of betweenness' },
      { id: 's2', s: `\\begin{gathered}${go('AB')}=${two('a', 'b')}=${v(ab[0])}-${v(ab[2])}\\\\${go('BC')}=${two('b', 'c')}=${v(bc[0])}-${v(bc[2])}\\end{gathered}`, r: 'Ruler Postulate' },
      { id: 's3', s: `${go('AB+BC')}=(${v(ab[0])}-${v(ab[2])})+(${v(bc[0])}-${v(bc[2])})=${v(ac[0])}-${v(ac[2])}`, r: 'Addition property of equality' },
      { id: 's4', s: `${pk('AC')}=${two('a', 'c')}=${v(ac[0])}-${v(ac[2])}`, r: 'Ruler Postulate' },
      { id: 's5', s: `${go('AB+BC')}=${pk('AC')}`, r: 'Substitution (steps 3 and 4)' },
    ];
  };
  // the figure beside the proof: A, B, C on a line, their coordinates as letters, the two parts end to end over the whole
  const plift = (ctx) => (ctx.narrow ? { part: 32, whole: 62 } : LIFT); // lower bars on a phone: the table and the key buttons leave little height
  function proofFigure(ctx, flip) {
    const PL = plift(ctx);
    const nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [3.8, 7.2], ticks: { every: 100, label: 0 }, id: flip ? 'pf2' : 'pf1' });
    const pts = ABC.map(([n, x]) => nl.point(n, { x }, { name: n }));
    const letters = ['a', 'b', 'c'];
    const under = pts.map((p, k) => new Label(co(letters[k]), { at: () => [p.x(), 0], dy: 28 * ctx.uiScale, size: ctx.narrow ? 16 : 19, z: 25 }));
    const names = flip ? [`${go('a-b')}`, `${go('b-c')}`, `${pk('a-c')}`] : [`${go('b-a')}`, `${go('c-b')}`, `${pk('c-a')}`];
    const bars = {
      a: nl.bar(pts[0], pts[1], { color: K.path, width: 7, lift: PL.part }),
      b: nl.bar(pts[1], pts[2], { color: K.path, width: 7, lift: PL.part }),
      c: nl.bar(pts[0], pts[2], { color: K.direct, width: 7, lift: PL.whole }),
    };
    const tag = (x0, x1, lift, tex, color) => new Label(tex, { at: () => [(x0.x() + x1.x()) / 2, 0], dy: -(lift + 17) * ctx.uiScale, size: ctx.narrow ? 16 : 18, color, z: 25 });
    const tags = [tag(pts[0], pts[1], PL.part, names[0], K.path), tag(pts[1], pts[2], PL.part, names[1], K.path), tag(pts[0], pts[2], PL.whole, names[2], K.direct)];
    // which way the numbers grow
    const arrowY = 54, dir = flip ? -1 : 1;
    const x0 = flip ? 7.5 : 3.5, x1 = flip ? 3.5 : 7.5;
    const ar = Line([x0, 0], [x1, 0], { stroke: K.muted, width: 1.5, z: 4 });
    ar.addUpdater((m, sc) => { const y = -arrowY * ctx.uiScale / sc.cam.s; m.pts = [[x0, y], [x1, y]]; });
    const head = W.chevron(() => [x1, -arrowY * ctx.uiScale / ctx.scene.cam.s], [dir, 0], { stroke: K.muted, width: 1.5, z: 4 });
    const word = Text('numbers grow', { at: [5.5, 0], dy: (arrowY + 20) * ctx.uiScale, size: ctx.narrow ? 13 : 14, color: K.muted, z: 4 });
    return { nl, pts, under, bars, tags, ar, head, word };
  }
  const figSpec = (ctx, ins) => ({ x0: 3.2, x1: 7.8, y0: -0.2, y1: 0.2, topPx: plift(ctx).whole + 26, botPx: ctx.narrow ? 36 : 78, ins });

  beat('proof', {
    learn: 'Here’s the proof when the coordinates increase. The last step joins steps 3 and 4. Which property does it use? Tap.',
    teach: 'Tap the reason for the last step.',
    ask: 'Which property justifies the last step, and from which steps?',
    answer: 'Substitution, from steps 3 and 4: AC = c − a, so AC may replace c − a.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'subst', text: 'Substitution' }, { id: 'refl', text: 'Reflexive' }, { id: 'mult', text: 'Multiplication' }]));
    const p = (S.proof = W.proof(ctx.scene, PROOF(false), { size: ctx.narrow ? 14 : 17 }));
    p.blank('s5', 'r');
    // on a phone the figure may come 8 px closer to the keys than their usual margin (its own padding still clears them)
    const kb = w.inset();
    if (ctx.narrow) kb.bottom -= Math.round(8 * ctx.uiScale);
    const ins = merge(p.inset(), kb);
    camNow(ctx, figSpec(ctx, ins));
    const f = (S.fig = proofFigure(ctx, false));
    await ctx.play(p.show());
    await ctx.play(AnimGroup([f.nl.show(), ...f.pts.map((q) => q.show())]));
    await ctx.play(LaggedStart([...f.under.map((m) => Write(m, { runTime: 0.5 })), Create(f.bars.a, { runTime: 0.7 }), Create(f.bars.b, { runTime: 0.7 }), Create(f.bars.c, { runTime: 0.8 }), ...f.tags.map((m) => Write(m, { runTime: 0.6 })), ...(ctx.narrow ? [] : [Create(f.ar, { runTime: 0.7 }), FadeIn(f.head, { runTime: 0.4 }), Write(f.word, { runTime: 0.6 })])], { lagRatio: 0.15 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'subst' });
    ctx.say(g === 'subst'
      ? 'Substitution: AC and AB + BC both equal c − a, so AC can take the place of c − a in step 3.'
      : 'Substitution: AB + BC = c − a and AC = c − a, so AC can take the place of c − a in step 3.', 'The finished proof.');
    await ctx.play(w.reveal('subst'));
    await ctx.play(p.fill('s5', 'r', 'Substitution (steps 3 and 4)'));
    await ctx.play(AnimGroup([p.flash('s3'), p.flash('s4')]));
  });

  beat('confess', {
    learn: 'I have to confess: that proof only covered a ruler running one way. Flipped, |a − b| is a − b and |b − c| is b − c, and they still add to a − c.',
    teach: 'The proof, ruler flipped.',
    ask: 'Complete the proof for a > b > c.',
    answer: 'AB = |a − b| = a − b and BC = |b − c| = b − c (Ruler Postulate), so AB + BC = a − c (addition); AC = |a − c| = a − c (Ruler Postulate); so AB + BC = AC (substitution).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const p = (S.proof = W.proof(ctx.scene, PROOF(true), { size: ctx.narrow ? 14 : 17 }));
    camNow(ctx, figSpec(ctx, p.inset()));
    const f = (S.fig = proofFigure(ctx, true));
    // the figure shows the ruler flipped: the numbers grow toward A
    await ctx.play(AnimGroup([f.nl.show(), ...f.pts.map((q) => q.show())]));
    await ctx.play(LaggedStart([...f.under.map((m) => Write(m, { runTime: 0.5 })), Create(f.ar, { runTime: 0.7 }), FadeIn(f.head, { runTime: 0.4 }), Write(f.word, { runTime: 0.6 })], { lagRatio: 0.15 }));
    await ctx.play(p.show());
    await ctx.play(LaggedStart([Create(f.bars.a, { runTime: 0.7 }), Create(f.bars.b, { runTime: 0.7 }), Create(f.bars.c, { runTime: 0.8 }), ...f.tags.map((m) => Write(m, { runTime: 0.6 }))], { lagRatio: 0.15 }));
    await ctx.play(AnimGroup([p.flash('s2'), p.flash('s3')]));
  });

  // ---------------------------------------------------------------- 11 your-turn
  const YPA = [['Y', 1], ['P', 7], ['A', 3]];
  beat('your-turn', {
    learn: 'Your turn. Y, P and A lie on one line, at 1, 7 and 3 on a ruler. Tap the one in between.',
    teach: 'Your turn: tap the point between.',
    ask: 'Which of Y, P, A lies in between, and what equation does the theorem give?',
    answer: 'A, since 1 < 3 < 7. YA + AP = YP: 2 + 4 = 6.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'Y', text: 'Y' }, { id: 'P', text: 'P' }, { id: 'A', text: 'A' }], { markWrong: true }));
    const ui = ctx.uiScale, spread = (ctx.narrow ? 76 : 130) * ui;
    const entries = YPA.map(([n, c], k) => dyn(M(`\\mathit{${n}}\\!:\\;${co(c)}`, [centerX(ctx) + (k - 1) * spread, defY(ctx) + 6 * ui], { size: ctx.narrow ? 22 : 28 })));
    await ctx.play(LaggedStart(entries.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'A' });
    ctx.say(g === 'A'
      ? 'A: 1 < 3 < 7. The theorem checks out too: YA + AP = 2 + 4 = 6 = YP.'
      : g === 'P'
        ? 'P is listed in the middle, but its coordinate isn’t. A’s is: 1 < 3 < 7, and YA + AP = 2 + 4 = 6 = YP.'
        : 'Y is at 1, the smallest. A is in the middle: 1 < 3 < 7, and YA + AP = 2 + 4 = 6 = YP.', 'Y, P and A on a number line.');
    await ctx.play(w.reveal('A'));
    const spec = { x0: -0.7, x1: 8.7, y0: -0.2, y1: 0.2, topPx: LIFT.whole + 26, botPx: 34, ins: { top: Math.ceil(46 * ui), bottom: Math.ceil(w.inset().bottom + GAP(ctx) + 2 * ROW(ctx) + 4 * ui) } };
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 8], ticks: { every: 1, label: 1 }, id: 'ypa' });
    S.pts = YPA.map(([n, c]) => S.nl.point(n, { c }, { name: n, coord: false }));
    await ctx.play(AnimGroup([cam(ctx, spec, { runTime: 1.2 }), S.nl.show()]));
    await ctx.play(LaggedStart(S.pts.map((q) => q.show()), { lagRatio: 0.3 }));
    await ctx.play(tintNums2(S.nl, [1, 3, 7]));
    const [y, p, a] = S.pts;
    const { bars, tags } = stack(ctx, S.nl, [y, a, p], ['2', '4', '6']);
    dyn(Object.values(bars), tags);
    const r0 = dyn(line(ctx, `${co(1)}<${co(3)}<${co(7)}`, rowY2(ctx, w, 0), 24));
    await ctx.play(Write(r0, { runTime: 1 }));
    await ctx.play(LaggedStart([Create(bars.a, { runTime: 0.7 }), Create(bars.b, { runTime: 0.7 })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([bars.a.moveTo({ lift: LIFT.part }, { runTime: 1.1 }), bars.b.moveTo({ lift: LIFT.part }, { runTime: 1.1 })]));
    await ctx.play(LaggedStart([Write(tags[0], { runTime: 0.5 }), Write(tags[1], { runTime: 0.5 })], { lagRatio: 0.4 }));
    await ctx.play(Create(bars.c, { runTime: 1 }));
    await ctx.play(Write(tags[2], { runTime: 0.6 }));
    const r1 = dyn(line(ctx, `${go('YA+AP')}=${pk('YP')}\\qquad${go('2+4')}=${pk('6')}`, rowY2(ctx, w, 1), 24));
    await ctx.play(Write(r1, { runTime: 1.3 }));
  });
  const tintNums2 = (nl, glow, runTime = 0.6) => AnimGroup(Array.from({ length: 9 }, (_, c) => Transform(numLabels(nl, [c]), { color: glow.includes(c) ? K.coord : K.muted }, { runTime })));
  // the two rows above the answer boxes of this beat
  const rowY2 = (ctx, w, k) => ctx.size.h - ctx.insets.bottom - w.inset().bottom - GAP(ctx) - (2 - k) * ROW(ctx) + ROW(ctx) / 2;

  // ---------------------------------------------------------------- 12 resolve
  beat('resolve', {
    learn: 'Back to the map. 417 + 516 = 933, not 923. Were Las Vegas exactly between, they’d match: it sits just off the line.',
    teach: 'Back to the map.',
    ask: 'Is Las Vegas exactly between San Francisco and Santa Fe?',
    answer: 'Not exactly: if it were, the theorem says 417 + 516 would equal 923. It is nearly between, which is why the detour is only 10 miles.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, Object.assign({}, MAPBOX, { topPx: 20, botPx: 20 }));
    buildMap(ctx);
    const [sf, lv, sfe] = FIRST.map((id) => S.city[id].p);
    S.outline.set({ opacity: 0.25 });
    S.grey.forEach((d) => d.set({ opacity: 0.25 }));
    SECOND.forEach((id) => S.city[id].dot.set({ opacity: 0.2 }));
    S.compass.forEach((m) => m.set({ opacity: 0.3 }));
    FIRST.forEach((id) => S.city[id].dot.set({ r: 7.5 }));
    S.city.lv.lab.set({ dy: -24 * ctx.uiScale });
    S.city.sf.lab.set({ dx: -36 * ctx.uiScale, dy: 24 * ctx.uiScale });
    const shown = [S.outline, ...S.grey, ...Object.values(S.city).map((c) => c.dot), ...FIRST.map((id) => S.city[id].lab), ...S.compass];
    await ctx.play(AnimGroup([Create(S.outline, { runTime: 1.2 }), LaggedStart(shown.slice(1).map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.03 })]));
    const direct = dyn(trip([sf, sfe], K.direct, { width: 3 }));
    const via = dyn(trip([sf, lv, sfe], K.path, { width: 3, z: 9 }));
    await ctx.play(LaggedStart([Create(direct, { runTime: 1.2 }), Create(via, { runTime: 1.4 })], { lagRatio: 0.4 }));
    const row = dyn(line(ctx, `${go('417+516=933')}\\;\\ne\\;${pk('923')}`, topRowY(ctx, 0), 24));
    await ctx.play(Write(row, { runTime: 1.2 }));
    // zoom toward Las Vegas: the gold path bends just above the straight pink one
    const zoom = Object.assign(ctx.narrow ? { x0: 8.6, x1: 12.4, y0: 1.2, y1: 2.3 } : { x0: 7.4, x1: 15.0, y0: 0.8, y1: 2.45 }, { topPx: 80, botPx: 60, ins: { top: TOPROWS(ctx) - 20 * ctx.uiScale } });
    const foot = (() => { const t = (lv[0] - sf[0]) / (sfe[0] - sf[0]); return [lv[0], sf[1] + t * (sfe[1] - sf[1])]; })();
    const gap = dyn(Line(lv, foot, { stroke: K.muted, width: 2, dash: '5 4', z: 7 }));
    const note = dyn(T('just off the line', foot, { space: 'world', dy: 26 * ctx.uiScale, size: ctx.narrow ? 13 : 15, color: K.muted }));
    await ctx.play(AnimGroup([cam(ctx, zoom, { runTime: 2.4 }), FadeOut(ctx.narrow ? [S.city.sfe.lab, S.city.sf.lab] : S.city.sfe.lab, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Create(gap, { runTime: 0.8 }), Write(note, { runTime: 0.8 })]));
  });

  // ---------------------------------------------------------------- 13 teaser
  beat('teaser', {
    learn: 'Next: a picture a computer drew with nothing but straight strokes, each with two ends. What exactly is one of those strokes?',
    teach: 'Next: Line Segments.',
    ask: 'How would you describe one stroke in geometry words?',
    answer: 'Two points and all the points between them: a line segment.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    ctx.frameNow([-0.8, -0.3, 11, 9.8], { pad: ctx.narrow ? 10 : 16 });
    const rows = NET.rows({ rows: ctx.narrow ? 30 : 38 });
    const strokes = rows.map((pts) => Poly(pts, { stroke: K.text, width: ctx.narrow ? 1 : 1.2, z: 3, join: 'miter', cap: 'butt' }));
    await ctx.play(LaggedStart(strokes.map((s) => Create(s, { runTime: 0.9 })), { lagRatio: 0.06 }));
  });

  root.LESSON = { title: 'Betweenness of Points', beats };
})(window);
