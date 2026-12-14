// Numbers and line art for "Introduction to Market Structure" (window.FIG; also loadable in Node for the numbers tests).
// Numbers: the concentration ratios (four firms 25, 20, 15, 10; the next four 9, 8, 6, 2) and the HHI (shares 60, 25, 15), the keys of
// the two sorts and the grid's cells. There is no cost graph in this lesson.
// Art: simple outlines of our own (farms, colas, sacks, mines, planes, a food court, racks) and the grid of market types. White
// strokes for what the story uses, gray for scenery, notes and "?" cells; the market price is pink and a fixed cost periwinkle.
// The four market types are white (a palette color would be a second use of a cost or price color).
(function (root) {
  const MICRO = root.MICRO || (typeof require !== 'undefined' ? require('../../shared/src/micro.js') : null);
  const C = MICRO.COLORS;
  const K = { text: '#FFFFFF', gray: '#888888', p: C.p, fc: C.fc, guess: C.guess, truth: C.truth };
  const F = { K };

  // ---------------------------------------------------------------- numbers
  F.TOP4 = [25, 20, 15, 10];                       // shares of the four biggest firms, in percent
  F.NEXT4 = [9, 8, 6, 2];                          // the next four
  F.cr = (shares, n) => shares.slice(0, n).reduce((a, b) => a + b, 0);
  F.CR4 = F.cr(F.TOP4, 4);                         // 70
  F.CR8 = F.cr([...F.TOP4, ...F.NEXT4], 8);        // 95
  F.HHI_SHARES = [60, 25, 15];
  F.squares = (shares) => shares.map((s) => s * s);
  F.hhi = (shares) => F.squares(shares).reduce((a, b) => a + b, 0);   // 4,450
  F.HHI = F.hhi(F.HHI_SHARES);
  // the sorts: each card's bin
  F.SORT1_KEY = { wheat: 'many', gas: 'one', route: 'few', food: 'many', cereal: 'few', drug: 'one' };
  F.SORT2_KEY = { wheat2: 'same', tomato: 'same', food2: 'diff', station: 'diff', hotel: 'diff' };
  // the grid: rows are the number of sellers, columns the kind of product
  F.CELLS = { one_same: 'Monopoly', one_diff: 'not applicable', few_same: 'Oligopoly', few_diff: 'Oligopoly', many_same: 'Perfect competition', many_diff: 'Monopolistic competition' };
  F.W = { box: [0, 0, 10, 6] };

  // ---------------------------------------------------------------- art (browser only)
  const E = root.E;
  if (!E) { if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.FIG = F; return; }
  const { Poly, Arc, Text, Create, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Shift } = E;
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };
  const line = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.text, width: 2, z: 4 }, o));
  const ring = (c, r, o = {}) => new Arc(c, r, 0, 360, Object.assign({ n: 32, stroke: K.text, width: 2, z: 4 }, o));
  const box = (x0, y0, x1, y1, o = {}) => line([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], Object.assign({ closed: true }, o));
  const words = (s, at, o = {}) => Text(s, Object.assign({ at, size: 14, color: K.gray, z: 8 }, o));
  // lines of text stacked around a point (each line its own label, so no width in pixels is needed)
  const multi = (lines, at, o = {}) => {
    const size = o.size || 14, n = lines.length;
    return lines.map((s, i) => words(s, at, Object.assign({}, o, { dy: (i - (n - 1) / 2) * size * 1.3 })));
  };
  const showList = (list, runTime = 0.7, lag = 0.08) => (list.length ? LaggedStart(list.map((m) => Create(m, { runTime })), { lagRatio: lag }) : E.Wait(0.01));
  const fadeList = (list, runTime = 0.6, lag = 0.06) => (list.length ? LaggedStart(list.map((m) => FadeIn(m, { runTime })), { lagRatio: lag }) : E.Wait(0.01));
  const fs = (ctx, wide = 14, narrow = 11) => (ctx.narrow ? narrow : wide);
  F.words = words; F.line = line; F.ring = ring; F.box = box; F.multi = multi; F.showList = showList; F.fadeList = fadeList;

  // a gray arrow from p to q (world points) with an open head
  F.arrow = (p, q, o = {}) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = o.head ?? 0.2, c = Math.cos(0.5), sn = Math.sin(0.5);
    const rot = (sg) => [q[0] - h * (ux * c - sg * uy * sn), q[1] - h * (uy * c + sg * ux * sn)];
    const shaft = line([p, q], { stroke: o.color || K.gray, width: o.width || 2, z: 6 });
    const head = line([rot(1), q, rot(-1)], { stroke: o.color || K.gray, width: o.width || 2, z: 6 });
    return { mobs: [shaft, head], show: (rt = 0.7) => AnimGroup([Create(shaft, { runTime: rt }), Succession([E.Wait(rt * 0.6), Create(head, { runTime: rt * 0.4 })])]) };
  };

  // ---------------------------------------------------------------- small drawings (each takes a corner and a scale)
  // a tomato plot: a field with rows of plants
  F.plot = (x, y, w, h, o = {}) => {
    const stroke = o.stroke || K.text, mobs = [box(x, y, x + w, y + h, { stroke })];
    const rows = o.rows || 4, cols = o.cols || Math.max(3, Math.round(w / 0.4));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) mobs.push(ring([x + w * (c + 0.5) / cols, y + h * (r + 0.5) / rows], Math.min(w / cols, h / rows) * 0.2, { stroke, width: 1.6 }));
    return { mobs };
  };
  F.house = (x, y, s = 1, o = {}) => line([[x, y], [x, y + 0.6 * s], [x + 0.45 * s, y + 0.95 * s], [x + 0.9 * s, y + 0.6 * s], [x + 0.9 * s, y], [x, y]], { stroke: o.stroke || K.text, width: 1.8, dash: o.dash || null });
  F.store = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text;
    return { mobs: [box(x, y, x + 1.6 * s, y + 0.9 * s, { stroke, width: 1.8 }), line([[x - 0.1 * s, y + 0.9 * s], [x + 1.7 * s, y + 0.9 * s], [x + 1.5 * s, y + 1.2 * s], [x + 0.1 * s, y + 1.2 * s]], { closed: true, stroke, width: 1.8 }),
      box(x + 0.65 * s, y, x + 1.0 * s, y + 0.55 * s, { stroke, width: 1.6 })] };
  };
  F.can = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text;
    return { mobs: [box(x, y, x + 0.6 * s, y + 1.1 * s, { stroke }), line([[x, y + 1.1 * s], [x + 0.3 * s, y + 1.22 * s], [x + 0.6 * s, y + 1.1 * s]], { stroke, width: 1.6 }), line([[x + 0.1 * s, y + 0.35 * s], [x + 0.5 * s, y + 0.35 * s]], { stroke, width: 1.4 }), line([[x + 0.1 * s, y + 0.7 * s], [x + 0.5 * s, y + 0.7 * s]], { stroke, width: 1.4 })] };
  };
  F.sack = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text;
    return { mobs: [line([[x + 0.15 * s, y], [x, y + 0.2 * s], [x + 0.05 * s, y + 0.85 * s], [x + 0.25 * s, y + 1.0 * s], [x + 0.55 * s, y + 1.0 * s], [x + 0.75 * s, y + 0.85 * s], [x + 0.8 * s, y + 0.2 * s], [x + 0.65 * s, y], [x + 0.15 * s, y]], { stroke }), line([[x + 0.25 * s, y + 1.0 * s], [x + 0.2 * s, y + 1.2 * s], [x + 0.6 * s, y + 1.2 * s], [x + 0.55 * s, y + 1.0 * s]], { stroke, width: 1.6 })] };
  };
  F.cerealBox = (x, y, w, h, o = {}) => ({ mobs: [box(x, y, x + w, y + h, { stroke: o.stroke || K.text }), line([[x + w * 0.15, y + h * 0.7], [x + w * 0.85, y + h * 0.7]], { stroke: o.stroke || K.text, width: 1.4 }), ring([x + w / 2, y + h * 0.38], Math.min(w, h) * 0.18, { stroke: o.stroke || K.text, width: 1.4 })] });
  F.plane = (x, y, s = 1, o = {}) => {
    const stroke = o.stroke || K.text, pt = (a, b) => [x + a * s, y + b * s];
    return { mobs: [line([pt(0, 0), pt(0.5, 0.14), pt(1.5, 0.14), pt(1.75, 0.04), pt(1.75, -0.04), pt(1.5, -0.14), pt(0.5, -0.14)], { closed: true, stroke, width: 1.8 }),
      line([pt(0.7, 0.14), pt(0.5, 0.75), pt(0.95, 0.75), pt(1.2, 0.14)], { stroke, width: 1.6 }), line([pt(0.7, -0.14), pt(0.5, -0.75), pt(0.95, -0.75), pt(1.2, -0.14)], { stroke, width: 1.6 }),
      line([pt(1.5, 0.14), pt(1.6, 0.42), pt(1.75, 0.42), pt(1.75, 0.1)], { stroke, width: 1.6 })] };
  };
  F.banana = (x, y, s = 1, o = {}) => new Arc([x, y], 0.7 * s, 200, 340, Object.assign({ n: 24, stroke: K.text, width: 3, z: 4 }, o));
  F.rack = (x, y, w, o = {}) => {
    const stroke = o.stroke || K.text, mobs = [line([[x, y + 1.7], [x + w, y + 1.7]], { stroke, width: 2.4 }), line([[x + 0.1, y], [x + 0.1, y + 1.7]], { stroke, width: 2 }), line([[x + w - 0.1, y], [x + w - 0.1, y + 1.7]], { stroke, width: 2 })];
    const n = 3;
    for (let i = 0; i < n; i++) {
      const cx = x + w * (i + 1) / (n + 1);
      mobs.push(line([[cx, y + 1.7], [cx - 0.18, y + 1.2], [cx + 0.18, y + 1.2], [cx, y + 1.7]], { stroke, width: 1.6, dash: o.dash || null }));
      mobs.push(line([[cx - 0.18, y + 1.2], [cx - 0.18, y + 0.85], [cx + 0.18, y + 0.85], [cx + 0.18, y + 1.2]], { stroke, width: 1.6, dash: o.dash || null }));
    }
    return { mobs };
  };
  const person = (x, y, s = 1, o = {}) => [ring([x, y + 0.34 * s], 0.1 * s, { stroke: o.stroke || K.text, width: 1.5 }), line([[x, y + 0.24 * s], [x, y]], { stroke: o.stroke || K.text, width: 1.5 })];

  // ================================================================== the neighboring farms (hook)
  F.farms = (ctx) => {
    const f = fs(ctx);
    const a = F.plot(0.5, 0.7, 2.9, 2.4, { rows: 3, cols: 6 }), b = F.plot(4.0, 0.7, 2.9, 2.4, { rows: 3, cols: 6 });
    const fence = line([[3.7, 0.5], [3.7, 3.3]], { stroke: K.gray, dash: '6 5', width: 2 });
    const st = F.store(7.9, 1.0, 1.2);
    const crates = [[1.2, 3.35], [2.3, 3.35], [4.7, 3.35], [5.8, 3.35]].map(([x, y]) => box(x, y, x + 0.4, y + 0.4, { stroke: K.text, width: 1.6 }));
    const belt = line([[1.7, 3.95], [8.7, 3.95], [8.7, 3.3]], { stroke: K.gray, width: 2 });
    const ties = [line([[1.7, 3.75], [1.7, 3.95]], { stroke: K.gray, width: 2 }), line([[5.2, 3.75], [5.2, 3.95]], { stroke: K.gray, width: 2 })];
    const tag = words('grocery chain', [8.7, 0.55], { color: K.text, size: f });
    const nA = words('farm', [2.0, 0.28], { size: f }), nB = words('farm', [5.5, 0.28], { size: f });
    const mobs = [...a.mobs, ...b.mobs, fence, ...st.mobs, ...crates, belt, ...ties, tag, nA, nB];
    return { mobs, show: () => AnimGroup([showList([...a.mobs, ...b.mobs, fence, ...st.mobs], 0.7, 0.012), Succession([E.Wait(0.5), showList([...crates, ...ties, belt], 0.5, 0.1)]), FadeIn([tag, nA, nB], { runTime: 0.8 })]) };
  };

  // ================================================================== four kinds of market, as cards
  F.cards = (ctx) => {
    if (ctx.narrow) return F.cardsNarrow(ctx);
    const f = fs(ctx, 13, 10.5), y0 = 1.2, y1 = 4.7, xs = [0.1, 2.6, 5.1, 7.6], w = 2.3;
    const frames = xs.map((x) => box(x, y0, x + w, y1, { stroke: K.gray, width: 2 }));
    // 1 the farms, small
    const p1 = F.plot(0.3, 2.6, 0.85, 0.9, { rows: 2, cols: 3, stroke: K.text }), p2 = F.plot(1.3, 2.6, 0.85, 0.9, { rows: 2, cols: 3, stroke: K.text });
    // 2 a crowd of stalls
    const stalls = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) stalls.push(box(2.8 + c * 0.5, 2.3 + r * 0.45, 3.05 + c * 0.5, 2.6 + r * 0.45, { stroke: K.text, width: 1.4 }));
    // 3 two shops with a handshake line
    const s1 = F.store(5.3, 2.5, 0.55), s2 = F.store(6.5, 2.5, 0.55);
    const hand = line([[6.2, 2.85], [6.5, 2.85]], { stroke: K.gray, width: 3 });
    // 4 one gas tower
    const tower = [line([[8.55, 2.2], [8.65, 3.9], [8.95, 3.9], [9.05, 2.2], [8.55, 2.2]], { stroke: K.text }), ring([8.8, 4.1], 0.18, { stroke: K.text })];
    const tags = [multi(['tomato', 'growers'], [1.25, 1.85], { size: f }), multi(['fierce', 'rivals'], [3.75, 1.85], { size: f }), multi(['rivals', 'holding back'], [6.25, 1.85], { size: f }), multi(['one', 'seller'], [8.75, 1.85], { size: f })];
    const parts = [[...p1.mobs, ...p2.mobs], stalls, [...s1.mobs, ...s2.mobs, hand], tower];
    const R = { mobs: [...frames, ...parts.flat(), ...tags.flat()], frames, parts, tags };
    R.show = () => LaggedStart([0, 1, 2, 3].map((i) => AnimGroup([Create(frames[i], { runTime: 0.7 }), showList(parts[i], 0.6, 0.03), FadeIn(tags[i], { runTime: 0.7 })])), { lagRatio: 0.35 });
    return R;
  };

  // the same four cards in two rows of two on a phone: each sketch twice as big, its name below the drawing, inside the frame
  F.cardsNarrow = (ctx) => {
    const f = 10.5, w = 4.7, h = 3.6, xs = [0.1, 5.2], ys = [4.3, 0.3];
    const at = (i) => [xs[i % 2], ys[Math.floor(i / 2)]];
    const frames = [0, 1, 2, 3].map((i) => { const [x, y] = at(i); return box(x, y, x + w, y + h, { stroke: K.gray, width: 2 }); });
    const [a0, a1] = [at(0), at(1)], [b0, b1] = [at(2), at(3)];
    const p1 = F.plot(a0[0] + 0.45, a0[1] + 1.7, 1.7, 1.5, { rows: 2, cols: 3 }), p2 = F.plot(a0[0] + 2.55, a0[1] + 1.7, 1.7, 1.5, { rows: 2, cols: 3 });
    const stalls = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) stalls.push(box(a1[0] + 0.7 + c * 0.85, a1[1] + 1.7 + r * 0.6, a1[0] + 1.2 + c * 0.85, a1[1] + 2.1 + r * 0.6, { stroke: K.text, width: 1.4 }));
    const s1 = F.store(b0[0] + 0.4, b0[1] + 1.8, 1.0), s2 = F.store(b0[0] + 2.7, b0[1] + 1.8, 1.0);
    const hand = line([[b0[0] + 2.05, b0[1] + 2.25], [b0[0] + 2.65, b0[1] + 2.25]], { stroke: K.gray, width: 3 });
    const cx = b1[0] + w / 2;
    const tower = [line([[cx - 0.3, b1[1] + 1.6], [cx - 0.2, b1[1] + 3.0], [cx + 0.2, b1[1] + 3.0], [cx + 0.3, b1[1] + 1.6], [cx - 0.3, b1[1] + 1.6]], { stroke: K.text }), ring([cx, b1[1] + 3.2], 0.17, { stroke: K.text })];
    const names = [['tomato', 'growers'], ['fierce', 'rivals'], ['rivals', 'holding back'], ['one', 'seller']];
    const tags = names.map((n, i) => { const [x, y] = at(i); return multi(n, [x + w / 2, y + 0.75], { size: f }); });
    const parts = [[...p1.mobs, ...p2.mobs], stalls, [...s1.mobs, ...s2.mobs, hand], tower];
    const R = { mobs: [...frames, ...parts.flat(), ...tags.flat()], frames, parts, tags, box: [0, 0.1, 10, 8.1] };
    R.show = () => LaggedStart([0, 1, 2, 3].map((i) => AnimGroup([Create(frames[i], { runTime: 0.7 }), showList(parts[i], 0.6, 0.03), FadeIn(tags[i], { runTime: 0.7 })])), { lagRatio: 0.35 });
    return R;
  };

  // ================================================================== the two sorting questions
  F.questions = (ctx) => {
    if (ctx.narrow) {   // one above the other, so each question and its choices have the whole width
      const fa = box(0.3, 3.4, 9.7, 6.3, { stroke: K.gray, width: 2.5 }), fb = box(0.3, 0.2, 9.7, 3.1, { stroke: K.gray, width: 2.5 });
      const ta = multi(['How many', 'sellers?'], [5, 5.0], { color: K.text, size: 15 }), tb = multi(['Are the products', 'identical or differentiated?'], [5, 1.8], { color: K.text, size: 15 });
      const sa = words('one · a few · many', [5, 3.85], { size: 11 }), sb = words('the same · or different', [5, 0.65], { size: 11 });
      const R = { mobs: [fa, fb, ...ta, ...tb, sa, sb], box: [0, 0.1, 10, 6.4] };
      R.show = () => LaggedStart([AnimGroup([Create(fa, { runTime: 0.7 }), FadeIn([...ta, sa], { runTime: 0.8 })]), AnimGroup([Create(fb, { runTime: 0.7 }), FadeIn([...tb, sb], { runTime: 0.8 })])], { lagRatio: 0.45 });
      return R;
    }
    const f = fs(ctx, 17, 13), s = fs(ctx, 14, 11);
    const fa = box(0.3, 1.5, 4.7, 4.4, { stroke: K.gray, width: 2.5 }), fb = box(5.3, 1.5, 9.7, 4.4, { stroke: K.gray, width: 2.5 });
    const ta = multi(['How many', 'sellers?'], [2.5, 3.45], { color: K.text, size: f }), tb = multi(['Are the products', 'identical or', 'differentiated?'], [7.5, 3.55], { color: K.text, size: f });
    const sa = words('one · a few · many', [2.5, 2.1], { size: s }), sb = words('the same · or different', [7.5, 2.1], { size: s });
    const R = { mobs: [fa, fb, ...ta, ...tb, sa, sb] };
    R.show = () => LaggedStart([AnimGroup([Create(fa, { runTime: 0.7 }), FadeIn([...ta, sa], { runTime: 0.8 })]), AnimGroup([Create(fb, { runTime: 0.7 }), FadeIn([...tb, sb], { runTime: 0.8 })])], { lagRatio: 0.45 });
    return R;
  };

  // ================================================================== colas (different, yet substitutes) against wheat sacks (the same)
  F.colas = (ctx) => {
    const f = fs(ctx);
    const c1 = F.can(0.7, 1.5, 1.5), c2 = F.can(3.0, 1.5, 1.5);
    const t1 = words('sweeter', [1.15, 1.1], { color: K.text, size: f }), t2 = words('sharper', [3.45, 1.1], { color: K.text, size: f });
    const sw = F.arrow([1.7, 3.6], [3.0, 3.6], { head: 0.22 });
    const sw2 = F.arrow([3.0, 4.05], [1.7, 4.05], { head: 0.22 });
    const buy = multi(['buy this one', 'instead'], [2.3, 4.8], { size: f });
    const s1 = F.sack(6.5, 1.5, 1.3), s2 = F.sack(8.0, 1.5, 1.3);
    const same = words('the same', [7.45, 1.1], { color: K.text, size: f });
    const R = { mobs: [...c1.mobs, ...c2.mobs, t1, t2, ...sw.mobs, ...sw2.mobs, ...buy, ...s1.mobs, ...s2.mobs, same], cans: [...c1.mobs, ...c2.mobs, t1, t2], swap: [...sw.mobs, ...sw2.mobs, ...buy], wheat: [...s1.mobs, ...s2.mobs, same] };
    R.showCans = () => AnimGroup([showList([...c1.mobs, ...c2.mobs], 0.7, 0.04), FadeIn([t1, t2], { runTime: 0.7 })]);
    R.showSwap = () => AnimGroup([sw.show(0.6), sw2.show(0.6), FadeIn(buy, { runTime: 0.7 })]);
    R.showWheat = () => AnimGroup([showList([...s1.mobs, ...s2.mobs], 0.7, 0.04), FadeIn([same], { runTime: 0.7 })]);
    return R;
  };

  // ================================================================== the grid of market types
  // grid.cell(key) -> { fill(), flash(), mobs, q }; key is 'one_same' ... 'many_diff'. Cells start with a gray "?".
  // on a phone the first column is narrow and the other two share the rest; text sizes are set in final pixels (divided by the teaching
  // scale), so a cell's name fits its column in both modes
  F.gridCols = (nar) => (nar ? { first: [0, 2.6], same: [2.6, 6.3], diff: [6.3, 10] } : { first: [0, 3], same: [3, 6.5], diff: [6.5, 10] });
  F.gridBox = (nar) => (nar ? [0, 0.2, 10, 6.3] : [0, 0.2, 10, 5.8]);
  F.typeGrid = (ctx) => {
    const nar = !!ctx.narrow, ui = ctx.uiScale || 1;
    const f = nar ? 12.5 / ui : 15, hf = nar ? 12 / ui : 14;
    const G = F.gridCols(nar), Y = { one: [3.33, 5], few: [1.67, 3.33], many: [0, 1.67] }, COL = { same: G.same, diff: G.diff };
    const rules = [line([[0, 5], [10, 5]], { stroke: K.gray, width: 1.6 }), line([[G.same[0], 0], [G.same[0], 6]], { stroke: K.gray, width: 1.6 }), line([[G.diff[0], 0], [G.diff[0], 6]], { stroke: K.gray, width: 1.6 }),
      line([[0, 3.33], [10, 3.33]], { stroke: K.gray, width: 1.6 }), line([[0, 1.67], [10, 1.67]], { stroke: K.gray, width: 1.6 }), line([[0, 0], [10, 0]], { stroke: K.gray, width: 1.6 })];
    const mid = (c) => (c[0] + c[1]) / 2, hy = nar ? 5.65 : 5.5;
    const heads = nar
      ? [...multi(['Products →', 'Sellers ↓'], [mid(G.first), hy], { size: 10.5 / ui }), words('identical', [mid(G.same), hy], { color: K.text, size: hf }), words('differentiated', [mid(G.diff), hy], { color: K.text, size: hf }),
        words('one', [mid(G.first), 4.17], { color: K.text, size: hf + 1 / ui }), words('a few', [mid(G.first), 2.5], { color: K.text, size: hf + 1 / ui }), words('many', [mid(G.first), 0.83], { color: K.text, size: hf + 1 / ui })]
      : [words('Products:', [1.5, 5.5], { size: hf }), words('identical', [4.75, 5.5], { color: K.text, size: hf + 1 }), words('differentiated', [8.25, 5.5], { color: K.text, size: hf + 1 }),
        words('Sellers:', [0.9, 4.17], { size: hf }), words('one', [2.2, 4.17], { color: K.text, size: hf + 1, align: 'center' }), words('a few', [2.2, 2.5], { color: K.text, size: hf + 1 }), words('many', [2.2, 0.83], { color: K.text, size: hf + 1 })];
    const cells = {};
    for (const r of Object.keys(Y)) for (const c of Object.keys(COL)) {
      const key = `${r}_${c}`, cx = (COL[c][0] + COL[c][1]) / 2, cy = (Y[r][0] + Y[r][1]) / 2;
      const name = F.CELLS[key], na = key === 'one_diff';
      const lines = name === 'Perfect competition' ? ['Perfect', 'competition'] : name === 'Monopolistic competition' ? ['Monopolistic', 'competition'] : na && nar ? ['not', 'applicable'] : [name];
      const q = words('?', [cx, cy], { size: f + 3 });
      const txt = multi(lines, [cx, cy], { color: na ? K.gray : K.text, size: f });
      const fillRect = box(COL[c][0] + 0.08, Y[r][0] + 0.08, COL[c][1] - 0.08, Y[r][1] - 0.08, { stroke: 'none', width: 0, fill: K.text, fillOpacity: na ? 0 : 0.1, z: 1 });
      const frame = box(COL[c][0] + 0.08, Y[r][0] + 0.08, COL[c][1] - 0.08, Y[r][1] - 0.08, { stroke: K.text, width: 2.5, z: 6 });
      cells[key] = { key, q, txt, fillRect, frame, mobs: [q, ...txt, fillRect, frame] };
    }
    const R = { cells, rules, heads, mobs: [...rules, ...heads, ...Object.values(cells).flatMap((c) => [c.q])] };
    // the frame and the first drawing: headers, rules, a "?" in every cell
    R.show = () => AnimGroup([showList(rules, 0.6, 0.1), FadeIn(heads, { runTime: 0.8 }), Succession([E.Wait(0.5), fadeList(Object.values(cells).map((c) => c.q), 0.5, 0.1)])]);
    // a cell fills by writing its name over the "?", then the faint fill
    R.fill = (key) => {
      const c = cells[key];
      return AnimGroup([FadeOut(c.q, { runTime: 0.3 }), FadeIn(c.txt, { runTime: 0.7 }), ...(key === 'one_diff' ? [] : [FadeIn(c.fillRect, { runTime: 0.7, to: 1 })])]);
    };
    R.fillAll = (keys) => AnimGroup(keys.map((k) => R.fill(k)));
    R.flash = (key) => { const c = cells[key]; return AnimGroup([E.Indicate ? E.Indicate(c.txt.length ? c.txt : c.q, { runTime: 0.8 }) : E.Wait(0.8)]); };
    // a flashing frame around a cell: drawn, held, removed
    R.ring = (key, color = K.gray) => { const c = cells[key]; c.frame.style.stroke = color; return Succession([Create(c.frame, { runTime: 0.5 }), E.Wait(0.3), FadeOut(c.frame, { runTime: 0.4 })]); };
    R.cellRegion = (key) => { const [r, c] = key.split('_'); return [COL[c][0], Y[r][0], COL[c][1], Y[r][1]]; };
    return R;
  };

  // ================================================================== a field of many farms (the dot grid)
  // 11 x 5 plots; the neighbors A and B are two of them; the price tag floats above; edge squares for free entry
  F.field = (ctx, o = {}) => {
    const f = fs(ctx, 14, 11), cols = 11, rows = 5, pitch = 0.74, x0 = 0.55, y0 = 0.5;
    const pos = (c, r) => [x0 + c * pitch, y0 + r * pitch];
    const plots = [];
    const isA = (c, r) => c === 5 && r === 2, isB = (c, r) => c === 6 && r === 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const [x, y] = pos(c, r), hi = isA(c, r) || isB(c, r);
      plots.push({ c, r, hi, m: box(x, y, x + 0.5, y + 0.5, { stroke: hi ? K.text : K.gray, width: hi ? 2.4 : 1.4 }), dot: ring([x + 0.25, y + 0.25], 0.07, { stroke: hi ? K.text : K.gray, width: 1.4 }) });
    }
    const tagFrame = box(3.4, 4.6, 6.6, 5.4, { stroke: K.gray, width: 2 });
    const tag = words('market price', [5, 5.0], { color: K.p, size: fs(ctx, 17, 13), z: 9 });
    const stem = line([[5, 4.6], [5, 4.35]], { stroke: K.gray, width: 2 });
    const hiM = plots.filter((p) => p.hi);
    const R = { plots, tag, tagFrame, stem, tagMobs: [tagFrame, tag, stem] };
    R.all = () => plots.flatMap((p) => [p.m, p.dot]);
    R.mobs = [...R.all(), ...R.tagMobs];
    R.showPlots = () => LaggedStart(plots.map((p) => AnimGroup([FadeIn(p.m, { runTime: 0.4 }), FadeIn(p.dot, { runTime: 0.4 })])), { lagRatio: 0.012 });
    R.showTag = () => AnimGroup([Create(tagFrame, { runTime: 0.6 }), FadeIn(tag, { runTime: 0.7 }), Create(stem, { runTime: 0.4 })]);
    // one plot doubles its rows (a dashed outline grows around it); the tag stays
    const [ax, ay] = pos(5, 2);
    const big = box(ax - 0.12, ay - 0.12, ax + 0.62, ay + 1.0, { stroke: K.text, width: 2.2, dash: '6 4', z: 7 });
    const extra = [ring([ax + 0.25, ay + 0.62], 0.07, { stroke: K.text, width: 1.4 }), ring([ax + 0.25, ay + 0.85], 0.07, { stroke: K.text, width: 1.4 })];
    R.grow = () => AnimGroup([Create(big, { runTime: 0.9 }), FadeIn(extra, { runTime: 0.8 })]);
    R.big = [big, ...extra];
    // free entry and exit: two squares appear on the right edge, two plots on the left edge fade away
    const ent = [[9.0, 2.35], [9.0, 1.4]].map(([x, y]) => box(x, y, x + 0.5, y + 0.5, { stroke: K.text, width: 2, dash: '4 3', z: 7 }));
    const entT = words('entry', [9.25, 3.15], { size: f });
    const exitP = plots.filter((p) => p.c === 0 && (p.r === 3 || p.r === 4));
    const exitT = words('exit', [0.8, 4.25], { size: f });
    R.entry = () => AnimGroup([FadeIn(ent, { runTime: 0.9, shift: [0.5, 0] }), FadeIn(entT, { runTime: 0.6 })]);
    R.exit = () => AnimGroup([FadeOut(exitP.flatMap((p) => [p.m, p.dot]), { runTime: 0.9, shift: [-0.4, 0] }), FadeIn(exitT, { runTime: 0.6 })]);
    R.edge = { mobs: [...ent, entT, exitT], exitMobs: exitP.flatMap((p) => [p.m, p.dot]) };
    R.A = pos(5, 2); R.B = pos(6, 2); R.hiM = hiM;
    return R;
  };

  // ================================================================== wheat field and cereal bowl, side by side
  F.wheatCereal = (ctx) => {
    const f = fs(ctx, 15, 12);
    const fr = box(0.6, 1.5, 4.4, 4.4, { stroke: K.text }), stalks = [];
    for (let i = 0; i < 6; i++) { const x = 0.95 + i * 0.6; stalks.push(line([[x, 1.7], [x, 3.5]], { width: 1.8 }), line([[x - 0.14, 3.1], [x, 3.4], [x + 0.14, 3.1]], { width: 1.5 }), line([[x - 0.14, 2.7], [x, 3.0], [x + 0.14, 2.7]], { width: 1.5 })); }
    const bowl = new Arc([7.4, 3.4], 1.5, 180, 360, { n: 30, stroke: K.text, width: 2.4, z: 4 });
    const rim = line([[5.9, 3.4], [8.9, 3.4]], { width: 2.4 });
    const flakes = [[6.8, 3.7], [7.4, 3.9], [8.0, 3.7], [7.1, 4.1], [7.7, 4.15]].map(([x, y]) => box(x, y, x + 0.25, y + 0.2, { stroke: K.text, width: 1.4 }));
    const nar = ctx.narrow;
    // on a phone each name takes two short lines under its drawing, and the gray note sits well below them
    const tW = nar ? multi(['wheat', 'farming'], [2.5, 0.65], { color: K.text, size: f }) : [words('wheat farming', [2.5, 1.0], { color: K.text, size: f })];
    const tC = nar ? multi(['breakfast', 'cereal making'], [7.4, 0.65], { color: K.text, size: f }) : [words('breakfast cereal making', [7.4, 1.0], { color: K.text, size: f })];
    const note = multi(['In a perfectly competitive market,', 'every buyer and seller is a price-taker.'], [5, nar ? -1.0 : 0.2], { size: fs(ctx, 14, 11) });
    const R = { mobs: [fr, ...stalks, bowl, rim, ...flakes, ...tW, ...tC, ...note], box: nar ? [0, -1.7, 10, 4.7] : [0, -0.2, 10, 4.7] };
    R.show = () => AnimGroup([showList([fr, ...stalks, bowl, rim, ...flakes], 0.6, 0.02), FadeIn([...tW, ...tC], { runTime: 0.8 })]);
    R.showNote = () => FadeIn(note, { runTime: 0.8 });
    R.note = note;
    return R;
  };

  // ================================================================== wheat sacks against cereal boxes
  F.standard = (ctx) => {
    const f = fs(ctx, 14, 11);
    const sacks = [0.5, 1.9, 3.3].map((x) => F.sack(x, 1.8, 1.3));
    const tags = [0.9, 2.3, 3.7].map((x) => words('wheat', [x, 1.45], { color: K.text, size: f }));
    const boxes = [F.cerealBox(6.0, 1.8, 0.8, 1.6), F.cerealBox(7.1, 1.8, 1.2, 1.1), F.cerealBox(8.6, 1.8, 0.7, 2.0)];
    const neq = words('≠', [5.1, 2.6], { color: K.gray, size: fs(ctx, 34, 26) });
    const eq = words('same wheat, any farm', [2.4, 3.6], { size: f }), tb = words('different cereals', [7.6, 4.4], { size: f });
    const R = { mobs: [...sacks.flatMap((s) => s.mobs), ...tags, ...boxes.flatMap((b) => b.mobs), neq, eq, tb] };
    R.first = () => AnimGroup([showList(sacks.flatMap((s) => s.mobs), 0.6, 0.03), FadeIn([...tags, eq], { runTime: 0.7 })]);
    R.second = () => Succession([showList(boxes.flatMap((b) => b.mobs), 0.6, 0.03), FadeIn([neq, tb], { runTime: 0.7 })]);
    return R;
  };

  // ================================================================== the diamond mines: one flag after another becomes the same
  F.mines = (ctx) => {
    const f = fs(ctx, 14, 11), xs = [0.6, 1.95, 3.3, 4.65, 6.0, 7.35];
    const marks = [(x) => ring([x + 0.3, 3.95], 0.1, { width: 1.5 }), (x) => line([[x + 0.2, 3.9], [x + 0.4, 4.1]], { width: 1.5 }), (x) => line([[x + 0.2, 4.1], [x + 0.4, 3.9]], { width: 1.5 }),
      (x) => line([[x + 0.2, 4.0], [x + 0.4, 4.0]], { width: 1.5 }), (x) => ring([x + 0.3, 4.0], 0.06, { width: 1.5 }), (x) => line([[x + 0.3, 3.88], [x + 0.3, 4.12]], { width: 1.5 })];
    const mines = xs.map((x) => line([[x, 1.6], [x, 2.2], [x + 0.2, 2.6], [x + 0.7, 2.6], [x + 0.9, 2.2], [x + 0.9, 1.6]], { width: 2 }));
    const poles = xs.map((x) => line([[x + 0.1, 2.6], [x + 0.1, 4.3]], { stroke: K.gray, width: 1.8 }));
    const flags = xs.map((x) => box(x + 0.1, 3.7, x + 0.6, 4.3, { stroke: K.text, width: 1.8, z: 5 }));
    const inner = xs.map((x, i) => marks[i](x));
    const date = words('1880s → 1889', [8.7, 4.8], { size: f });
    const R = { mobs: [...mines, ...poles, ...flags, ...inner, date], mines, poles, flags, inner, date };
    R.show = () => AnimGroup([showList([...mines, ...poles, ...flags], 0.6, 0.03), FadeIn(inner, { runTime: 0.6 })]);
    // the flags become one: the marks fade and every flag takes the same faint white fill
    R.merge = () => Succession([FadeIn(date, { runTime: 0.5 }), LaggedStart(xs.map((x, i) => AnimGroup([FadeOut(inner[i], { runTime: 0.4 }), FadeIn(F.flagFill(flags[i]), { runTime: 0.6 })])), { lagRatio: 0.35 })]);
    return R;
  };
  F.flagFill = (flag) => { flag.style.fill = K.text; flag.style.fillOpacity = 0.35; return flag; };

  // ================================================================== a fence keeps would-be rivals out of the mines
  F.fence = (ctx) => {
    const f = fs(ctx, 14, 11);
    const mines = [0.6, 1.8, 3.0].map((x) => line([[x, 0.9], [x, 1.5], [x + 0.2, 1.9], [x + 0.7, 1.9], [x + 0.9, 1.5], [x + 0.9, 0.9]], { width: 2 }));
    const posts = []; for (let y = 0.5; y <= 2.5; y += 0.4) posts.push(line([[4.55, y], [4.55, y + 0.25]], { stroke: K.gray, width: 4 }));
    const fenceLine = line([[4.55, 0.4], [4.55, 2.75]], { stroke: K.gray, width: 2 });
    const rivals = (ctx.narrow ? [[6.3, 1.4], [7.7, 1.9], [6.8, 2.3], [8.5, 1.3]] : [[6.3, 1.0], [7.7, 1.5], [6.8, 2.0], [8.5, 0.9]]).map(([x, y]) => ring([x, y], 0.26, { stroke: K.text, width: 1.8, dash: '4 3' }));
    const owner = words('the mines', [1.9, 0.5], { color: K.text, size: f }), tag = ctx.narrow ? [words('would-be rivals', [7.3, 0.4], { size: f })] : multi(['would-be', 'rivals'], [7.3, 0.3], { size: f });
    const stop = F.arrow([6.0, 1.9], [4.95, 1.9], { head: 0.18 });
    const R = { mobs: [...mines, ...posts, fenceLine, ...rivals, owner, ...tag, ...stop.mobs] };
    R.show = () => AnimGroup([showList([...mines, fenceLine, ...posts], 0.6, 0.03), FadeIn([owner], { runTime: 0.6 }), Succession([E.Wait(0.5), fadeList(rivals, 0.5, 0.1), AnimGroup([stop.show(0.6), FadeIn(tag, { runTime: 0.6 })])])]);
    return R;
  };

  // ================================================================== a town's streets with gas lines under them
  F.town = (ctx, o = {}) => {
    const f = fs(ctx, 14, 11);
    const sx = [0.4, 3.4, 6.4, 9.4], sy = [0.9, 2.6];
    const streets = [...sx.map((x) => line([[x, 0.9], [x, 4.2]], { stroke: K.gray, width: 2 })), ...sy.map((y) => line([[0.4, y], [9.4, y]], { stroke: K.gray, width: 2 }))];
    const houses = [[0.8, 1.1], [1.8, 1.1], [3.8, 1.1], [4.8, 1.1], [6.8, 1.1], [7.8, 1.1], [0.8, 2.85], [1.8, 2.85], [3.8, 2.85], [4.8, 2.85], [6.8, 2.85], [7.8, 2.85]].map(([x, y]) => F.house(x, y, 0.8));
    const lines = o.gas === false ? [] : [...sx.map((x) => line([[x + 0.15, 0.7], [x + 0.15, 4.0]], { stroke: K.text, width: 3, dash: '8 5', z: 5 })), ...sy.map((y) => line([[0.4, y - 0.2], [9.4, y - 0.2]], { stroke: K.text, width: 3, dash: '8 5', z: 5 }))];
    const tag = words('lines: a huge fixed cost', [5.0, 4.85], { color: K.fc, size: fs(ctx, 17, 13), z: 9 });
    const R = { mobs: [...streets, ...houses.flatMap((h) => [h]), ...lines, tag] };
    R.show = () => Succession([showList([...streets, ...houses], 0.6, 0.015), AnimGroup([showList(lines, 0.8, 0.12), FadeIn(tag, { runTime: 0.8 })])]);
    return R;
  };

  // ================================================================== natural monopoly: a falling cost curve, one firm against two
  F.natural = (ctx) => {
    const f = fs(ctx, 14, 11);
    const cur = (x) => 1.6 + 3.0 * Math.exp(-(x - 1) / 3.2);       // falling, sketch only
    const pts = []; for (let x = 1; x <= 8.6; x += 0.2) pts.push([x, cur(x)]);
    const curve = line(pts, { width: 3.5 });
    const floor = line([[0.6, 0.9], [9.2, 0.9]], { stroke: K.gray, width: 2 }), side = line([[0.6, 0.9], [0.6, 5.3]], { stroke: K.gray, width: 2 });
    const one = ring([8.6, cur(8.6)], 0.14, { stroke: K.text, width: 2.5, fill: K.text, z: 7 });
    const half = (8.6 + 1) / 2;
    const two = [ring([half, cur(half)], 0.14, { stroke: K.text, width: 2.5, fill: K.text, z: 7 })];
    const hLine = line([[half, 0.9], [half, cur(half)]], { stroke: K.gray, width: 1.6, dash: '4 4' });
    const nar = ctx.narrow;
    // on a phone both names sit above the curve (the second joined to its dot by a short gray line), clear of the stroke
    const tOne = nar ? multi(['one firm:', 'all the output'], [8.1, 3.35], { color: K.text, size: f }) : [words('one firm: all the output', [8.0, cur(8.6) + 0.55], { color: K.text, size: f })];
    const tTwo = nar ? multi(['two firms: half', 'the output each'], [5.4, 5.0], { color: K.text, size: f }) : multi(['two firms: half', 'the output each'], [half, cur(half) + 0.65], { color: K.text, size: f });
    const lead = nar ? [line([[half, cur(half) + 0.2], [half, 4.25]], { stroke: K.gray, width: 1.6, dash: '4 4' })] : [];
    const ax1 = words('cost of each unit', [1.9, nar ? 6.2 : 5.45], { size: f }), ax2 = words('output', [8.7, 0.55], { size: f });
    const icons = words('water · gas · electricity', [5.0, 0.15], { size: f });
    const R = { mobs: [floor, side, curve, one, ...two, hLine, ...tOne, ...tTwo, ...lead, ax1, ax2, icons], box: nar ? [0, -0.1, 10, 6.6] : [0, -0.1, 10, 5.8] };
    R.first = () => AnimGroup([Create(floor, { runTime: 0.5 }), Create(side, { runTime: 0.5 }), FadeIn([ax1, ax2], { runTime: 0.6 }), Succession([E.Wait(0.3), Create(curve, { runTime: 1.2 })])]);
    R.one = () => AnimGroup([FadeIn(one, { runTime: 0.6 }), FadeIn(tOne, { runTime: 0.6 })]);
    R.two = () => AnimGroup([Create(hLine, { runTime: 0.5 }), FadeIn(two, { runTime: 0.6 }), FadeIn([...tTwo, ...lead], { runTime: 0.7 })]);
    R.icons = () => FadeIn(icons, { runTime: 0.7 });
    return R;
  };

  // ================================================================== a chip with a fading lead, a patent document
  F.barriers2 = (ctx) => {
    const f = fs(ctx, 14, 11);
    if (ctx.narrow) {   // the two cards one above the other; every name outside the drawings
      const fa = box(0.2, 4.4, 9.8, 8.4, { stroke: K.gray, width: 2.2 }), fb = box(0.2, 0.1, 9.8, 3.9, { stroke: K.gray, width: 2.2 });
      const chip = [box(1.0, 5.8, 2.2, 7.0, { width: 2 }), box(1.35, 6.15, 1.85, 6.65, { width: 1.5 }), ...[1.25, 1.6, 1.95].flatMap((x) => [line([[x, 5.8], [x, 5.5]], { width: 1.6 }), line([[x, 7.0], [x, 7.3]], { width: 1.6 })])];
      const lead = F.arrow([3.1, 7.4], [4.8, 5.8], { head: 0.2 });
      const tLead = multi(['technology', 'lead fades'], [7.4, 6.6], { size: f }), tChip = words('a chip maker', [1.9, 4.8], { color: K.text, size: f });
      const doc = [box(1.0, 1.1, 2.7, 3.4, { width: 2 }), ...[1.9, 1.6, 1.3].map((y) => line([[1.25, y], [2.45, y]], { width: 1.5, stroke: K.gray }))];
      const seal = [ring([2.2, 2.85], 0.32, { width: 2 }), ring([2.2, 2.85], 0.15, { width: 1.5 })];
      const tPat = multi(['patent:', '16 to 20 years'], [6.6, 2.4], { color: K.text, size: f }), tDoc = words('the law', [1.85, 0.6], { color: K.text, size: f });
      const R = { mobs: [fa, fb, ...chip, ...lead.mobs, ...tLead, tChip, ...doc, ...seal, ...tPat, tDoc], box: [0, 0, 10, 8.5] };
      R.first = () => AnimGroup([Create(fa, { runTime: 0.6 }), showList(chip, 0.6, 0.04), FadeIn(tChip, { runTime: 0.6 }), Succession([E.Wait(0.5), lead.show(0.7), FadeIn(tLead, { runTime: 0.6 })])]);
      R.second = () => AnimGroup([Create(fb, { runTime: 0.6 }), showList([...doc, ...seal], 0.6, 0.05), FadeIn([tDoc, ...tPat], { runTime: 0.8 })]);
      return R;
    }
    const fa = box(0.2, 0.9, 4.8, 4.9, { stroke: K.gray, width: 2.2 }), fb = box(5.2, 0.9, 9.8, 4.9, { stroke: K.gray, width: 2.2 });
    const chip = [box(1.3, 2.7, 2.5, 3.9, { width: 2 }), box(1.65, 3.05, 2.15, 3.55, { width: 1.5 }), ...[1.55, 1.9, 2.25].flatMap((x) => [line([[x, 3.9], [x, 4.2]], { width: 1.6 }), line([[x, 2.7], [x, 2.4]], { width: 1.6 })])];
    const lead = F.arrow([3.1, 3.7], [4.4, 2.2], { head: 0.2 });
    const tLead = words('technology lead fades', [2.5, 1.5], { size: f }), tChip = words('a chip maker', [1.9, 4.6], { color: K.text, size: f });
    const doc = [box(6.2, 2.0, 7.7, 4.2, { width: 2 }), ...[3.7, 3.4, 3.1].map((y) => line([[6.45, y], [7.45, y]], { width: 1.5, stroke: K.gray }))];
    const seal = [ring([7.4, 2.45], 0.32, { width: 2 }), ring([7.4, 2.45], 0.15, { width: 1.5 })];
    const tPat = multi(['patent:', '16 to 20 years'], [8.8, 3.1], { color: K.text, size: f }), tDoc = words('the law', [7.0, 4.6], { color: K.text, size: f });
    const R = { mobs: [fa, fb, ...chip, ...lead.mobs, tLead, tChip, ...doc, ...seal, ...tPat, tDoc] };
    R.first = () => AnimGroup([Create(fa, { runTime: 0.6 }), showList(chip, 0.6, 0.04), FadeIn(tChip, { runTime: 0.6 }), Succession([E.Wait(0.5), lead.show(0.7), FadeIn(tLead, { runTime: 0.6 })])]);
    R.second = () => AnimGroup([Create(fb, { runTime: 0.6 }), showList([...doc, ...seal], 0.6, 0.05), FadeIn([tDoc, ...tPat], { runTime: 0.8 })]);
    return R;
  };

  // ================================================================== a few sellers: planes, bananas, colas
  F.fewSellers = (ctx) => {
    if (ctx.narrow) {   // three rows: the drawing on the left, its name on the right
      const f = 11, ys = [5.8, 3.0, 0.2], w = 9.8, h = 2.4;
      const frames = ys.map((y) => box(0.1, y, 0.1 + w, y + h, { stroke: K.gray, width: 2 }));
      const planes = [F.plane(0.5, ys[0] + 1.2, 0.8), F.plane(2.2, ys[0] + 1.2, 0.8)];
      const bunch = [F.banana(1.6, ys[1] + 1.75, 1.3), F.banana(1.85, ys[1] + 1.65, 1.3), F.banana(2.1, ys[1] + 1.55, 1.3)];
      const cans = [F.can(1.0, ys[2] + 0.55, 1.2), F.can(2.5, ys[2] + 0.55, 1.2)];
      const tags = [multi(['two or three', 'airlines'], [7.0, ys[0] + 1.2], { size: f }), multi(['3 firms ship 65% of', 'the world\'s banana', 'exports'], [7.0, ys[1] + 1.2], { size: f, color: K.text }), multi(['two cola', 'makers'], [7.0, ys[2] + 1.2], { size: f })];
      const parts = [planes.flatMap((p) => p.mobs), bunch, cans.flatMap((c) => c.mobs)];
      const R = { mobs: [...frames, ...parts.flat(), ...tags.flat()], parts, box: [0, 0, 10, 8.4] };
      R.show = () => LaggedStart([0, 1, 2].map((i) => AnimGroup([Create(frames[i], { runTime: 0.7 }), showList(parts[i], 0.6, 0.04), FadeIn(tags[i], { runTime: 0.7 })])), { lagRatio: 0.4 });
      return R;
    }
    const f = fs(ctx, 13, 10.5), xs = [0.1, 3.45, 6.8], w = 3.1;
    const frames = xs.map((x) => box(x, 1.2, x + w, 4.7, { stroke: K.gray, width: 2 }));
    const p1 = F.plane(0.4, 3.9, 0.7), p2 = F.plane(1.7, 3.0, 0.7);
    const bunch = [F.banana(5.0, 3.6, 0.9), F.banana(5.2, 3.5, 0.9), F.banana(5.4, 3.4, 0.9)];
    const c1 = F.can(7.5, 2.2, 1.2), c2 = F.can(8.7, 2.2, 1.2);
    const tags = [multi(['two or three', 'airlines'], [1.65, 1.95], { size: f }), multi(['3 firms ship', '65% of the world\'s', 'banana exports'], [5.0, 1.95], { size: f, color: K.text }), multi(['two cola', 'makers'], [8.35, 1.75], { size: f })];
    const parts = [[...p1.mobs, ...p2.mobs], bunch, [...c1.mobs, ...c2.mobs]];
    const R = { mobs: [...frames, ...parts.flat(), ...tags.flat()], parts };
    R.show = () => LaggedStart([0, 1, 2].map((i) => AnimGroup([Create(frames[i], { runTime: 0.7 }), showList(parts[i], 0.6, 0.04), FadeIn(tags[i], { runTime: 0.7 })])), { lagRatio: 0.4 });
    return R;
  };

  // ================================================================== market power: fewer seats, a higher price
  F.power = (ctx) => {
    const f = fs(ctx, 14, 11);
    const p1 = F.plane(0.6, 3.9, 0.9), p2 = F.plane(0.6, 1.9, 0.9, { stroke: K.text });
    const seats = (y) => [0, 1, 2, 3, 4, 5].map((i) => box(3.1 + (i % 3) * 0.4, y - 0.3 + Math.floor(i / 3) * 0.4, 3.38 + (i % 3) * 0.4, y - 0.05 + Math.floor(i / 3) * 0.4, { stroke: K.text, width: 1.4 }));
    const s1 = seats(3.95), s2 = seats(1.95);
    const tSeat = words('seats', [3.7, 0.9], { size: f });
    const tagF = box(5.9, 2.4, 9.7, 3.2, { stroke: K.gray, width: 2, z: 5 }), tagT = words('ticket price', [7.8, 2.8], { color: K.p, size: fs(ctx, 17, 13), z: 9 });
    const upA = F.arrow([5.5, 2.5], [5.5, 3.7], { color: K.p, head: 0.2, width: 3 });
    const R = { mobs: [...p1.mobs, ...p2.mobs, ...s1, ...s2, tSeat, tagF, tagT, ...upA.mobs], tagF, tagT, s2 };
    R.show = () => AnimGroup([showList([...p1.mobs, ...p2.mobs, ...s1, ...s2], 0.6, 0.02), FadeIn([tSeat], { runTime: 0.6 }), Create(tagF, { runTime: 0.6 }), FadeIn(tagT, { runTime: 0.7 })]);
    // one airline flies fewer seats: three seats go; the price tag rises
    R.cut = () => AnimGroup([FadeOut(s2.slice(3), { runTime: 0.8 }), Succession([E.Wait(0.4), AnimGroup([Shift([tagF, tagT], [0, 0.9], { runTime: 0.9 }), upA.show(0.7)])])]);
    return R;
  };

  // ================================================================== a small town with two grocery stores
  F.twoStores = (ctx) => {
    const f = fs(ctx, 14, 11);
    const houses = [0.7, 1.7, 2.7, 3.7, 5.2, 6.2, 7.2, 8.2].map((x, i) => F.house(x, i % 2 ? 0.9 : 1.0, 0.8, { stroke: K.gray }));
    const ground = line([[0.3, 0.9], [9.7, 0.9]], { stroke: K.gray, width: 2 });
    const s1 = F.store(1.6, 2.4, 1.2), s2 = F.store(6.2, 2.4, 1.2);
    const tag = multi(['a small town:', 'two small grocery stores'], [4.95, 4.7], { color: K.text, size: f });
    const R = { mobs: [ground, ...houses, ...s1.mobs, ...s2.mobs, ...tag] };
    R.show = () => AnimGroup([showList([ground, ...houses], 0.6, 0.03), Succession([E.Wait(0.4), showList([...s1.mobs, ...s2.mobs], 0.6, 0.03), FadeIn(tag, { runTime: 0.7 })])]);
    return R;
  };

  // ================================================================== nearly 100 airlines; a handful are big
  F.airlines = (ctx) => {
    const f = fs(ctx, 14, 11), n = 100, dots = [], big = [];
    const bigAt = [[2.4, 2.9], [4.2, 3.5], [5.9, 2.5], [7.4, 3.3], [3.3, 1.7], [6.6, 1.5]];
    let seed = 7; const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let i = 0; i < n; i++) { const x = 0.6 + rnd() * 8.8, y = 0.9 + rnd() * 3.8; if (bigAt.some(([bx, by]) => Math.hypot(bx - x, by - y) < 0.4)) continue; dots.push(ring([x, y], 0.05, { stroke: K.gray, width: 1.6, fill: K.gray })); }
    for (const [x, y] of bigAt) big.push(ring([x, y], 0.3, { stroke: K.text, width: 2.4, fill: K.text, fillOpacity: 0.25, z: 6 }));
    const tag = words('nearly 100 airlines', [5.0, 5.2], { color: K.text, size: fs(ctx, 17, 13) });
    const R = { mobs: [...dots, ...big, tag] };
    R.first = () => AnimGroup([LaggedStart(dots.map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.008 }), FadeIn(tag, { runTime: 0.8 })]);
    R.grow = () => LaggedStart(big.map((m) => FadeIn(m, { runTime: 0.7 })), { lagRatio: 0.2 });
    return R;
  };

  // ================================================================== a mall food court with the only Chinese food stand
  F.foodCourt = (ctx) => {
    const nar = ctx.narrow, f = nar ? 10.5 : 13, names = ['burgers', 'pizza', 'tacos', 'salads', 'subs', 'wraps', 'soup', 'coffee', 'bagels', 'chicken', 'deli', 'Chinese food'];
    const cols = nar ? 3 : 6, pitch = nar ? 3.2 : 1.55, w = nar ? 2.9 : 1.3, rowY = nar ? [5.3, 3.85, 2.4, 0.95] : [3.3, 1.2];
    const stands = [], tags = [], at = (i) => [0.3 + (i % cols) * pitch, rowY[Math.floor(i / cols)]];
    names.forEach((nm, i) => {
      const [x, y] = at(i), mine = i === names.length - 1;
      stands.push(box(x, y, x + w, y + 0.8, { stroke: mine ? K.text : K.gray, width: mine ? 2.6 : 1.6 }), line([[x - 0.05, y + 0.8], [x + w + 0.05, y + 0.8], [x + w - 0.1, y + 1.05], [x + 0.1, y + 1.05]], { closed: true, stroke: mine ? K.text : K.gray, width: mine ? 2.2 : 1.4 }));
      tags.push(words(nm, [x + w / 2, y + 0.4], { color: mine ? K.text : K.gray, size: f }));
    });
    const [mx0, my] = at(names.length - 1), mx = mx0 + w / 2, [bx0, by] = at(0), bx = bx0 + w / 2;
    const ask = words('$15?', [mx, my - 0.5], { color: K.gray, size: fs(ctx, 22, 16), z: 9 });
    const meal = words('$4 burger meal', [bx + (nar ? 0.6 : 0.2), by + 1.55], { color: K.text, size: f + 1, z: 9 });
    const more = words('a bit more', [mx, my - 0.5], { color: K.text, size: fs(ctx, 17, 13), z: 9 });
    const R = { mobs: [...stands, ...tags, ask, meal, more], stands, tags, ask, meal, more, box: nar ? [0, 0.1, 10, 7.2] : [0, 0.2, 10, 5.0] };
    R.show = () => AnimGroup([showList(stands, 0.5, 0.02), FadeIn(tags, { runTime: 0.8 })]);
    R.price = () => Succession([FadeIn([ask, meal], { runTime: 0.6 }), E.Wait(0.6)]);
    R.bit = () => AnimGroup([FadeOut(ask, { runTime: 0.5 }), Succession([E.Wait(0.4), FadeIn(more, { runTime: 0.7 })])]);
    return R;
  };

  // ================================================================== clothing racks, each its own style, each with loyal buyers
  F.racks = (ctx) => {
    const f = fs(ctx, 14, 11), dashes = [null, '6 4', '2 4', '10 3', '3 3 8 3'], xs = [0.3, 2.28, 4.26, 6.24, 8.22];
    const racks = xs.map((x, i) => F.rack(x, 2.0, 1.5, { dash: dashes[i] }));
    const folks = xs.map((x, i) => (i === 0 ? [] : [])).map(() => []);
    const people = xs.flatMap((x) => [person(x + 0.35, 1.0, 1), person(x + 0.75, 1.0, 1), person(x + 1.15, 1.0, 1)]).flat();
    const tag = words('each designer: its own style, loyal buyers', [5.0, 0.45], { size: f });
    const R = { mobs: [...racks.flatMap((r) => r.mobs), ...people, tag], racks, people, tag, folks };
    R.show = () => AnimGroup([showList(racks.flatMap((r) => r.mobs), 0.6, 0.02), Succession([E.Wait(0.4), fadeList(people, 0.4, 0.02), FadeIn(tag, { runTime: 0.6 })])]);
    return R;
  };

  // ================================================================== the teaser: one dot grows into a farm
  F.teaserFarm = (ctx, field) => {
    const f = fs(ctx, 14, 11);
    const [ax, ay] = field.A;
    const plot = F.plot(3.8, 0.9, 2.4, 1.9, { rows: 3, cols: 5 });
    const crates = [0, 1, 2].map((i) => box(7.0 + i * 0.35, 1.0, 7.3 + i * 0.35, 1.3, { stroke: K.text, width: 1.6 })).concat([box(7.17, 1.3, 7.47, 1.6, { stroke: K.text, width: 1.6 })]);
    const q = words('?', [8.4, 1.4], { size: fs(ctx, 40, 30) });
    const tagNote = words('thousands of farms', [5.0, 3.5], { size: f });
    void ax; void ay;
    return { mobs: [...plot.mobs, ...crates, q, tagNote], plot, crates, q, tagNote, show: () => AnimGroup([showList(plot.mobs, 0.8, 0.02), Succession([E.Wait(0.4), showList(crates, 0.5, 0.1), FadeIn([q, tagNote], { runTime: 0.7 })])]) };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.FIG = F;
  void Shift; void ring;
})(typeof window !== 'undefined' ? window : globalThis);
