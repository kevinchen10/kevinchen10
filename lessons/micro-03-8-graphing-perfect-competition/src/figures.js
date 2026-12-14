// Drawings of "Graphing Perfect Competition" (window.FIG): the lesson's colors, the tomato farm's axes (through MICRO.axes, so no cost curve is
// hand-drawn) and our small sketches: a tractor, two wage tags, a roller coaster in snow, a few small farms and a grid of farms. Line art
// of ours: white outlines, short tags, no faces. World units, y up; every sketch sits in the graph's box (0, 0)-(10, 6).
(function (root) {
  const { Label, Text, Create, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Arc, Line, Poly, Shift } = E;
  const C = MICRO.COLORS;
  const K = {
    text: '#FFFFFF', muted: C.axis, guess: C.guess, truth: C.truth,
    p: C.p, mc: C.mc, atc: C.atc, avc: C.avc, fc: C.fc, afc: C.afc,
  };
  const FIG = { K, N: root.NUM };
  FIG.BOX = [[0, 0], [10, 6]];

  // ------------------------------------------------------------------ the firm's axes: 0-7.5 bushels, $0-$24 (x = 4Q/3, y = P/4 in world units)
  FIG.axes = (scene, id = 'ax') => MICRO.axes(scene, { id, box: [0, 0, 10, 6], q: [0, 7.5], c: [0, 24], qTicks: { every: 1, label: 1 }, cTicks: { every: 2, label: 1 },
    qTitle: 'Quantity of tomatoes (bushels)', cTitle: 'Price, cost per bushel ($)' });

  // ------------------------------------------------------------------ small helpers
  const stroke = (o = {}) => Object.assign({ stroke: K.text, width: 2, z: 4 }, o);
  const onStage = (list) => [...new Set([list].flat(Infinity))].filter((m) => m && m.scene);
  FIG.fade = (list, runTime = 0.5) => { const l = onStage(list); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };
  const tag = (s, at, color, size, o = {}) => Text(s, Object.assign({ at, size, color, z: 22 }, o));
  const box = (x0, y0, x1, y1, color, o = {}) => Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], Object.assign({ closed: true, stroke: color, width: 1.8, z: 6 }, o));
  const draw = (list, lag = 0.1) => LaggedStart(list.flat(Infinity).filter(Boolean).map((m) => (m.isLabel || m instanceof Label ? FadeIn(m, { runTime: 0.5 }) : Create(m, { runTime: 0.6 }))), { lagRatio: lag, runTime: 1.6 });

  // ------------------------------------------------------------------ the tractor, rented for the year (fixed cost), and the wages that go away
  FIG.tractor = (ctx) => {
    const sz = ctx.narrow ? 14 : 18;
    const body = Poly([[1.6, 1.5], [4.4, 1.5], [4.4, 2.6], [3.3, 2.6], [3.3, 3.5], [2.0, 3.5], [2.0, 2.6], [1.6, 2.6]], stroke({ closed: true, fill: K.text, fillOpacity: 0.06 }));
    const pipe = Line([4.1, 2.6], [4.1, 3.6], stroke());
    const rear = new Arc([2.3, 1.5], 0.75, 0, 360, stroke({ fill: '#000000', fillOpacity: 1 }));
    const front = new Arc([3.9, 1.35], 0.45, 0, 360, stroke({ fill: '#000000', fillOpacity: 1 }));
    const ground = Line([0.8, 0.75], [5.4, 0.75], stroke({ stroke: K.muted, width: 1.5, z: 3 }));
    const tagBox = box(0.9, 4.15, 5.3, 4.95, K.fc);
    const tagText = tag('rented for the year: $14', [3.1, 4.55], K.fc, sz);
    const note = tag('owed even at 0 bushels', [3.1, 0.3], K.muted, sz - 2);
    const A = { body, pipe, rear, front, ground, tagBox, tagText, note };
    A.mobs = [body, pipe, rear, front, ground, tagBox, tagText, note];
    A.show = () => Succession([LaggedStart([ground, body, pipe, rear, front].map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.2, runTime: 1.4 }),
      AnimGroup([Create(tagBox, { runTime: 0.6 }), FadeIn(tagText, { runTime: 0.6 })]), FadeIn(note, { runTime: 0.6 })]);
    A.region = () => [0.6, 0.1, 5.6, 5.1];
    return A;
  };
  // two lavender wage tags and a gray switch: "grow 0" flips it and the tags fade out
  FIG.wages = (ctx) => {
    const sz = ctx.narrow ? 14 : 18;
    const t1 = [box(5.9, 3.3, 9.6, 4.1, K.avc), tag('wages: planting', [7.75, 3.7], K.avc, sz)];
    const t2 = [box(5.9, 2.2, 9.6, 3.0, K.avc), tag('wages: picking', [7.75, 2.6], K.avc, sz)];
    const pill = Poly([[6.2, 0.95], [7.8, 0.95], [7.8, 1.55], [6.2, 1.55]], stroke({ closed: true, stroke: K.muted, width: 1.8 }));
    const knob = new Arc([6.5, 1.25], 0.22, 0, 360, stroke({ stroke: K.muted, fill: K.muted, fillOpacity: 1 }));
    const name = tag('grow 0', [8.7, 1.25], K.muted, sz);
    const A = { t1, t2, pill, knob, name };
    A.mobs = [...t1, ...t2, pill, knob, name];
    A.show = () => Succession([LaggedStart([...t1, ...t2].map((m) => (m instanceof Label ? FadeIn(m, { runTime: 0.5 }) : Create(m, { runTime: 0.6 }))), { lagRatio: 0.25, runTime: 1.6 }),
      AnimGroup([Create(pill, { runTime: 0.5 }), FadeIn(knob, { runTime: 0.4 }), FadeIn(name, { runTime: 0.4 })])]);
    A.flip = () => Succession([Shift(knob, [1.0, 0], { runTime: 0.5 }), FadeOut([...t1, ...t2].filter((m) => m.scene), { runTime: 0.7 })]);
    return A;
  };

  // ------------------------------------------------------------------ the amusement park: a roller coaster with a snowflake
  FIG.park = (ctx) => {
    const sz = ctx.narrow ? 14 : 18;
    const xs = [], pts = [];
    for (let i = 0; i <= 40; i++) { const x = 1.0 + i * 0.1475; xs.push(x); pts.push([x, 2.2 + 1.5 * Math.pow(Math.sin(((x - 1) / 5.9) * Math.PI * 1.5 + 0.3), 2) + 0.9 * Math.exp(-Math.pow((x - 4.2) / 1.0, 2))]); }
    const track = Poly(pts, stroke({ width: 2.5 }));
    const legs = [1.6, 2.8, 4.2, 5.3, 6.4].map((x) => { const p = pts.reduce((b, q) => (Math.abs(q[0] - x) < Math.abs(b[0] - x) ? q : b), pts[0]); return Line([p[0], 0.9], [p[0], p[1]], stroke({ stroke: K.muted, width: 1.5, z: 3 })); });
    const ground = Line([0.6, 0.9], [7.4, 0.9], stroke({ stroke: K.muted, width: 1.5, z: 3 }));
    const flake = [0, 60, 120].map((a) => { const r = 0.5, t = a * Math.PI / 180, cx = 8.6, cy = 4.7; return Line([cx - r * Math.cos(t), cy - r * Math.sin(t)], [cx + r * Math.cos(t), cy + r * Math.sin(t)], stroke({ stroke: K.muted })); });
    const wages = [box(1.2, 0.0, 4.6, 0.7, K.avc, { z: 6 }), tag('wages, power', [2.9, 0.35], K.avc, sz)];
    const winter = [tag('winter prices', [7.6, 0.35], K.p, sz)];
    const A = { track, legs, ground, flake, wages, winter };
    A.mobs = [track, ...legs, ground, ...flake, ...wages, ...winter];
    A.show = () => Succession([LaggedStart([ground, ...legs, track].map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2, runTime: 1.8 }),
      AnimGroup(flake.map((m) => Create(m, { runTime: 0.5 }))), draw(wages), draw(winter)]);
    return A;
  };

  // ------------------------------------------------------------------ three small farms in a row (their lower left corner at `at`), with a gray "same costs" tag
  FIG.farms = (ctx, at = [0.3, 0.5]) => {
    const sz = ctx.narrow ? 13 : 16;
    const one = (x, y) => [box(x, y, x + 0.9, y + 0.65, K.text, { z: 5 }), new Arc([x + 0.45, y + 0.95], 0.22, 0, 360, stroke({ z: 5 }))];
    const farms = [0, 1.15, 2.3].map((dx) => one(at[0] + dx, at[1]));
    const note = tag('same costs', ctx.narrow ? [at[0] + 2.0, at[1] + 1.65] : [at[0] + 1.6, at[1] + 1.75], K.muted, sz);
    const A = { farms, note };
    A.mobs = [...farms.flat(), note];
    A.show = () => Succession([LaggedStart(farms.map((f) => AnimGroup(f.map((m) => Create(m, { runTime: 0.6 })))), { lagRatio: 0.5, runTime: 1.8 }), FadeIn(note, { runTime: 0.5 })]);
    return A;
  };

  // ------------------------------------------------------------------ the confession: last lesson's two questions, the first one fixed
  FIG.confess = (ctx) => {
    const sz = ctx.narrow ? 15 : 19, nz = ctx.narrow ? 13 : 16;
    const c1 = [box(0.6, 3.6, 4.6, 4.7, K.text), tag('1. Grow at all?', [2.6, 4.15], K.text, sz)];
    const c2 = [box(5.4, 3.6, 9.4, 4.7, K.text), tag('2. How many?', [7.4, 4.15], K.text, sz)];
    const old = tag('profit?', [2.6, 2.7], K.muted, sz);
    const cross = Line([1.9, 2.45], [3.3, 2.95], stroke({ stroke: K.muted, width: 2, z: 23 }));
    const fresh = tag('cover AVC, not ATC', [2.6, 1.7], K.text, sz);
    const A = { c1, c2, old, cross, fresh };
    A.mobs = [...c1, ...c2, old, cross, fresh];
    A.show = () => Succession([LaggedStart([...c1, ...c2].map((m) => (m instanceof Label ? FadeIn(m, { runTime: 0.5 }) : Create(m, { runTime: 0.6 }))), { lagRatio: 0.2, runTime: 1.6 }), FadeIn(old, { runTime: 0.5 })]);
    A.fix = () => Succession([Create(cross, { runTime: 0.5 }), FadeIn(fresh, { runTime: 0.6 })]);
    return A;
  };

  // ------------------------------------------------------------------ a gray "already committed" stamp beside the tractor's tag
  FIG.stamp = (ctx) => {
    const sz = ctx.narrow ? 14 : 18;
    const b = box(6.1, 4.15, 9.3, 4.95, K.muted, { width: 2 });
    const t = tag('already committed', [7.7, 4.55], K.muted, sz);
    const A = { b, t, mobs: [b, t] };
    A.show = () => AnimGroup([Create(b, { runTime: 0.6 }), FadeIn(t, { runTime: 0.6 })]);
    return A;
  };

  // ------------------------------------------------------------------ the your-turn card: a business that loses $10,000 a year, fixed cost $15,000 a year
  FIG.ytCard = (ctx) => {
    const sz = ctx.narrow ? 15 : 22;
    const b = box(0.7, 2.2, 9.3, 4.4, K.text, { z: 5 });
    const a = tag('loses $10,000 a year', [5.0, 3.7], K.text, sz);
    const c = tag('fixed cost $15,000 a year', [5.0, 2.9], K.fc, sz);
    const A = { b, a, c, mobs: [b, a, c] };
    A.show = () => Succession([Create(b, { runTime: 0.7 }), FadeIn(a, { runTime: 0.5 }), FadeIn(c, { runTime: 0.5 })]);
    return A;
  };

  // ------------------------------------------------------------------ the teaser: a grid of 100 farms, each a small profit rectangle, and a gray "?"
  FIG.grid = (ctx) => {
    const sz = ctx.narrow ? 22 : 30, cells = [];
    const x0 = 2.4, y0 = 0.5, w = 0.5, h = 0.4;
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
      const x = x0 + c * 0.55, y = y0 + r * 0.5;
      cells.push(box(x, y, x + w, y + h, K.text, { z: 5, width: 1.2, fill: K.text, fillOpacity: 0.15 }));
    }
    const q = tag('?', [8.6, 3.0], K.muted, sz);
    const label = tag('100 farms', [5.0, 5.75], K.text, ctx.narrow ? 15 : 19);
    const A = { cells, q, label };
    A.mobs = [...cells, q, label];
    A.show = () => Succession([FadeIn(label, { runTime: 0.4 }), LaggedStart(cells.map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.05, runTime: 2.2 }), FadeIn(q, { runTime: 0.5 })]);
    A.region = () => [2.2, 0.3, 9.2, 6.0];
    return A;
  };

  root.FIG = FIG;
})(window);
