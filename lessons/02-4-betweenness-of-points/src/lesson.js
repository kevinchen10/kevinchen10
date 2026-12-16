// "Betweenness of Points": the opening quote, then 34 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. S holds what later beats reuse; the first real beat (upside-down) resets it, so
// replaying the beats up to any step always rebuilds the same picture.
// Written for a first-time reader: each object is on screen before a caption names it or asks about it, each caption carries
// one idea, every new word or sign (<, >, the small letters, A-B-C) is defined where it first appears (collinear and theorem
// are recalled from earlier lessons, not defined again),
// the proof is walked one step per beat, and a takeaway beat lists what to keep before the teaser.
// Colors: coordinates teal, the path by way of the middle point (and the parts AB, BC) gold, the direct distance (the whole AC)
// pink, the points and cities white; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// The captions use the same colors (tints(), called by every beat): a quantity drawn in color is that color in the words while
// its picture is up, never more than three tinted names in one caption.
// Before the proof, the learner drags B between A and C and watches AB + BC stay equal to AC; then the lesson asks why trying
// places is not enough and how a distance could be written with letters, so each step of the proof has a reason already held.
// Each rewritten equation moves its symbols (TransformMatchingTex): the numbers fly down from the bars into the sum, |a - b|
// drops its bars to become b - a, the gold parts fly from the figure into step 3, the b's cancel in place, and AC flies up from step 4 to replace c - a.
(function (root) {
  const { Dot, Label, Text, Poly, Line, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, Anim, TransformMatchingTex } = E;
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
  const go = (s) => tc(K.path, s);     // the path by way of the middle point
  const pk = (s) => tc(K.direct, s);   // the direct distance
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const M = (tex, at, o = {}) => new Label(tex, Object.assign({ space: 'hud', at, size: 20, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const hasKid = (m) => m && m.scene;

  // ---------------------------------------------------------------- caption tints
  // Each list is a quantity the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the rest
  // off, so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays always agree.
  const TT = {
    paths: [['Pink', K.direct, 'text'], ['Gold', K.path, 'text'], ['923', K.direct]],
    sum1: [['417 + 516 = 933', K.path], ['923', K.direct]],
    sum2: [['466 + 698 = 1{,}164', K.path], ['795', K.direct]],
    c457: [['4', K.coord], ['5', K.coord], ['7', K.coord]],
    c764: [['7', K.coord], ['6', K.coord], ['4', K.coord]],
    abc: [['a', K.coord, 'tex'], ['b', K.coord, 'tex'], ['c', K.coord, 'tex']],
    ab: [['a', K.coord, 'tex'], ['b', K.coord, 'tex']],
    b: [['b', K.coord, 'tex']],
    parts: [['AB', K.path, 'tex'], ['BC', K.path, 'tex']],
    whole: [['AC', K.direct, 'tex']],
    AB: [['AB', K.path, 'tex']],
    ypa: [['1', K.coord], ['3', K.coord], ['7', K.coord]],
    ysum: [['YA', K.path, 'tex'], ['AP', K.path, 'tex'], ['YP', K.direct, 'tex']],
    back: [['417 + 516', K.path], ['933', K.path], ['923', K.direct]],
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...ALLT.filter(([p]) => !keep.has(p)).map(([p]) => [p, null]), ...on]);
  }
  // a copy of a label, put on the stage over it: the copy is what a TransformMatchingTex carries away, so the original stays
  function ghost(ctx, lab) {
    const g = new Label(lab.content, { space: lab.space, at: lab.at, dx: lab.dx, dy: lab.dy, align: lab.align, valign: lab.valign, size: lab.size, color: lab.color, z: lab.z });
    ctx.scene.add(g);
    return g;
  }
  // the label of one cell of a statements-and-reasons table ('n' its number, 's' the statement, 'r' the reason)
  const cellOf = (tbl, id, part) => tbl.mobs.find((m) => m.attrs && m.attrs['data-row'] === id && m.attrs['data-cell'] === part);
  // a row of math under the ruler that will grow to the right: it starts at the left edge the full row will have, so the part
  // already written stays still while the rest flies in
  function growRow(ctx, first, full, y, size = 24) {
    const px = fitTex(full, ctx, ctx.narrow ? Math.min(size, 17) : size, stageW(ctx));
    const w = W.measure(full, { tex: true, size: px * ctx.uiScale }).w;
    const left = centerX(ctx) - w / 2;
    return { a: M(first, [left, y], { align: 'left', size: px }), b: M(full, [left, y], { align: 'left', size: px }), left, px };
  }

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
  const BOTH = { x0: -4.0, x1: 15.2, y0: -4.14, y1: 2.29 };     // the two triples together
  const LAB = { sf: [0, -24], lv: [0, -24], sfe: [0, -24], stl: [0, -24], min: [0, 28], den: [0, 28] }; // label offsets in px (y down)
  const FIRST = ['sf', 'lv', 'sfe'], SECOND = ['stl', 'min', 'den'];
  const NORTH = [-13.3, 6.8], NORTH_TIP = [-13.3, 4.5];
  // Las Vegas's name on the whole map (px): a laptop puts it a little lower and left, under the gray dot and clear of the
  // coast; a phone, where the map is small, puts it higher and right, above the coast
  const lvWide = (ctx) => (ctx.narrow ? [18, -30] : [-12, -18]);
  const lvClose = (ctx, runTime = 0.8) => Transform(S.city.lv.lab, { dx: (ctx.narrow ? 8 : LAB.lv[0]) * ctx.uiScale, dy: LAB.lv[1] * ctx.uiScale }, { runTime });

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
        // on a phone San Francisco's name goes under its dot and a little left (clear of the leg lengths drawn above the
        // gold path and of the Continue key), and Santa Fe's name moves a little left (away from Las Vegas's, clear of Back)
        lab: Text(c.name, { at: c.p, dx: (ctx.narrow && id === 'sfe' ? -12 : ctx.narrow && id === 'lv' ? 8 : ctx.narrow && id === 'sf' ? -14 : LAB[id][0]) * ui, dy: (ctx.narrow && id === 'sf' ? 24 : LAB[id][1]) * ui, size: fs, z: 13 }),
      };
    }
    // on the whole map Las Vegas's name sits between the gray dot of Phoenix and the coast: it gets its own place there,
    // and goes back above its dot when the camera moves in (lvClose)
    const [wx, wy] = lvWide(ctx);
    S.city.lv.lab.set({ dx: wx * ui, dy: wy * ui });
    S.compass = [
      Line(NORTH, NORTH_TIP, { stroke: K.muted, width: 2, z: 5 }),
      W.chevron(NORTH_TIP, [0, -1], { stroke: K.muted, width: 2, z: 5 }),
      Text('N', { at: NORTH_TIP, dy: 15 * ui, size: fs + 1, color: K.muted, z: 5 }),
    ];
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
    // the compass arrow dims like the outline; its N, like the dimmed cities' names, goes (on a short screen it sits by Back)
    list.push(Transform(S.compass.slice(0, 2), { opacity: all ? 1 : 0.2 }, { runTime }));
    list.push(Transform(S.compass[2], { opacity: all ? 1 : 0 }, { runTime }));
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
  // a label beside the straight leg p-q, on the side away from the point `away`, `d` px off the leg
  function legTag(ctx, p, q, away, tex, color, d = 24) {
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    let nx = -(q[1] - p[1]), ny = q[0] - p[0];
    const L = Math.hypot(nx, ny); nx /= L; ny /= L;
    const sgn = (away[0] - mx) * nx + (away[1] - my) * ny > 0 ? -1 : 1;
    return new Label(tex, { at: [mx, my], dx: sgn * nx * d * ctx.uiScale, dy: -sgn * ny * d * ctx.uiScale, size: ctx.narrow ? 15 : 17, color, z: 20 });
  }

  // ---------------------------------------------------------------- 1 upside-down
  beat('upside-down', {
    learn: 'A map of the United States, upside down. The arrow marked N points north, here toward the bottom. North on top is only a habit.',
    teach: 'An upside-down map: N points down.',
    ask: 'Why do maps put north at the top?',
    answer: 'Only by habit. Had the first mapmakers lived in the south, maps might look like this one.',
  }, async (ctx) => {
    reset();
    tints(ctx);
    ctx.say();
    camNow(ctx, Object.assign({}, MAPBOX, { topPx: 20, botPx: 20 }));
    buildMap(ctx);
    await ctx.play(Create(S.outline, { runTime: 2 }));
    await ctx.play(AnimGroup([Create(S.compass[0], { runTime: 0.9 }), FadeIn(S.compass[1], { runTime: 0.9 }), Write(S.compass[2], { runTime: 0.9 })]));
    await ctx.play(Indicate(S.compass, { scale: 1.3, runTime: 0.9 }));
  });

  // ---------------------------------------------------------------- 2 cities
  beat('cities', {
    learn: 'Each dot marks a city, and six of them are named. We will look at the named cities three at a time.',
    teach: 'Six named cities.',
    ask: 'Find San Francisco, Las Vegas and Santa Fe. What do you notice about them?',
    answer: 'They look almost lined up, with Las Vegas in the middle.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await ctx.play(LaggedStart(S.grey.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.06 }));
    const ids = Object.keys(S.city);
    await ctx.play(LaggedStart(ids.map((id) => AnimGroup([FadeIn(S.city[id].dot, { runTime: 0.5 }), Write(S.city[id].lab, { runTime: 0.8 })])), { lagRatio: 0.18 }));
  });

  // ---------------------------------------------------------------- 3 between-guess
  beat('between-guess', {
    learn: 'San Francisco, Las Vegas and Santa Fe now have gray rings. Which city sits between the other two? Tap the ring around it.',
    teach: 'Tap the ring of the city in between.',
    ask: 'Of these three cities, which lies in between?',
    answer: 'Las Vegas.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const w = pickable(ctx.scene, FIRST);
    dyn(w.mobs);
    await ctx.play(AnimGroup([focus(FIRST), lvClose(ctx), cam(ctx, Object.assign({}, CORR, { topPx: 60, botPx: 60 }), { runTime: 1.4 })]));
    await ctx.play(LaggedStart(w.rings.map((r) => FadeIn(r, { runTime: 0.5 })), { lagRatio: 0.2 }));
    const g = await ctx.ask(w, { default: 'lv' });
    ctx.say(g === 'lv'
      ? 'Las Vegas. The three cities lie almost on one line, and Las Vegas sits along it, between the others.'
      : 'Las Vegas. The three lie almost on one line, and Las Vegas is the one in the middle of it.', 'A line from San Francisco to Santa Fe.');
    const lv = S.city.lv.p, sf = S.city.sf.p, sfe = S.city.sfe.p;
    S.guide3 = dyn(Line(sf, sfe, { stroke: K.text, width: 1.5, z: 6 }));
    const truth = dyn(new Dot(lv, { r: 19, style: { fill: 'none', stroke: K.truth, width: 2.5 }, z: 13 }));
    await ctx.play(Create(S.guide3, { runTime: 1.4 }));
    await ctx.play(Create(truth, { runTime: 0.8 }));
    if (g === 'lv') {
      const m = dyn(W.mark(lv, true, { dx: 32, dy: 0, mobOpts: { z: 53 } })); // right of the blue ring, clear of the name above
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
    learn: 'Now St. Louis, Minneapolis and Denver. Does one of them sit between the other two? Tap a city name below, or None of them.',
    teach: 'Tap a city below, or None of them.',
    ask: 'Why doesn’t "between" make sense for these three?',
    answer: 'They are not collinear: no line contains all three.',
  }, async (ctx) => {
    tints(ctx);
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
    const box = fitBox(ctx, Object.assign({}, MID, { topPx: 40, botPx: 50, ins: w.inset() }));
    for (const [p, q, r] of [[a, b, c], [b, c, a], [c, a, b]]) {
      const m = missLine(p, q, r, box);
      await ctx.play(Create(m.line, { runTime: 0.9 }));
      await ctx.play(Create(m.gap, { runTime: 0.6 }));
      await ctx.wait(0.35);
      await ctx.play(AnimGroup([FadeOut(m.line, { runTime: 0.5 }), FadeOut(m.gap, { runTime: 0.5 })]));
    }
  });

  // ---------------------------------------------------------------- 5 collinear
  beat('collinear', {
    learn: 'Recall: points on one line are *collinear*. “Between” needs collinear points, and the first three only nearly are. Keep that in mind.',
    teach: '“Between”: only for collinear points.',
    ask: 'Why are San Francisco, Las Vegas and Santa Fe only nearly collinear, and the other three noncollinear?',
    answer: 'The line from San Francisco to Santa Fe passes just below Las Vegas, so no line holds all three exactly. St. Louis, Minneapolis and Denver form a triangle, far from any one line.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    await clearDyn(ctx, 0.6);
    const ui = ctx.uiScale, fs = ctx.narrow ? 14 : 17;
    const [sf, , sfe] = FIRST.map((id) => S.city[id].p);
    const [a, b, c] = SECOND.map((id) => S.city[id].p);
    const ln = dyn(Line(sf, sfe, { stroke: K.text, width: 1.5, z: 6 }));
    const tri = dyn(Poly([a, b, c], { closed: true, stroke: K.text, width: 1.5, z: 6 }));
    // the line passes just below Las Vegas, so the three are only nearly collinear; on a phone the words go above the
    // names of Santa Fe and Las Vegas, since below the line they would run into Denver and San Francisco's name
    const wx = ctx.narrow ? (S.city.lv.p[0] + sfe[0]) / 2 : (sf[0] + sfe[0]) / 2;
    const w1 = dyn(Text('nearly collinear', { at: [wx, sf[1] + (wx - sf[0]) / (sfe[0] - sf[0]) * (sfe[1] - sf[1])], dy: (ctx.narrow ? -52 : 26) * ui, size: fs, color: K.text, z: 20 }));
    // on a phone the triangle is too small to hold the word, so it goes under Minneapolis's name
    const w2 = dyn(ctx.narrow ? Text('noncollinear', { at: b, dy: 50 * ui, size: fs, color: K.text, z: 20 })
      : Text('noncollinear', { at: [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3], size: fs, color: K.text, z: 20 }));
    await ctx.play(AnimGroup([focus([...FIRST, ...SECOND]), cam(ctx, Object.assign({}, BOTH, { topPx: ctx.narrow ? 64 : 40, botPx: 50 }), { runTime: 1.4 })]));
    await ctx.play(Create(ln, { runTime: 1 }));
    await ctx.play(Write(w1, { runTime: 0.8 }));
    await ctx.play(Create(tri, { runTime: 1 }));
    await ctx.play(Write(w2, { runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- 6 two-trips, 7 detour, 8 detour-far
  const topRowY = (ctx, k) => ctx.insets.top + (16 + 30 * k) * ctx.uiScale;
  const TOPROWS = (ctx) => Math.ceil(64 * ctx.uiScale);
  const tripSpec = (ctx, box, more) => Object.assign({}, box, { topPx: 52, botPx: 62, ins: merge(more, { top: TOPROWS(ctx) }) });
  beat('two-trips', {
    learn: 'Two paths on the map from San Francisco to Santa Fe. Pink: straight there, 923 miles. Gold: bent, by way of Las Vegas.',
    teach: 'Pink: straight. Gold: by way of Las Vegas.',
    ask: 'Which path is longer, the pink one or the gold one?',
    answer: 'The gold one: going by way of Las Vegas bends the path, and the straight path is the shortest.',
  }, async (ctx) => {
    tints(ctx, TT.paths);
    ctx.say();
    await clearDyn(ctx, 0.6);
    const [sf, lv, sfe] = FIRST.map((id) => S.city[id].p);
    const direct = dyn(trip([sf, sfe], K.direct, { width: 3.5 }));
    const via = dyn(trip([sf, lv, sfe], K.path, { width: 3.5, z: 9 }));
    const lDirect = dyn(legTag(ctx, sf, sfe, lv, pk(`${MP.MILES.sfSfe}\\text{ mi}`), K.direct, 24));
    S.trip1 = [direct, via, lDirect];
    await ctx.play(AnimGroup([focus(FIRST), cam(ctx, tripSpec(ctx, CORR), { runTime: 1.4 })]));
    await ctx.play(Create(direct, { runTime: 1.2 }));
    await ctx.play(Write(lDirect, { runTime: 0.8 }));
    await ctx.play(Create(via, { runTime: 1.6 }));
  });

  beat('detour', {
    learn: 'How much longer is the gold path than the pink one? Tap about 10, 100 or 500 miles below.',
    teach: 'Tap how much longer the gold path is.',
    ask: 'Why does going by way of Las Vegas add so little?',
    answer: 'It lies nearly on the line from San Francisco to Santa Fe, so the two legs nearly add up to the direct distance.',
  }, async (ctx) => {
    tints(ctx, TT.paths);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'd10', text: 'about 10 miles' }, { id: 'd100', text: 'about 100 miles' }, { id: 'd500', text: 'about 500 miles' }]));
    const [sf, lv, sfe] = FIRST.map((id) => S.city[id].p);
    await ctx.play(cam(ctx, tripSpec(ctx, CORR, w.inset()), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd10' });
    tints(ctx, TT.sum1);
    ctx.say(g === 'd10'
      ? 'About 10: ${417 + 516 = 933}$, just over 923. Las Vegas sits almost on the straight path, so the bend adds little.'
      : 'Only about 10: ${417 + 516 = 933}$ against 923. Las Vegas sits almost on the straight path, so the bend adds little.', 'The gold path, measured.');
    await ctx.play(w.reveal('d10'));
    // the legs of the first path get their lengths, then the sum against the direct distance
    const mid1 = [(sf[0] + sfe[0]) / 2, (sf[1] + sfe[1]) / 2];
    S.legs1 = [[sf, lv, MP.MILES.sfLv], [lv, sfe, MP.MILES.lvSfe]].map(([p, q, n]) => dyn(legTag(ctx, p, q, mid1, go(String(n)), K.path, 20)));
    await ctx.play(LaggedStart(S.legs1.map((l) => Write(l, { runTime: 0.7 })), { lagRatio: 0.4 }));
    const row0 = dyn(line(ctx, `${go('417+516=933')}\\;\\;\\text{vs}\\;\\;${pk('923')}\\;\\;\\left(+10\\right)`, topRowY(ctx, 0), 20));
    await ctx.play(Write(row0, { runTime: 1.4 }));
  });

  beat('detour-far', {
    learn: 'Now St. Louis to Denver: 795 miles straight. By way of Minneapolis, far off that path: ${466 + 698 = 1{,}164}$, or 369 more.',
    teach: 'St. Louis to Denver, via Minneapolis.',
    ask: 'Why does the bend at Minneapolis add so much more than the bend at Las Vegas?',
    answer: 'Minneapolis is far off the line from St. Louis to Denver, so the two legs add up to much more than the direct distance.',
  }, async (ctx) => {
    tints(ctx, TT.sum2);
    ctx.say();
    // the second pair of paths: Minneapolis is far off the line, so the bent path is long
    const [stl, mn, den] = SECOND.map((id) => S.city[id].p);
    const first = [...S.trip1, ...S.legs1];
    S.dyn = S.dyn.filter((m) => !first.includes(m));
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    const direct2 = dyn(trip([stl, den], K.direct));
    const via2 = dyn(trip([stl, mn, den], K.path, { z: 9 }));
    const l2 = [[stl, mn, den, MP.MILES.stlMin], [mn, den, stl, MP.MILES.minDen]].map(([p, q, far, n]) => dyn(legTag(ctx, p, q, far, go(String(n)), K.path, 20)));
    const lDirect2 = dyn(legTag(ctx, stl, den, mn, pk(`${MP.MILES.stlDen}\\text{ mi}`), K.direct, 22));
    await ctx.play(AnimGroup([FadeOut(first.filter(hasKid), { runTime: 0.6 }), boxes, focus(SECOND, 0.6), cam(ctx, tripSpec(ctx, MID), { runTime: 1.4 })].filter(Boolean)));
    await ctx.play(Create(direct2, { runTime: 1 }));
    await ctx.play(Write(lDirect2, { runTime: 0.7 }));
    await ctx.play(Create(via2, { runTime: 1.4 }));
    await ctx.play(LaggedStart(l2.map((l) => Write(l, { runTime: 0.7 })), { lagRatio: 0.3 }));
    const row1 = dyn(line(ctx, `${go('466+698=1{,}164')}\\;\\;\\text{vs}\\;\\;${pk('795')}\\;\\;\\left(+369\\right)`, topRowY(ctx, 1), 20));
    await ctx.play(Write(row1, { runTime: 1.4 }));
  });

  // ---------------------------------------------------------------- the ruler beats (9 to 18)
  const ABC = [['A', 4], ['B', 5], ['C', 7]];
  const ROW = (ctx) => (ctx.narrow ? 26 : 30) * ctx.uiScale;
  const OPTH = (ctx) => (ctx.narrow ? 96 : 52) * ctx.uiScale;  // room kept for a row or a column of two answer boxes
  const GAP = (ctx) => 20 * ctx.uiScale;                       // room above the answer boxes for the check or cross
  const defY = (ctx) => ctx.insets.top + 18 * ctx.uiScale;
  // the two rows of numbers under the ruler: k = 0 above, 1 below
  const rowY = (ctx, k) => ctx.size.h - ctx.insets.bottom - OPTH(ctx) - GAP(ctx) - (2 - k) * ROW(ctx) + ROW(ctx) / 2;
  // on a phone the ruler runs 3 to 8 and the camera frames only that, so the ruler and its numbers are drawn larger
  const rulerSpec = (ctx) => ({ x0: ctx.narrow ? 2.3 : 0.55, x1: ctx.narrow ? 8.7 : 10.45, y0: -0.9, y1: 0, topPx: 108, botPx: 14,
    ins: { top: Math.ceil(34 * ctx.uiScale), bottom: Math.ceil(OPTH(ctx) + GAP(ctx) + 2 * ROW(ctx) + 4 * ctx.uiScale) } });
  const numLabels = (nl, cs) => cs.map((c) => nl.mobs.find((m) => m instanceof Label && m.content === fmt(c))).filter(Boolean);
  // the ruler's own numbers that sit under the points glow teal, the rest stay grey
  const tintNums = (nl, glow, runTime = 0.6, n = 11) => AnimGroup(Array.from({ length: n }, (_, c) => Transform(numLabels(nl, [c]), { color: glow.includes(c) ? K.coord : K.muted }, { runTime })));
  const DASH = 'A\\text{-}B\\text{-}C';
  const DEF = `${DASH}\\;\\text{ iff }\\;${co('a')}<${co('b')}<${co('c')}\\;\\text{ or }\\;${co('a')}>${co('b')}>${co('c')}`;
  const rulerAt = (ctx, id) => NL.line(ctx.scene, { look: 'ruler', at: 0, unit: 1, span: ctx.narrow ? [3, 8] : [1, 10], ticks: { every: 1, label: 1 }, band: 0.9, id });

  beat('abc-line', {
    learn: 'Leave the map. Here are three collinear points, $A$, $B$ and $C$. By eye, $B$ is in the middle. Numbers can say so exactly.',
    teach: 'Three collinear points: $A$, $B$, $C$.',
    ask: 'Which of the three points lies in the middle?',
    answer: 'B, by eye. The next steps say it with numbers.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    camNow(ctx, rulerSpec(ctx));
    // the ruler and its points are made now; only the line and the points show until the ruler is laid down
    S.nl = rulerAt(ctx, 'abc');
    S.pts = ABC.map(([n, x]) => S.nl.point(n, { x }, { coord: true }));
    await ctx.play(Create(S.nl.mobs[0], { runTime: 1.2 }));
    await ctx.play(LaggedStart(S.pts.map((p) => AnimGroup([Create(p.mobs[0], { runTime: 0.5 }), Write(p.mobs[1], { runTime: 0.7 })])), { lagRatio: 0.3 }));
    await ctx.play(Indicate(S.pts[1].mobs.slice(0, 2), { scale: 1.4, runTime: 0.9 }));
  });

  beat('ruler-abc', {
    learn: 'A ruler lies along the line. Each point gets a number, its *coordinate*, as in the Ruler Postulate: $A$ is at 4, $B$ at 5, $C$ at 7.',
    teach: 'A ruler under the points: 4, 5 and 7.',
    ask: 'What are the coordinates of A, B and C?',
    answer: '4, 5 and 7.',
  }, async (ctx) => {
    tints(ctx, TT.c457);
    ctx.say();
    const coords = S.pts.map((p) => p.mobs[2]);
    const rest = S.nl.mobs.filter((m) => !m.scene && !coords.includes(m));
    await ctx.play(LaggedStart(rest.map((m) => (m instanceof Label ? Write(m, { runTime: 0.6 }) : Create(m, { runTime: 0.8 }))), { lagRatio: 0.03 }));
    await ctx.play(LaggedStart(S.pts.map((p) => Write(p.mobs[2], { runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(tintNums(S.nl, [4, 5, 7]));
  });

  beat('less-than', {
    learn: 'The sign < means “is less than”. So ${4 < 5 < 7}$ says 5 is more than 4 and less than 7: $B$’s number lies between theirs.',
    teach: '${4 < 5 < 7}$: the sign < means “is less than”.',
    ask: 'Read 4 < 5 < 7 aloud. What does it say about B?',
    answer: '“4 is less than 5, which is less than 7”: B’s coordinate lies between A’s and C’s.',
  }, async (ctx) => {
    tints(ctx, TT.c457);
    ctx.say();
    S.ineq = dyn(line(ctx, `${co(4)}<${co(5)}<${co(7)}`, rowY(ctx, 0), 24));
    await ctx.play(Write(S.ineq, { runTime: 1.2 }));
    await ctx.play(Indicate(numLabels(S.nl, [4, 5, 7]), { scale: 1.3, runTime: 0.9 }));
  });

  beat('other-way', {
    learn: 'The ruler turns around. Now $A$ is at 7, $B$ at 6 and $C$ at 4. Is $B$ still between $A$ and $C$? Tap Yes or No below.',
    teach: 'Tap Yes or No: is $B$ still between?',
    ask: 'With the ruler turned around, why is B still between A and C?',
    answer: 'Its coordinate is still between the other two: 7 > 6 > 4.',
  }, async (ctx) => {
    tints(ctx, TT.c764);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes.' }, { id: 'no', text: 'No.' }]));
    // the row 4 < 5 < 7 dims while the ruler reads 7, 6, 4, so it can't be read as the new numbers
    await ctx.play(AnimGroup([S.nl.flip(5.5, { runTime: 2 }), tintNums(S.nl, [7, 6, 4], 1.2), Transform(S.ineq, { opacity: 0.35 }, { runTime: 1.2 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(g === 'yes'
      ? 'Yes. The points didn’t move, only the ruler. Now ${7 > 6 > 4}$, where the sign > means “is greater than”.'
      : 'It is. The points didn’t move, only the ruler. Now ${7 > 6 > 4}$, where the sign > means “is greater than”.', 'The ruler turned around.');
    await ctx.play(w.reveal('yes'));
    S.ineq2 = dyn(line(ctx, `${co(7)}>${co(6)}>${co(4)}`, rowY(ctx, 1), 24));
    await ctx.play(Write(S.ineq2, { runTime: 1.2 }));
  });

  beat('letters', {
    learn: 'Small letters name the coordinates, as in the Ruler Postulate: $a$ for $A$, $b$ for $B$, $c$ for $C$. Here ${a = 7}$, ${b = 6}$, ${c = 4}$.',
    teach: 'Coordinates: ${a = 7}$, ${b = 6}$, ${c = 4}$.',
    ask: 'With the ruler turned around, what are a, b and c?',
    answer: 'a = 7, b = 6 and c = 4.',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    const boxes = S.opts ? S.opts.hide() : null;
    S.opts = null;
    if (boxes) await ctx.play(boxes);
    S.letters = dyn(line(ctx, `${co('a')}=${co(7)},\\quad${co('b')}=${co(6)},\\quad${co('c')}=${co(4)}`, defY(ctx), 24));
    // each number flies up from the coordinate above its point (A's 7, then B's 6, then C's 4); the letters fade in
    await ctx.play(TransformMatchingTex(M('', [0, 0]), S.letters, { extra: S.pts.map((p) => p.mobs[2]), runTime: 1.3 }));
    await ctx.play(Indicate(S.pts.map((p) => p.mobs[2]), { scale: 1.3, runTime: 0.9 }));
  });

  beat('dash', {
    learn: 'Shorthand: $A\\text{-}B\\text{-}C$ means “$B$ is between $A$ and $C$”. The letter written in the middle names the point in the middle.',
    teach: '$A\\text{-}B\\text{-}C$: $B$ is between $A$ and $C$.',
    ask: 'What does C-A-B say?',
    answer: 'A is between C and B.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    S.abc = dyn(line(ctx, DASH, defY(ctx), 26));
    S.dyn = S.dyn.filter((m) => m !== S.letters);
    await ctx.play(AnimGroup([FadeOut(S.letters, { runTime: 0.4 }), Write(S.abc, { runTime: 0.9 })]));
    await ctx.play(Indicate(S.pts[1].mobs.slice(0, 2), { scale: 1.4, runTime: 0.9 }));
  });

  beat('definition', {
    learn: '*Definition of betweenness:* for collinear $A$, $B$, $C$, $A\\text{-}B\\text{-}C$ iff (if and only if) ${a < b < c}$ or ${a > b > c}$.',
    teach: 'The definition of betweenness.',
    ask: 'Why does the definition say "a < b < c or a > b > c"?',
    answer: 'The “or” lets the ruler run either way: in both cases b lies between a and c. The definition is only for collinear A, B and C, since a, b and c are their coordinates on one line.',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    S.def = dyn(line(ctx, DEF, defY(ctx), 22));
    // the condition the definition needs: a, b and c are coordinates on one line
    S.defWhen = dyn(line(ctx, '\\text{for collinear }A,\\ B\\text{ and }C', defY(ctx) + (ctx.narrow ? 28 : 32) * ctx.uiScale, 18));
    S.dyn = S.dyn.filter((m) => m !== S.abc);
    await ctx.play(AnimGroup([FadeOut(S.abc, { runTime: 0.4 }), Write(S.def, { runTime: 1.8 })]));
    await ctx.play(Write(S.defWhen, { runTime: 0.9 }));
    // both orders count, so the first row comes back to full strength as it pulses
    await ctx.play(AnimGroup([Transform(S.ineq, { opacity: 1 }, { runTime: 0.5 }), Indicate(S.ineq, { scale: 1.1, runTime: 0.8 })]));
    await ctx.play(Indicate(S.ineq2, { scale: 1.1, runTime: 0.8 }));
  });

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
  beat('parts', {
    learn: 'The ruler turns back to 4, 5, 7. Two capital letters, like $AB$, mean a distance: ${AB = 5 - 4 = 1}$ and ${BC = 7 - 5 = 2}$.',
    teach: 'Gold bars: ${AB = 1}$ and ${BC = 2}$.',
    ask: 'Use the coordinates to find AB and BC.',
    answer: 'AB = 5 − 4 = 1 and BC = 7 − 5 = 2.',
  }, async (ctx) => {
    tints(ctx, TT.parts);
    ctx.say();
    const gone = [S.ineq, S.ineq2, S.def, S.defWhen].filter(hasKid);
    S.dyn = S.dyn.filter((m) => !gone.includes(m));
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.6 }), S.nl.flip(5.5, { runTime: 2 }), tintNums(S.nl, [4, 5, 7], 1.2)]));
    const st = (S.stack = stack(ctx, S.nl, S.pts, ['1', '2', '3']));
    dyn(Object.values(st.bars), st.tags);
    await ctx.play(LaggedStart([Create(st.bars.a, { runTime: 0.7 }), Create(st.bars.b, { runTime: 0.7 })], { lagRatio: 0.5 }));
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([st.bars.a.moveTo({ lift: LIFT.part }, { runTime: 1.2 }), st.bars.b.moveTo({ lift: LIFT.part }, { runTime: 1.2 })]));
    await ctx.play(LaggedStart([Write(st.tags[0], { runTime: 0.5 }), Write(st.tags[1], { runTime: 0.5 })], { lagRatio: 0.4 }));
  });

  // the row under the ruler: the equation, then the numbers
  const SUMEQ = `${go('AB+BC')}=${pk('AC')}`;
  const sumNums = (ab, bc, ac) => `${SUMEQ}\\qquad${go(`${fmt(ab)}+${fmt(bc)}`)}=${pk(fmt(ac))}`;
  beat('sum', {
    learn: 'The pink bar is ${AC = 7 - 4 = 3}$. Laid end to end, the gold bars cover it exactly, no gap and no overlap: ${1 + 2 = 3}$.',
    teach: '${AB + BC = AC}$: ${1 + 2 = 3}$.',
    ask: 'Use the coordinates to check AB + BC = AC.',
    answer: 'AB = 5 − 4 = 1, BC = 7 − 5 = 2, AC = 7 − 4 = 3, and 1 + 2 = 3.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const st = S.stack;
    await ctx.play(Create(st.bars.c, { runTime: 1 }));
    await ctx.play(Write(st.tags[2], { runTime: 0.6 }));
    await ctx.wait(0.3);
    // the equation first; then the three lengths fly down from their bars into the numbers beside it
    const row = growRow(ctx, SUMEQ, sumNums(1, 2, 3), rowY(ctx, 0), 24);
    S.sumRow = row;
    dyn(row.a);
    await ctx.play(Write(row.a, { runTime: 1 }));
    S.dyn = S.dyn.filter((m) => m !== row.a);
    dyn(row.b);
    await ctx.play(TransformMatchingTex(row.a, row.b, { extra: st.tags, runTime: 1.3 }));
    await ctx.play(Indicate(row.b, { scale: 1.08, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- slide-b: move B and watch the sum
  // B leaves its fixed place and follows the white handle (S.live.b, a coordinate between A's 4 and C's 7, in tenths). The
  // gold bars, their lengths, B's name and coordinate, and the row of numbers all read S.live.b every frame, so a drag
  // updates them live. The ruler reads 4 to 7 left to right here, so a coordinate is also a world x.
  // B stays clear of A and C, so its name and coordinate never sit on theirs (a phone draws the ruler smaller)
  const LIVE = { start: 5 };
  const liveRange = (ctx) => (ctx.narrow ? [4.6, 6.4] : [4.4, 6.6]);
  const r1 = (x) => Math.round(x * 10) / 10;
  function buildLive(ctx) {
    const ui = ctx.uiScale, st = (S.live = { b: LIVE.start, places: [] });
    const bx = () => [S.nl.x(st.b)[0], 0];
    const fb = { c: () => st.b, x: () => S.nl.x(st.b)[0] };
    const [A, B, C] = S.pts;
    const nm = new Label('B', { at: bx, dy: -18 * ui, size: 18, z: 14 });
    const cd = new Label(co(fmt(st.b)), { at: bx, dy: -38 * ui, size: 15, z: 14 });
    cd.addUpdater((m) => m.setContent(co(fmt(st.b))));
    const mid = (p, q) => () => [(p.x() + q.x()) / 2, 0];
    const tag = (p, q, f) => {
      const m = new Label(fmt(f()), { at: mid(p, q), dy: -(LIFT.part + 17) * ui, size: ctx.narrow ? 16 : 18, color: K.path, z: 25 });
      m.addUpdater((x) => x.setContent(fmt(f())));
      return m;
    };
    const tags = [tag(A, fb, () => r1(st.b - 4)), tag(fb, C, () => r1(7 - st.b))];
    const row = new Label(sumNums(1, 2, 3), { space: 'hud', at: [S.sumRow.left, rowY(ctx, 0)], align: 'left', size: S.sumRow.px, z: 30 });
    row.addUpdater((m) => m.setContent(sumNums(r1(st.b - 4), r1(7 - st.b), 3)));
    return { st, fb, nm, cd, tags, row };
  }
  beat('slide-b', {
    learn: 'Is ${1 + 2 = 3}$ just luck? Drag the white dot at $B$ to three new places between $A$ and $C$, and watch the sum under the ruler.',
    teach: 'Drag the white dot at $B$ to three new places.',
    ask: 'As B moves between A and C, what happens to AB, BC and their sum?',
    answer: 'AB and BC change, one growing as the other shrinks, but their sum stays 3, which is AC.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const L = (S.liveFig = buildLive(ctx)), st = L.st, st0 = S.stack;
    // B's own dot, name and coordinate, the two fixed lengths and the fixed row give way to ones that follow the handle
    const old = [...S.pts[1].mobs, st0.tags[0], st0.tags[1], S.sumRow.b].filter(hasKid);
    for (const m of old) ctx.scene.remove(m);
    S.dyn = S.dyn.filter((m) => !old.includes(m));
    st0.bars.a.set({ b: L.fb });
    st0.bars.b.set({ a: L.fb });
    ctx.scene.add(L.nm, L.cd, ...L.tags, L.row);
    dyn(L.nm, L.cd, L.tags, L.row);
    const count = () => `${Math.min(st.places.length, 3)} of 3 places tried`;
    S.counter = dyn(T(count(), [centerX(ctx), defY(ctx)], { size: ctx.narrow ? 15 : 17, color: K.muted }));
    const [lo, hi] = liveRange(ctx);
    const xs = [S.nl.x(lo)[0], S.nl.x(hi)[0]];
    const w = (S.drag = W.dragPoint(ctx.scene, [S.nl.x(st.b)[0], 0], { bounds: [Math.min(...xs), 0, Math.max(...xs), 0], label: 'The white dot at B: drag it along the line between A and C',
      onRelease: () => place() }));
    dyn(w.mobs);
    // B is about to leave 5, so the ruler's own 5 stops glowing; only A's 4 and C's 7 stay teal
    if (!ctx.rebuilding) await ctx.play(AnimGroup([FadeIn(S.counter, { runTime: 0.6 }), Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 }), tintNums(S.nl, [4, 7])]));
    else { ctx.scene.add(S.counter); await ctx.play(tintNums(S.nl, [4, 7])); }
    let told = false;
    const place = () => {
      if (st.b === LIVE.start || st.places.includes(st.b)) return;
      st.places.push(st.b);
      S.counter.setContent(count());
      try {
        if (st.places.length >= 3 && !told) {
          told = true;
          ctx.say('Wherever $B$ sits between them, the gold parts add up to the pink whole: ${AB + BC = AC}$.', 'Every place: ${AB + BC = AC}$.');
        }
      } catch (e) { /* the beat changed */ }
      ctx.poke();
    };
    w.on((v) => {
      // B snaps to tenths of an inch on the ruler: the handle is put back on the snapped place
      const c = NL.snap(S.nl.c(v), 0.1, [lo, hi]), x = S.nl.x(c)[0];
      if (Math.abs(x - v[0]) > 1e-9) { w.setDraft([x, 0]); return; }
      st.b = r1(c);
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.explore({ done: () => st.places.length >= 3, progress: () => st.places.length });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  beat('theorem', {
    learn: 'If $B$ is between $A$ and $C$, then ${AB + BC = AC}$: the *Betweenness of Points Theorem*. Like any theorem, it must be proved.',
    teach: 'The Betweenness of Points Theorem.',
    ask: 'State the Betweenness of Points Theorem.',
    answer: 'If A-B-C, then AB + BC = AC.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    // the handle stays where the learner left it, but no longer moves
    if (S.drag) S.drag.lock();
    const gone = [S.counter, ...(S.drag ? S.drag.mobs.slice(0, 2) : [])].filter(hasKid);
    S.dyn = S.dyn.filter((m) => !gone.includes(m));
    const r1row = dyn(line(ctx, `\\text{If }${DASH}\\text{, then }${go('AB+BC')}=${pk('AC')}`, rowY(ctx, 1), 22));
    // B gets a plain dot again, where the handle was
    const dot = dyn(new Dot([S.nl.x(S.live.b)[0], 0], { r: 5, style: { fill: K.text, stroke: 'none' }, z: 13 }));
    dot.addUpdater((m) => { m.p = [S.nl.x(S.live.b)[0], 0]; });
    ctx.scene.add(dot);
    await ctx.play(AnimGroup([FadeOut(gone, { runTime: 0.5 }), Write(r1row, { runTime: 1.5 })]));
    const name = dyn(T('Betweenness of Points Theorem', [centerX(ctx), defY(ctx)], { size: ctx.narrow ? 18 : 24 }));
    await ctx.play(Write(name, { runTime: 1.6 }));
  });

  // ---------------------------------------------------------------- why-prove: trying places is not enough
  beat('why-prove', {
    learn: 'Trying places for $B$ shows a pattern. But a line has endlessly many points, so no amount of trying checks them all. Only a proof can.',
    teach: 'Trying places can’t check them all.',
    ask: 'Why isn’t trying many places for B enough?',
    answer: 'There are endlessly many places between A and C. Trying some shows a pattern; only a proof shows it holds for every one.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const st = S.live;
    // B runs through place after place, and the sum keeps coming out the same
    const glide = (to, runTime) => { let f = 0; return new Anim({ runTime }, { begin: () => { f = st.b; }, update: (k) => { st.b = r1(f + (to - f) * k); } }); };
    for (const [to, t] of [[4.6, 1.1], [6.4, 1.8], [5, 1.1]]) await ctx.play(glide(to, t));
    await ctx.play(Indicate(S.liveFig.row, { scale: 1.08, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- the proof, and the other way round
  // step 3 is written in two moves: first the sum of the two parts (S3A), then the b's cancel and c - a is left (the full row)
  const S3A = (flip) => {
    const v = (x) => co(x);
    const [ab, bc] = flip ? ['a-b', 'b-c'] : ['b-a', 'c-b'];
    return `${go('AB+BC')}=(${v(ab[0])}-${v(ab[2])})+(${v(bc[0])}-${v(bc[2])})`;
  };
  const PROOF = (flip) => {
    const v = (s) => co(s);
    const both = `\\text{If }${DASH}\\text{: }${v('a')}<${v('b')}<${v('c')}\\text{ or }${v('a')}>${v('b')}>${v('c')}`;
    const [ab, bc, ac] = flip ? ['a-b', 'b-c', 'a-c'] : ['b-a', 'c-b', 'c-a'];
    const two = (x, y) => `\\lvert ${v(x)}-${v(y)}\\rvert`;
    // the b that is added and the b that is subtracted, struck through
    const x = (t) => (t === 'b' ? `\\cancel{${v('b')}}` : v(t));
    return [
      { id: 's1', s: both, r: 'Definition of betweenness' },
      { id: 's2', s: `\\begin{gathered}${go('AB')}=${two('a', 'b')}=${v(ab[0])}-${v(ab[2])}\\\\${go('BC')}=${two('b', 'c')}=${v(bc[0])}-${v(bc[2])}\\end{gathered}`, r: 'Ruler Postulate' },
      { id: 's3', s: `${go('AB+BC')}=(${x(ab[0])}-${x(ab[2])})+(${x(bc[0])}-${x(bc[2])})=${v(ac[0])}-${v(ac[2])}`, r: 'Addition property of equality' },
      { id: 's4', s: `${pk('AC')}=${two('a', 'c')}=${v(ac[0])}-${v(ac[2])}`, r: 'Ruler Postulate' },
      { id: 's5', s: `${go('AB+BC')}=${pk('AC')}`, r: 'Substitution (steps 3 and 4)' },
    ];
  };
  // the figure beside the proof: A, B, C on a line, their coordinates as letters, the two parts end to end over the whole
  // A phone in teaching mode keeps two lines free on top for the direction, so the proof beat's figure, between the table and
  // three stacked answer boxes, has less height there: its bars sit lower still, its coordinates come up closer to the line,
  // and the length of the pink bar goes beside its right end, where the table above has no text (the bar itself then sits
  // just under the table). The figure's box runs further right to keep room for it.
  const tightFig = (ctx) => ctx.narrow && ctx.mode === 'teach';
  const plift = (ctx) => (tightFig(ctx) ? { part: 38, whole: 68 } : ctx.narrow ? { part: 44, whole: 74 } : LIFT); // a little lower on a phone, still clear of the point names
  function proofFigure(ctx, flip) {
    const PL = plift(ctx), tight = tightFig(ctx);
    const nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [3.8, 7.2], ticks: { every: 100, label: 0 }, id: flip ? 'pf2' : 'pf1' });
    const pts = ABC.map(([n, x]) => nl.point(n, { x }, { name: n }));
    const letters = ['a', 'b', 'c'];
    const under = pts.map((p, k) => new Label(co(letters[k]), { at: () => [p.x(), 0], dy: (tight ? 24 : 28) * ctx.uiScale, size: ctx.narrow ? 16 : 19, z: 25 }));
    const names = flip ? [`${go('a-b')}`, `${go('b-c')}`, `${pk('a-c')}`] : [`${go('b-a')}`, `${go('c-b')}`, `${pk('c-a')}`];
    const bars = {
      a: nl.bar(pts[0], pts[1], { color: K.path, width: 7, lift: PL.part }),
      b: nl.bar(pts[1], pts[2], { color: K.path, width: 7, lift: PL.part }),
      c: nl.bar(pts[0], pts[2], { color: K.direct, width: 7, lift: PL.whole }),
    };
    const tag = (x0, x1, lift, tex, color) => new Label(tex, { at: () => [(x0.x() + x1.x()) / 2, 0], dy: -(lift + 17) * ctx.uiScale, size: ctx.narrow ? 16 : 18, color, z: 25 });
    const side = (x, lift, tex, color) => new Label(tex, { at: () => [x.x(), 0], dx: 8 * ctx.uiScale, dy: -lift * ctx.uiScale, align: 'left', size: 16, color, z: 25 });
    const tags = [tag(pts[0], pts[1], PL.part, names[0], K.path), tag(pts[1], pts[2], PL.part, names[1], K.path),
      tight ? side(pts[2], PL.whole, names[2], K.direct) : tag(pts[0], pts[2], PL.whole, names[2], K.direct)];
    // before the proof says what AB is: a question mark over the gold bar, then |a - b|
    const ask = tag(pts[0], pts[1], PL.part, go('?'), K.path);
    const abs = tag(pts[0], pts[1], PL.part, go('\\lvert a-b\\rvert'), K.path);
    // which way the numbers grow
    const arrowY = 54, dir = flip ? -1 : 1;
    const x0 = flip ? 7.5 : 3.5, x1 = flip ? 3.5 : 7.5;
    const ar = Line([x0, 0], [x1, 0], { stroke: K.muted, width: 1.5, z: 4 });
    ar.addUpdater((m, sc) => { const y = -arrowY * ctx.uiScale / sc.cam.s; m.pts = [[x0, y], [x1, y]]; });
    const head = W.chevron(() => [x1, -arrowY * ctx.uiScale / ctx.scene.cam.s], [dir, 0], { stroke: K.muted, width: 1.5, z: 4 });
    const word = Text('numbers grow', { at: [5.5, 0], dy: (arrowY + 20) * ctx.uiScale, size: ctx.narrow ? 13 : 14, color: K.muted, z: 4 });
    return { nl, pts, under, bars, tags, ask, abs, ar, head, word };
  }
  const figSpec = (ctx, ins) => (tightFig(ctx)
    ? { x0: 3.2, x1: 8.6, y0: -0.2, y1: 0.2, topPx: plift(ctx).whole + 4, botPx: 32, ins }
    : { x0: 3.2, x1: 7.8, y0: -0.2, y1: 0.2, topPx: plift(ctx).whole + 26, botPx: ctx.narrow ? 36 : 78, ins });
  // the table (not yet written) and the figure (a fresh start after a wipe)
  async function proofStart(ctx, flip, withArrow) {
    const p = (S.proof = W.proof(ctx.scene, PROOF(flip), { size: ctx.narrow ? 14 : 17 }));
    if (!flip) p.blank('s5', 'r');
    camNow(ctx, figSpec(ctx, p.inset()));
    const f = (S.fig = proofFigure(ctx, flip));
    await ctx.play(AnimGroup([f.nl.show(), ...f.pts.map((q) => q.show())]));
    await ctx.play(LaggedStart([...f.under.map((m) => Write(m, { runTime: 0.5 })), ...(withArrow ? [Create(f.ar, { runTime: 0.7 }), FadeIn(f.head, { runTime: 0.4 }), Write(f.word, { runTime: 0.6 })] : [])], { lagRatio: 0.15 }));
  }

  // ---------------------------------------------------------------- idea: write a distance with letters
  beat('idea', {
    learn: 'In a proof the coordinates are letters that stand for any numbers. How could we write the distance $AB$ using $a$ and $b$?',
    teach: 'Ask: how can $AB$ be written with $a$ and $b$?',
    ask: 'Which earlier rule turns the distance AB into the coordinates a and b?',
    answer: 'The Ruler Postulate: the distance between two points is the absolute value of the difference of their coordinates, AB = |a − b|.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.AB, TT.ab);
    ctx.say();
    // no arrow yet: which way the numbers grow is chosen only in step 2
    await proofStart(ctx, false, false);
    const f = S.fig;
    await ctx.play(LaggedStart([Create(f.bars.a, { runTime: 0.7 }), Write(f.ask, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.wait(0.6);
    await ctx.play(Indicate(f.ask, { scale: 1.4, runTime: 0.9 }));
  });

  beat('proof-plan', {
    learn: 'Ruler Postulate: ${AB = |a - b|}$. To remove the absolute value, we need the bigger of $a$ and $b$. Step 1, the definition: ${a < b < c}$ or ${a > b > c}$.',
    teach: 'Step 1: ${a < b < c}$ or ${a > b > c}$.',
    ask: 'Where does step 1 come from, and why do we need it?',
    answer: 'From the definition of betweenness: if A-B-C, then a < b < c or a > b > c. It tells us which coordinate is bigger, so the absolute values can be written without bars.',
  }, async (ctx) => {
    tints(ctx, TT.abc);
    ctx.say();
    const f = S.fig;
    await ctx.play(AnimGroup([FadeOut(f.ask, { runTime: 0.5 }), Write(f.abs, { runTime: 0.8 })]));
    await ctx.play(S.proof.show({ upTo: 's1' }));
  });

  beat('proof-step2', {
    learn: 'Take the case ${a < b < c}$. Step 2, Ruler Postulate: ${AB = |a - b| = b - a}$, since $b$ is bigger; likewise ${BC = c - b}$.',
    teach: 'Step 2: ${AB = b - a}$ and ${BC = c - b}$.',
    ask: 'Why is |a − b| equal to b − a here?',
    answer: 'Because b is bigger than a, so b − a is the difference that isn’t negative.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.b);
    ctx.say();
    const f = S.fig;
    // the case is chosen: an arrow shows the numbers growing to the right, from a toward c
    await ctx.play(AnimGroup([Create(f.ar, { runTime: 0.7 }), FadeIn(f.head, { runTime: 0.4 }), Write(f.word, { runTime: 0.6 })]));
    await ctx.play(S.proof.show({ from: 's2', upTo: 's2' }));
    // |a - b| loses its bars and a and b trade places: b - a; then the second gold bar and its length c - b
    await ctx.play(TransformMatchingTex(f.abs, f.tags[0], { runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(f.bars.b, { runTime: 0.7 }), Write(f.tags[1], { runTime: 0.6 })], { lagRatio: 0.4 }));
  });

  beat('proof-step3', {
    learn: 'Step 3 adds the two equations of step 2 (addition property of equality): ${AB + BC = (b - a) + (c - b)}$.',
    teach: 'Step 3: add the two equations of step 2.',
    ask: 'Why may we add the two equations of step 2?',
    answer: 'By the addition property of equality: adding equal amounts to equal amounts gives equal sums, so AB + BC = (b − a) + (c − b).',
  }, async (ctx) => {
    tints(ctx, TT.parts);
    ctx.say();
    const p = S.proof, f = S.fig;
    const num = cellOf(p, 's3', 'n'), st = cellOf(p, 's3', 's'), why = cellOf(p, 's3', 'r');
    st.setContent(S3A(false));
    await ctx.play(Write(num, { runTime: 0.4 }));
    // the two gold lengths fly from their bars into the sum (first b - a, then c - b); the rest of the row fades in
    await ctx.play(TransformMatchingTex(M('', [0, 0]), st, { extra: [f.tags[0], f.tags[1]], runTime: 1.4 }));
    await ctx.play(Write(why, { runTime: 0.8 }));
    await ctx.play(Indicate(f.tags.slice(0, 2), { scale: 1.2, runTime: 0.8 }));
  });

  beat('proof-cancel', {
    learn: 'One $b$ is added and the other subtracted, so together they make 0. What is left is ${c - a}$.',
    teach: 'The $b$’s cancel: ${c - a}$ is left.',
    ask: 'Why do the b’s cancel in (b − a) + (c − b)?',
    answer: 'One b is added and the other subtracted, so together they make 0, leaving c − a.',
  }, async (ctx) => {
    tints(ctx, TT.b);
    ctx.say();
    const st = cellOf(S.proof, 's3', 's');
    // the row stays still; the two b's are struck through and c - a is written after it
    const g = ghost(ctx, st);
    st.setContent(PROOF(false)[2].s);
    await ctx.play(TransformMatchingTex(g, st, { runTime: 1.3 }));
    await ctx.play(S.proof.flash('s3'));
  });

  beat('proof-step4', {
    learn: 'Step 4, by the Ruler Postulate again: ${AC = |a - c| = c - a}$, since $c$ is bigger than $a$. The pink bar shows it.',
    teach: 'Step 4: ${AC = c - a}$.',
    ask: 'Why is AC equal to c − a?',
    answer: 'By the Ruler Postulate, AC = |a − c|, and c is bigger than a.',
  }, async (ctx) => {
    tints(ctx, TT.whole);
    ctx.say();
    const f = S.fig;
    await ctx.play(S.proof.show({ from: 's4', upTo: 's4' }));
    await ctx.play(LaggedStart([Create(f.bars.c, { runTime: 0.8 }), Write(f.tags[2], { runTime: 0.6 })], { lagRatio: 0.4 }));
  });

  beat('proof', {
    learn: 'Steps 3 and 4 both end in ${c - a}$, so $AC$ takes its place. Which property allows that? Tap one of the three names below.',
    teach: 'Tap the reason for step 5.',
    ask: 'Which property justifies the last step, and from which steps?',
    answer: 'Substitution, from steps 3 and 4: AC = c − a, so AC may replace c − a.',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const p = S.proof;
    const w = (S.opts = options(ctx, [{ id: 'subst', text: 'Substitution' }, { id: 'refl', text: 'Reflexive' }, { id: 'mult', text: 'Multiplication' }]));
    // on a phone the figure may come 8 px closer to the keys and 10 px closer to the table than their usual margins (its
    // own padding still clears both), so A to C keeps its width under the raised bars
    const kb = w.inset(), tb = p.inset();
    if (ctx.narrow) { kb.bottom -= Math.round(8 * ctx.uiScale); tb.top -= Math.round(10 * ctx.uiScale); }
    const num = cellOf(p, 's5', 'n'), st = cellOf(p, 's5', 's');
    // step 5 starts as the end of step 3, AB + BC = c - a; then c - a fades and AC flies down from step 4 into its place
    const from = new Label(`${go('AB+BC')}=${co('c')}-${co('a')}`, { space: 'hud', at: st.at, align: st.align, valign: st.valign, size: st.size, z: st.z });
    // on a phone the answer boxes take the room under the line, so the arrow of step 2 gives way to them
    const f = S.fig, arrow = ctx.narrow ? [f.ar, f.head, f.word].filter(hasKid) : [];
    await ctx.play(AnimGroup([cam(ctx, figSpec(ctx, merge(tb, kb)), { runTime: 0.8 }), Write(num, { runTime: 0.4 }), Write(from, { runTime: 0.8 }), arrow.length ? FadeOut(arrow, { runTime: 0.5 }) : null].filter(Boolean)));
    await ctx.play(TransformMatchingTex(from, st, { extra: [cellOf(p, 's4', 's')], key: [['c-a', null]], runTime: 1.3 }));
    p.blank('s5', 'r');
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'subst' });
    ctx.say(g === 'subst'
      ? 'Substitution: $AC$ and ${AB + BC}$ both equal ${c - a}$, so $AC$ can take the place of ${c - a}$ in step 3.'
      : 'Substitution: ${AB + BC = c - a}$ and ${AC = c - a}$, so $AC$ can take the place of ${c - a}$ in step 3.', 'The finished proof.');
    await ctx.play(w.reveal('subst'));
    await ctx.play(p.fill('s5', 'r', 'Substitution (steps 3 and 4)'));
    await ctx.play(AnimGroup([p.flash('s3'), p.flash('s4')]));
  });

  beat('confess', {
    learn: 'I have to confess: that proof only covered ${a < b < c}$, a ruler running one way. Turned around, ${a > b > c}$ needs its own steps.',
    teach: 'The other case: ${a > b > c}$.',
    ask: 'Which case did the proof leave out?',
    answer: 'The case a > b > c, where the numbers grow from C toward A.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.abc);
    ctx.say();
    // the figure shows the ruler turned around: the numbers grow toward A
    await proofStart(ctx, true, true);
    await ctx.play(S.proof.show({ upTo: 's1' }));
  });

  beat('confess-why', {
    learn: 'Now $a$ is the biggest: ${AB = a - b}$ and ${BC = b - c}$. They add to ${a - c}$, which is $AC$. The same reasons give ${AB + BC = AC}$.',
    teach: 'The same steps for ${a > b > c}$.',
    ask: 'Complete the proof for a > b > c.',
    answer: 'AB = |a − b| = a − b and BC = |b − c| = b − c (Ruler Postulate), so AB + BC = a − c (addition); AC = |a − c| = a − c (Ruler Postulate); so AB + BC = AC (substitution).',
  }, async (ctx) => {
    tints(ctx, TT.parts, TT.whole);
    ctx.say();
    const f = S.fig, p = S.proof;
    await ctx.play(p.show({ from: 's2', upTo: 's5' }));
    await ctx.play(LaggedStart([Create(f.bars.a, { runTime: 0.7 }), Create(f.bars.b, { runTime: 0.7 }), Create(f.bars.c, { runTime: 0.8 }), ...f.tags.map((m) => Write(m, { runTime: 0.6 }))], { lagRatio: 0.15 }));
    await ctx.play(AnimGroup([p.flash('s2'), p.flash('s3')]));
  });

  // ---------------------------------------------------------------- 26 your-turn, 27 your-sum
  const YPA = [['Y', 1], ['P', 7], ['A', 3]];
  // the two rows above the answer boxes of this beat
  const rowY2 = (ctx, w, k) => ctx.size.h - ctx.insets.bottom - w.inset().bottom - GAP(ctx) - (2 - k) * ROW(ctx) + ROW(ctx) / 2;
  beat('your-turn', {
    learn: 'Your turn. $Y$, $P$ and $A$ lie on one line, at 1, 7 and 3 on a ruler. Which is between the other two? Tap $Y$, $P$ or $A$ below.',
    teach: 'Tap $Y$, $P$ or $A$: which is between?',
    ask: 'Which of Y, P, A lies in between?',
    answer: 'A, since 1 < 3 < 7.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.ypa);
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'Y', text: 'Y' }, { id: 'P', text: 'P' }, { id: 'A', text: 'A' }], { markWrong: true }));
    S.ytW = w;
    const ui = ctx.uiScale, spread = (ctx.narrow ? 76 : 130) * ui;
    const entries = YPA.map(([n, c], k) => dyn(M(`\\mathit{${n}}\\!:\\;${co(c)}`, [centerX(ctx) + (k - 1) * spread, defY(ctx) + 6 * ui], { size: ctx.narrow ? 22 : 28 })));
    await ctx.play(LaggedStart(entries.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'A' });
    ctx.say(g === 'A'
      ? '$A$: ${1 < 3 < 7}$, so $A$’s coordinate lies between the other two.'
      : g === 'P'
        ? '$P$ is listed in the middle, but its coordinate isn’t. $A$’s is: ${1 < 3 < 7}$.'
        : '$Y$ is at 1, the smallest. $A$ is in the middle: ${1 < 3 < 7}$.', 'Y, P and A on a number line.');
    await ctx.play(w.reveal('A'));
    const spec = { x0: -0.7, x1: 8.7, y0: -0.2, y1: 0.2, topPx: LIFT.whole + 26, botPx: 34, ins: { top: Math.ceil(46 * ui), bottom: Math.ceil(w.inset().bottom + GAP(ctx) + 2 * ROW(ctx) + 4 * ui) } };
    S.nl = NL.line(ctx.scene, { at: 0, unit: 1, span: [0, 8], ticks: { every: 1, label: 1 }, id: 'ypa' });
    S.pts = YPA.map(([n, c]) => S.nl.point(n, { c }, { name: n, coord: false }));
    await ctx.play(AnimGroup([cam(ctx, spec, { runTime: 1.2 }), S.nl.show()]));
    await ctx.play(LaggedStart(S.pts.map((q) => q.show()), { lagRatio: 0.3 }));
    await ctx.play(tintNums(S.nl, [1, 3, 7], 0.6, 9));
    const r0 = dyn(line(ctx, `${co(1)}<${co(3)}<${co(7)}`, rowY2(ctx, w, 0), 24));
    await ctx.play(Write(r0, { runTime: 1 }));
  });

  beat('your-sum', {
    learn: 'So $Y\\text{-}A\\text{-}P$, and the theorem says ${YA + AP = YP}$. Check it on the line: ${2 + 4 = 6}$.',
    teach: '${YA + AP = YP}$: ${2 + 4 = 6}$.',
    ask: 'What equation does the theorem give for Y, A and P?',
    answer: 'YA + AP = YP: 2 + 4 = 6.',
  }, async (ctx) => {
    tints(ctx, TT.ysum);
    ctx.say();
    const [y, p, a] = S.pts;
    const { bars, tags } = stack(ctx, S.nl, [y, a, p], ['2', '4', '6']);
    dyn(Object.values(bars), tags);
    await ctx.play(LaggedStart([Create(bars.a, { runTime: 0.7 }), Create(bars.b, { runTime: 0.7 })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([bars.a.moveTo({ lift: LIFT.part }, { runTime: 1.1 }), bars.b.moveTo({ lift: LIFT.part }, { runTime: 1.1 })]));
    await ctx.play(LaggedStart([Write(tags[0], { runTime: 0.5 }), Write(tags[1], { runTime: 0.5 })], { lagRatio: 0.4 }));
    await ctx.play(Create(bars.c, { runTime: 1 }));
    await ctx.play(Write(tags[2], { runTime: 0.6 }));
    // the equation the theorem gives, then the three lengths fly down from their bars into the numbers beside it
    const eq = `${go('YA+AP')}=${pk('YP')}`;
    const row = growRow(ctx, eq, `${eq}\\qquad${go('2+4')}=${pk('6')}`, rowY2(ctx, S.ytW, 1), 24);
    dyn(row.a, row.b);
    await ctx.play(Write(row.a, { runTime: 1 }));
    await ctx.play(TransformMatchingTex(row.a, row.b, { extra: tags, runTime: 1.3 }));
    await ctx.play(Indicate(row.b, { scale: 1.08, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- 28 resolve
  beat('resolve', {
    learn: 'Back to the map. If Las Vegas were exactly between, the theorem says ${417 + 516}$ would be 923. It’s 933: Las Vegas is only nearly between.',
    teach: 'Back to the map.',
    ask: 'Is Las Vegas exactly between San Francisco and Santa Fe?',
    answer: 'Not exactly: if it were, the theorem says 417 + 516 would equal 923. It is nearly between, which is why the bent path is only 10 miles longer.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, TT.back);
    ctx.say();
    camNow(ctx, Object.assign({}, MAPBOX, { topPx: 20, botPx: 20 }));
    buildMap(ctx);
    const [sf, lv, sfe] = FIRST.map((id) => S.city[id].p);
    S.outline.set({ opacity: 0.25 });
    S.grey.forEach((d) => d.set({ opacity: 0.25 }));
    SECOND.forEach((id) => S.city[id].dot.set({ opacity: 0.2 }));
    S.compass.forEach((m) => m.set({ opacity: 0.3 }));
    FIRST.forEach((id) => S.city[id].dot.set({ r: 7.5 }));
    S.city.lv.lab.set({ dx: 0, dy: -24 * ctx.uiScale });
    S.city.sf.lab.set({ dx: -36 * ctx.uiScale, dy: 24 * ctx.uiScale });
    const shown = [S.outline, ...S.grey, ...Object.values(S.city).map((c) => c.dot), ...FIRST.map((id) => S.city[id].lab), ...S.compass];
    await ctx.play(AnimGroup([Create(S.outline, { runTime: 1.2 }), LaggedStart(shown.slice(1).map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.03 })]));
    const direct = dyn(trip([sf, sfe], K.direct, { width: 3 }));
    const via = dyn(trip([sf, lv, sfe], K.path, { width: 3, z: 9 }));
    await ctx.play(LaggedStart([Create(direct, { runTime: 1.2 }), Create(via, { runTime: 1.4 })], { lagRatio: 0.4 }));
    // the same "vs" as the rows of the two paths earlier, so no new sign is needed
    const row = dyn(line(ctx, `${go('417+516=933')}\\;\\;\\text{vs}\\;\\;${pk('923')}`, topRowY(ctx, 0), 24));
    await ctx.play(Write(row, { runTime: 1.2 }));
    // zoom toward Las Vegas: the gold path bends just above the straight pink one
    const zoom = Object.assign(ctx.narrow ? { x0: 8.6, x1: 12.4, y0: 1.2, y1: 2.3 } : { x0: 7.4, x1: 15.0, y0: 0.8, y1: 2.45 }, { topPx: 80, botPx: 60, ins: { top: TOPROWS(ctx) - 20 * ctx.uiScale } });
    const foot = (() => { const t = (lv[0] - sf[0]) / (sfe[0] - sf[0]); return [lv[0], sf[1] + t * (sfe[1] - sf[1])]; })();
    const gap = dyn(Line(lv, foot, { stroke: K.muted, width: 2, dash: '5 4', z: 7 }));
    const note = dyn(T('just off the line', foot, { space: 'world', dy: 26 * ctx.uiScale, size: ctx.narrow ? 13 : 15, color: K.muted }));
    await ctx.play(AnimGroup([cam(ctx, zoom, { runTime: 2.4 }), FadeOut(ctx.narrow ? [S.city.sfe.lab, S.city.sf.lab] : S.city.sfe.lab, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Create(gap, { runTime: 0.8 }), Write(note, { runTime: 0.8 })]));
  });

  // ---------------------------------------------------------------- 29 takeaway
  const KEEP = [
    ['“Between” is only for collinear points: points on one line.', null],
    ['Definition of betweenness (A, B, C collinear)', DEF],
    ['Betweenness of Points Theorem', `\\text{If }${DASH}\\text{, then }${go('AB+BC')}=${pk('AC')}`],
  ];
  beat('takeaway', {
    learn: 'Three things to keep: “between” needs collinear points, the definition by coordinates, and the theorem we proved.',
    teach: 'What to keep from this lesson.',
    ask: 'State the definition of betweenness and the Betweenness of Points Theorem.',
    answer: 'A-B-C iff a < b < c or a > b > c, for collinear points with coordinates a, b and c. If A-B-C, then AB + BC = AC.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tints(ctx);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 12 : 40) * ui, width = ctx.size.w - i.right - left - 12;
    const ind = (n ? 24 : 34) * ui, nameW = width - ind;
    const nameFs = n ? 15 : 20, lawFs = n ? 17 : 22;
    // each row: its name (which may wrap), then its formula just under the name's measured height; on a phone the formula
    // starts at the row's left edge, so it keeps a readable size
    const lawX = n ? left : left + ind, lawW = n ? width : nameW;
    const spec = KEEP.map(([nm, law]) => {
      const nameH = W.measure(nm, { size: nameFs * ui, width: nameW }).h;
      const px = law ? fitTex(law, ctx, lawFs, lawW) : 0;
      const lawH = law ? W.measure(law, { tex: true, size: px * ui }).h : 0;
      return { nm, law, nameH, px, lawGap: 8 * ui, h: nameH + (law ? 8 * ui + lawH : 0) };
    });
    const between = (n ? 36 : 26) * ui;
    const total = spec.reduce((t, r) => t + r.h, 0) + between * (spec.length - 1);
    let y = Math.max(i.top + 16 * ui, (i.top + ctx.size.h - i.bottom - total) / 2);
    const rows = spec.map((r, k) => {
      const y0 = y;
      y += r.h + between;
      return [
        dyn(T(`${k + 1}`, [left, y0], { align: 'left', valign: 'top', size: n ? 18 : 22, color: K.muted })),
        dyn(Text(r.nm, { space: 'hud', at: [left + ind, y0], align: 'left', valign: 'top', width: nameW, size: nameFs, color: K.text, z: 30 })),
        r.law ? dyn(M(r.law, [lawX, y0 + r.nameH + r.lawGap], { align: 'left', valign: 'top', size: r.px })) : null,
      ].filter(Boolean);
    });
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup(r.map((m) => Write(m, { runTime: 0.9 })))), { lagRatio: 0.6 }));
  });

  // ---------------------------------------------------------------- 30 teaser
  beat('teaser', {
    learn: 'Next: a picture a computer drew with nothing but straight strokes, each with two ends. What exactly is one of those strokes?',
    teach: 'Next: Line Segments.',
    ask: 'How would you describe one stroke in geometry words?',
    answer: 'Two points and all the points between them: a line segment.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx);
    ctx.say();
    ctx.frameNow([-0.8, -0.3, 11, 9.8], { pad: ctx.narrow ? 10 : 16 });
    const rows = NET.rows({ rows: ctx.narrow ? 30 : 38 });
    const strokes = rows.map((pts) => Poly(pts, { stroke: K.text, width: ctx.narrow ? 1 : 1.2, z: 3, join: 'miter', cap: 'butt' }));
    await ctx.play(LaggedStart(strokes.map((s) => Create(s, { runTime: 0.9 })), { lagRatio: 0.06 }));
  });

  root.LESSON = { title: 'Betweenness of Points', beats, tint: [] };
})(window);
