// Numbers and line art for "Long-Run Costs and Economies of Scale" (window.FIG; also loadable in Node for the numbers tests).
// Numbers: the two kitchens (fixed cost $108 with variable cost 12Q², fixed cost $216 with 6Q²), the long-run family (kitchen k
// has FC = 144 + 120k and VC = 120Q²/k + Q⁴/27, so ATC_k = (144 + 120k)/Q + 120Q/k + Q³/27 and the lowest ATC at each output,
// LRATC, is 144/Q + 240 + Q³/27), and the three setups of the your turn. Every curve comes from one MICRO.costs schedule.
// Art: simple outlines of our own (a kitchen, two cities, a doubled kitchen, a factory, an office, a car), white strokes for what
// the story uses and gray for scenery and notes. Quantity colors come from MICRO.COLORS: fixed cost periwinkle, variable cost
// lavender, every short-run ATC teal, LRATC white.
(function (root) {
  const MICRO = root.MICRO || (typeof require !== 'undefined' ? require('../../shared/src/micro.js') : null);
  const C = MICRO.COLORS;
  const K = { text: '#FFFFFF', gray: '#888888', fc: C.fc, vc: C.vc, atc: C.atc, guess: C.guess, truth: C.truth, lr: '#FFFFFF' };
  const F = { K };

  // ---------------------------------------------------------------- numbers
  const QS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  F.kit1 = () => MICRO.costs({ q: QS, fc: 108, vc: (q) => 12 * q * q });           // the $108 kitchen
  F.kit2 = () => MICRO.costs({ q: QS, fc: 216, vc: (q) => 6 * q * q });            // the $216 kitchen
  F.CROSS = Math.sqrt(18);                                                          // where ATC1 and ATC2 cross: 108/Q + 12Q = 216/Q + 6Q
  // the long-run family: kitchen k is the equipment that makes k cases a day as cheaply as possible
  const FQ = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const cache = new Map();
  F.kitchen = (k) => {
    if (!cache.has(k)) cache.set(k, MICRO.costs({ q: FQ, fc: 144 + 120 * k, vc: (q) => 120 * q * q / k + q ** 4 / 27, mc: (q) => 240 * q / k + 4 * q ** 3 / 27 }));
    return cache.get(k);
  };
  F.atc = (k) => (q) => (144 + 120 * k) / q + 120 * q / k + q ** 3 / 27;   // = F.kitchen(k).at('atc', q), cheap enough to run every frame
  F.lratc = (q) => 144 / q + 240 + q ** 3 / 27;
  // the window of the family's axes: no dollar numbers, a cost window that starts above $0 (the axes carry a break mark)
  F.FAM = { q: [0, 12], c: [260, 380] };
  // named points of the book's figure, as [cases, cost] (the cost is hidden: it is never on screen)
  F.PT = { A: [3, F.lratc(3)], B: [3, F.atc(6)(3)], C: [6, F.lratc(6)], X: [9, F.lratc(9)], Y: [9, F.atc(6)(9)] };
  // the three setups of the your turn: fixed cost and average variable cost (the same at every output)
  F.TURN = [{ id: 'c1', fc: 8000, avc: 1 }, { id: 'c2', fc: 12000, avc: 0.75 }, { id: 'c3', fc: 24000, avc: 0.25 }];
  F.turnAtc = (c, q) => MICRO.costs({ q: [1000, 12000, 22000, 30000], fc: c.fc, vc: (x) => c.avc * x }).at('atc', q);
  F.turnParts = (c, q) => ({ fc: c.fc / q, avc: c.avc });

  // ---------------------------------------------------------------- boxes (world units, y up)
  F.W = { box: [0, 0, 10, 6], axes: [0, 0, 10, 6] };

  // ---------------------------------------------------------------- art (browser only)
  const E = root.E;
  if (!E) { if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.FIG = F; return; }
  const { Poly, Arc, Text, Create, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Transform, Rotate, Shift } = E;
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };
  const line = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.text, width: 2, z: 4 }, o));
  const ring = (c, r, o = {}) => new Arc(c, r, 0, 360, Object.assign({ n: 40, stroke: K.text, width: 2, z: 4 }, o));
  const words = (s, at, o = {}) => Text(s, Object.assign({ at, size: 15, color: K.gray, z: 8 }, o));
  F.words = words; F.line = line; F.ring = ring;
  const showList = (list, runTime = 0.7, lag = 0.08) => (list.length ? LaggedStart(list.map((m) => Create(m, { runTime })), { lagRatio: lag }) : E.Wait(0.01));

  // a machine on the counter at (x, y), s the scale: a box with a dial and a spout
  F.machine = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text, dash = o.dash || null;
    const body = line([[x, y], [x + 1.3 * s, y], [x + 1.3 * s, y + 1.4 * s], [x, y + 1.4 * s]], { closed: true, stroke, dash });
    const dial = ring([x + 0.45 * s, y + 0.95 * s], 0.22 * s, { stroke, dash });
    const spout = line([[x + 0.8 * s, y + 0.5 * s], [x + 1.15 * s, y + 0.5 * s], [x + 1.15 * s, y + 0.15 * s]], { stroke, dash });
    return { mobs: [body, dial, spout], body, dial, spout, top: [x + 0.65 * s, y + 1.4 * s] };
  };
  // a worker standing at (x, y): head, body, arms, legs (outline only)
  F.worker = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text;
    const head = ring([x, y + 1.55 * s], 0.2 * s, { stroke });
    const body = line([[x, y + 1.35 * s], [x, y + 0.75 * s]], { stroke });
    const arms = line([[x - 0.3 * s, y + 1.05 * s], [x, y + 1.2 * s], [x + 0.3 * s, y + 1.05 * s]], { stroke });
    const legs = line([[x - 0.25 * s, y], [x, y + 0.75 * s], [x + 0.25 * s, y]], { stroke });
    return { mobs: [head, body, arms, legs], head, body, arms, legs };
  };
  // a pyramid of n small cases with its bottom-left corner at (x, y)
  F.cases = (x, y, s, n, o = {}) => {
    const b = 0.32 * s, out = [];
    let row = Math.max(1, Math.ceil((Math.sqrt(8 * n + 1) - 1) / 2)), left = n, r = 0;
    row = Math.min(row, 5);
    while (left > 0) {
      const k = Math.min(row - r, left);
      for (let i = 0; i < k; i++) out.push(line([[x + (i + 0.5 * r) * b, y + r * b], [x + (i + 0.5 * r + 1) * b, y + r * b], [x + (i + 0.5 * r + 1) * b, y + (r + 1) * b], [x + (i + 0.5 * r) * b, y + (r + 1) * b]], { closed: true, width: 1.6, stroke: o.stroke || K.text }));
      left -= k; r++;
    }
    return { mobs: out };
  };

  // the salsa kitchen of the opening: a counter, two machines, three workers and a stack of cases; the dashed third machine and a
  // worker that fades to gray come in with offer()
  F.kitchenSketch = (ctx) => {
    const fs = ctx.narrow ? 12 : 15, y = 1.2;
    const counter = line([[0.4, y], [9.6, y]], { stroke: K.gray });
    const m1 = F.machine(0.9, y), m2 = F.machine(2.5, y), m3 = F.machine(4.1, y, 1, { dash: '7 5' });
    const ws = [F.worker(7.2, y), F.worker(8.2, y), F.worker(9.2, y)];
    const cs = F.cases(5.9, y, 1, 3);
    const wide = ctx.narrow ? 74 : 132;
    const tagEq = words('equipment: $108 a day', [2.3, 3.55], { color: K.fc, size: fs, width: wide });
    const tagNew = words('$216 a day?', [ctx.narrow ? 5.1 : 4.75, ctx.narrow ? 4.8 : 3.55], { color: K.fc, size: fs, width: wide });
    const tagWages = words('wages', [8.2, 3.55], { color: K.vc, size: fs });
    const base = [counter, ...m1.mobs, ...m2.mobs, ...ws.flatMap((w) => w.mobs), ...cs.mobs];
    const K0 = { mobs: [], counter, m1, m2, m3, ws, cs, tagEq, tagNew, tagWages };
    K0.show = () => AnimGroup([showList(base, 0.7, 0.05), FadeIn([tagEq, tagWages], { runTime: 0.7 })]);
    // the offer: a dashed third machine slides in with its tag, and one worker's outline goes gray
    K0.offer = () => AnimGroup([Succession([FadeIn(m3.mobs, { runTime: 0.8, shift: [-0.8, 0] }), FadeIn(tagNew, { runTime: 0.5 })]), Transform(ws[2].mobs, { stroke: K.gray }, { runTime: 0.8 })]);
    K0.all = () => [...base, ...m3.mobs, tagEq, tagNew, tagWages];
    K0.mobs = K0.all();
    K0.parts = { machines: [m1, m2, m3] };
    return K0;
  };
  // gray padlocks over the machines and a clock that turns; the locks open and fade
  F.padlock = (x, y, s = 0.45) => {
    const body = line([[x - s / 2, y], [x + s / 2, y], [x + s / 2, y + 0.75 * s], [x - s / 2, y + 0.75 * s]], { closed: true, stroke: K.gray, width: 2.2, z: 9 });
    const shackle = new Arc([x, y + 0.75 * s], s * 0.32, 0, 180, { n: 20, stroke: K.gray, width: 2.2, z: 9 });
    return { mobs: [body, shackle], body, shackle };
  };
  F.clock = (x, y, r = 0.5) => {
    const face = ring([x, y], r, { stroke: K.gray, width: 2.2, z: 9 });
    const h1 = line([[x, y], [x, y + 0.7 * r]], { stroke: K.gray, width: 2.5, z: 9 });
    const h2 = line([[x, y], [x + 0.5 * r, y]], { stroke: K.gray, width: 2, z: 9 });
    return { mobs: [face, h1, h2], face, h1, h2, at: [x, y] };
  };

  // two cities: a skyline each, its name, and the same thin layer of snow on the ground
  F.cities = (ctx) => {
    const fs = ctx.narrow ? 12 : 16;
    const skyline = (x0, hs) => {
      const pts = [[x0, 1.4]];
      let x = x0;
      for (const h of hs) { pts.push([x, 1.4 + h], [x + 0.55, 1.4 + h], [x + 0.55, 1.4]); x += 0.55; }
      return line(pts, { stroke: K.text });
    };
    const w = skyline(0.6, [1.2, 2.2, 1.6, 2.6, 1.4]), c = skyline(6.0, [1.8, 3, 2.2, 3.6, 2.4]);
    const ground = line([[0.3, 1.4], [4.7, 1.4]], { stroke: K.gray }), ground2 = line([[5.7, 1.4], [9.7, 1.4]], { stroke: K.gray });
    const snow1 = line([[0.3, 1.52], [4.7, 1.52]], { stroke: K.text, width: 3, dash: '2 7', z: 5 }), snow2 = line([[5.7, 1.52], [9.7, 1.52]], { stroke: K.text, width: 3, dash: '2 7', z: 5 });
    const nW = words('Washington, D.C.', [2.5, 4.4], { color: K.text, size: fs }), nC = words('Chicago', [7.7, 5.5], { color: K.text, size: fs });
    const R = { mobs: [w, c, ground, ground2, snow1, snow2, nW, nC] };
    R.show = () => AnimGroup([showList([w, c, ground, ground2], 0.9, 0.1), Succession([E.Wait(0.5), showList([snow1, snow2], 0.7, 0.2)]), FadeIn([nW, nC], { runTime: 0.8 })]);
    // plows: one under Washington, six under Chicago, each city's fixed cost bar under them
    const plow = (x, y) => [line([[x, y], [x + 0.5, y], [x + 0.5, y + 0.28], [x + 0.18, y + 0.28], [x + 0.18, y + 0.42], [x, y + 0.42]], { closed: true, width: 1.8 }), line([[x - 0.1, y + 0.1], [x - 0.1, y + 0.42]], { width: 1.8, stroke: K.fc })];
    const p1 = plow(2.2, 0.55), p2 = [0, 1, 2, 3, 4, 5].flatMap((i) => plow(6.0 + 0.62 * i, 0.55));
    const b1 = line([[2.1, 0.3], [2.8, 0.3]], { stroke: K.fc, width: 3 }), b2 = line([[5.9, 0.3], [9.8, 0.3]], { stroke: K.fc, width: 3 });
    const t1 = words('fixed cost', [2.45, -0.05], { color: K.fc, size: fs }), t2 = words('fixed cost', [7.85, -0.05], { color: K.fc, size: fs });
    R.plows = { mobs: [...p1, ...p2, b1, b2, t1, t2] };
    R.reveal = () => AnimGroup([LaggedStart([...p1, ...p2].map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.06 }), Succession([E.Wait(0.5), AnimGroup([Create(b1, { runTime: 0.6 }), Create(b2, { runTime: 0.9 })]), FadeIn([t1, t2], { runTime: 0.5 })])]);
    return R;
  };

  // a kitchen drawn small, as one unit of "inputs": two machines and three workers (2.9 wide at s = 1); `copies` of it side by side
  F.unit = (x, y, s, o = {}) => {
    const mobs = [], pitch = 3.2 * s, n = o.copies || 1;
    for (let k = 0; k < n; k++) {
      const gx = x + k * pitch;
      for (const dx of [0, 0.82]) mobs.push(...F.machine(gx + dx * s, y, 0.5 * s).mobs);
      for (const dx of [1.85, 2.25, 2.65]) mobs.push(...F.worker(gx + dx * s, y, 0.5 * s).mobs);
    }
    return { mobs, width: pitch * n - 0.3 * s };
  };
  // the doubling picture: one kitchen and its output above, two kitchens (every input doubled) and their output below
  F.doubling = (ctx) => {
    const fs = ctx.narrow ? 12 : 15, y1 = 3.7, y2 = 1.3;
    const base1 = line([[0.3, y1], [9.7, y1]], { stroke: K.gray }), base2 = line([[0.3, y2], [9.7, y2]], { stroke: K.gray });
    const one = F.unit(0.8, y1, 1), out1 = F.cases(0.8 + one.width + 0.4, y1, 1.2, 6);
    const two = F.unit(0.8, y2, 1, { copies: 2 }), out2 = F.cases(0.8 + two.width + 0.4, y2, 1.0, 14);
    const lab1 = words('6 cases', ctx.narrow ? [6.3, y1 + 0.35] : [0.8 + one.width + 1.0, y1 - 0.4], { size: fs, color: K.text }), lab2 = words('14 cases', [0.8 + two.width + 1.2, y2 - 0.4], { size: fs, color: K.text });
    const x2 = words('× 2 inputs', [3.0, 2.75], { size: fs }), more = words('more than × 2 output', [7.6, ctx.narrow ? 3.2 : 3.1], { size: fs });
    const R = { mobs: [base1, base2, ...one.mobs, ...out1.mobs, ...two.mobs, ...out2.mobs, lab1, lab2, x2, more] };
    R.first = () => AnimGroup([showList([base1, ...one.mobs], 0.6, 0.03), Succession([E.Wait(0.4), FadeIn([...out1.mobs, lab1], { runTime: 0.6 })])]);
    R.second = () => Succession([AnimGroup([showList([base2, ...two.mobs], 0.6, 0.02), FadeIn([x2], { runTime: 0.5 })]), FadeIn([...out2.mobs, lab2], { runTime: 0.6 }), FadeIn([more], { runTime: 0.5 })]);
    R.all = () => R.mobs;
    return R;
  };

  // why economies: workers who each keep to one task, and a huge plant with its setup cost
  F.economies = (ctx) => {
    const fs = ctx.narrow ? 12 : 15, y = 1.4;
    const floor = line([[0.3, y], [9.7, y]], { stroke: K.gray });
    const wx = [0.9, 2.3, 3.7], ws = wx.map((x) => F.worker(x, y, 1));
    const chips = ['cut', 'mix', 'pack'].map((t, i) => words(t, [wx[i], 3.55], { size: fs, color: K.text }));
    const ties = wx.map((x) => line([[x, 3.2], [x, 3.0]], { stroke: K.gray, width: 1.6 }));
    const f0 = 5.6;
    const plant = line([[f0, y], [f0, 3.4], [f0 + 0.9, 3.9], [f0 + 0.9, 3.4], [f0 + 1.8, 3.9], [f0 + 1.8, 3.4], [f0 + 2.7, 3.9], [f0 + 2.7, y]], { closed: false, stroke: K.text });
    const stack = line([[f0 + 3.1, y], [f0 + 3.1, 4.6], [f0 + 3.45, 4.6], [f0 + 3.45, y]], { stroke: K.text });
    const tag = words('huge setup cost', [f0 + 1.4, 4.9], { size: fs, color: K.fc });
    const eg = words('car plants, power stations, oil refineries', [f0 + 1.5, 0.75], { size: fs - 1, color: K.gray, width: ctx.narrow ? 150 : 250 });
    const R = { mobs: [floor, ...ws.flatMap((w) => w.mobs), ...chips, plant, stack, tag, eg] };
    R.first = () => AnimGroup([showList([floor, ...ws.flatMap((w) => w.mobs)], 0.6, 0.04), FadeIn(chips, { runTime: 0.7 })]);
    R.second = () => Succession([showList([plant, stack], 0.9, 0.2), FadeIn([tag], { runTime: 0.5 }), FadeIn([eg], { runTime: 0.6 })]);
    return R;
  };
  // why diseconomies: one manager and three teams that grow into many, and the lines between them tangle
  F.office = (ctx) => {
    const fs = ctx.narrow ? 12 : 15;
    const mgr = [ring([5, 5.0], 0.25, { stroke: K.text }), line([[5, 4.75], [5, 4.2]])];
    const teamAt = (i, n) => [1.0 + (8.0 / Math.max(1, n - 1)) * i, 2.4];
    const teams = (n) => Array.from({ length: n }, (_, i) => ring(teamAt(i, n), 0.3, { stroke: K.text }));
    const ties = (n) => Array.from({ length: n }, (_, i) => line([[5, 4.2], [teamAt(i, n)[0], 2.7]], { stroke: K.text, width: 1.6 }));
    const few = { teams: teams(3), ties: ties(3) }, many = { teams: teams(8), ties: ties(8) };
    // the extra cross-links that tangle: teams talking to teams
    const arc = (a, b) => { const x0 = teamAt(a, 8)[0], x1 = teamAt(b, 8)[0], h = 0.35 + 0.16 * Math.abs(a - b), pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push([x0 + (x1 - x0) * t, 2.7 + 4 * h * t * (1 - t)]); } return line(pts, { stroke: K.gray, width: 1.4, dash: '4 4' }); };
    const tangle = [[0, 5], [1, 7], [2, 4], [3, 6], [0, 3], [2, 7], [1, 5]].map(([a, b]) => arc(a, b));
    const tag = words('slower, costlier', [5, 0.8], { size: fs, color: K.gray });
    const R = { mobs: [...mgr, ...few.teams, ...few.ties, ...many.teams, ...many.ties, ...tangle, tag], mgr, few, many, tangle, tag };
    R.first = () => showList([...mgr, ...few.teams, ...few.ties], 0.6, 0.05);
    R.grow = () => Succession([AnimGroup([F.fade([...few.teams, ...few.ties], 0.4)]), AnimGroup([showList([...many.teams, ...many.ties], 0.5, 0.04)]), showList(tangle, 0.4, 0.1), FadeIn([tag], { runTime: 0.5 })]);
    return R;
  };

  // the car of the brake story: a body and two wheels; the second car is a plain copy beside it
  F.car = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text;
    const body = line([[x, y + 0.5 * s], [x, y + 1.0 * s], [x + 0.6 * s, y + 1.05 * s], [x + 1.0 * s, y + 1.6 * s], [x + 2.1 * s, y + 1.6 * s], [x + 2.6 * s, y + 1.05 * s], [x + 3.4 * s, y + 1.0 * s], [x + 3.4 * s, y + 0.5 * s], [x, y + 0.5 * s]], { stroke, closed: false });
    const w1 = ring([x + 0.8 * s, y + 0.5 * s], 0.34 * s, { stroke }), w2 = ring([x + 2.6 * s, y + 0.5 * s], 0.34 * s, { stroke });
    const win = line([[x + 1.25 * s, y + 1.05 * s], [x + 1.45 * s, y + 1.45 * s], [x + 2.05 * s, y + 1.45 * s], [x + 2.3 * s, y + 1.05 * s], [x + 1.25 * s, y + 1.05 * s]], { stroke, width: 1.6 });
    return { mobs: [body, w1, w2, win], wheel: [x + 0.8 * s, y + 0.5 * s] };
  };

  // a horizontal gray brace over a range of the quantity axis (data units), at world height y: the book's two labeled ranges
  F.span = (ax, q0, q1, y, text, o = {}) => {
    const x0 = ax.w([q0, 0])[0], x1 = ax.w([q1, 0])[0], d = o.d ?? 0.22;
    const m = (x0 + x1) / 2;
    const br = line([[x0 + 0.06, y - d], [x0 + 0.06, y], [m - 0.12, y], [m, y + 0.14], [m + 0.12, y], [x1 - 0.06, y], [x1 - 0.06, y - d]], { stroke: K.gray, width: 2, z: 6 });
    const lab = words(text, [o.at === undefined ? m : ax.w([o.at, 0])[0], y + (o.below ? -0.65 : 0.55)], { color: K.text, size: o.size || 16, z: 8 });
    return { mobs: [br, lab], br, lab, show: () => AnimGroup([Create(br, { runTime: 0.8 }), Succession([E.Wait(0.4), FadeIn(lab, { runTime: 0.6 })])]) };
  };

  // a gray arrow from p to q (world points) with an open head
  F.arrow = (p, q, o = {}) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = o.head ?? 0.2, c = Math.cos(0.5), sn = Math.sin(0.5);
    const rot = (sg) => [q[0] - h * (ux * c - sg * uy * sn), q[1] - h * (uy * c + sg * ux * sn)];
    const shaft = line([p, q], { stroke: o.color || K.gray, width: o.width || 2, z: 6 });
    const head = line([rot(1), q, rot(-1)], { stroke: o.color || K.gray, width: o.width || 2, z: 6 });
    return { mobs: [shaft, head], show: (rt = 0.7) => AnimGroup([Create(shaft, { runTime: rt }), Succession([E.Wait(rt * 0.6), Create(head, { runTime: rt * 0.4 })])]) };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.FIG = F;
  void Rotate; void Shift;
})(typeof window !== 'undefined' ? window : globalThis);
