// Line art and numbers for "Profit Maximization" (window.FIG): our outline sketches of the tomato farm (rows of plants, bushel baskets
// with their price tags) and of the wheat field of the teaser, the farm's numbers, and the world boxes the beats frame. All new
// drawings: white strokes, gray for scenery and notes; quantity colors come from the course kit (window.MICRO.COLORS).
// World units: the graph's box is (0, 0)-(10, 6); the sketches sit in the same box. Dollars are whole numbers; quantity is bushels.
(function (root) {
  const E = root.E || {};
  const { Poly, Line, Arc, Create, FadeIn, AnimGroup, LaggedStart, Succession } = E;
  const C = (root.MICRO && root.MICRO.COLORS) || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: C.mc, pink: C.tr, teal: C.tc, violet: C.fc, guess: C.guess, truth: C.truth,
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the farm's numbers: the course's tomato farm, price $18
  F.PRICE = 18;
  F.Q = [0, 1, 2, 3, 4, 5, 6, 7];
  F.TC = [14, 30, 36, 44, 56, 72, 92, 116];
  F.TR = F.Q.map((q) => F.PRICE * q);
  F.PROFIT = F.Q.map((q, i) => F.TR[i] - F.TC[i]);
  // the per-bushel numbers (the bushel k is the step from k - 1 to k): marginal cost, marginal revenue and the net gain MR - MC
  F.MC = F.TC.slice(1).map((v, i) => v - F.TC[i]);
  F.MR = F.MC.map(() => F.PRICE);
  F.NET = F.MC.map((mc, i) => F.MR[i] - mc);
  // the your turn: a firm that sells every unit for $15
  F.YT = { price: 15, q: [0, 1, 2, 3, 4, 5], tc: [2, 10, 20, 33, 50, 71] };
  F.YT.profit = F.YT.q.map((q, i) => 15 * q - F.YT.tc[i]);

  // ---------------------------------------------------------------- the graph's windows (x = 1.25 q, y = 0.2 c in world units)
  F.AX = { q: [0, 8], c: [0, 30], qTicks: { every: 1, label: 1 }, cTicks: { every: 6, label: 1 } };
  F.BOX = [0, 0, 10, 6];
  F.world = (q, c) => [1.25 * q, 0.2 * c];

  // ---------------------------------------------------------------- the tomato farm: two rows of plants (a short stem with a round
  // tomato on top), four bushel baskets with their prices. The first basket carries the tag "$18 a bushel"; the others a small "$18".
  F.farm = (ctx) => {
    const u = ctx.uiScale, sz = ctx.narrow ? 14 : 17;
    const plants = [];
    for (const y of [1.6, 3.5]) for (const x of [0.9, 2.1, 3.3, 4.5]) {
      plants.push(Line([x, y], [x, y + 0.55], { stroke: K.text, width: 2, z: 4 }));
      plants.push(new Arc([x, y + 0.9], 0.34, 0, 360, { stroke: K.text, width: 2, z: 4 }));
    }
    const ground = [Line([0.3, 1.4], [5.1, 1.4], { stroke: K.muted, width: 1.5, z: 3 }), Line([0.3, 3.3], [5.1, 3.3], { stroke: K.muted, width: 1.5, z: 3 })];
    const basketAt = (x) => {
      const y = 0.45;
      return [Poly([[x - 0.62, y + 0.65], [x + 0.62, y + 0.65], [x + 0.45, y], [x - 0.45, y]], { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.08, z: 5 }),
        new Arc([x - 0.25, y + 0.85], 0.27, 0, 360, { stroke: K.text, width: 2, z: 5 }), new Arc([x + 0.25, y + 0.85], 0.27, 0, 360, { stroke: K.text, width: 2, z: 5 })];
    };
    const xs = [6.5, 7.9, 9.3];
    const baskets = xs.map(basketAt);
    const tagLine = Line([6.5, 1.7], [6.5, 2.5], { stroke: K.pink, width: 1.5, z: 6 });
    const tag = new E.Label('\\mathrm{\\$18\\ a\\ bushel}', { at: [6.9, 2.95], size: ctx.narrow ? 13 : sz + 1, color: K.pink, z: 22 });
    // on a phone the words are wider than a fixed box would be, so the tag is the words alone above the line
    const tagBox = ctx.narrow ? null : Poly([[5.6, 2.5], [8.2, 2.5], [8.2, 3.4], [5.6, 3.4]], { closed: true, stroke: K.pink, width: 1.8, z: 6 });
    const small = xs.slice(1).map((x) => new E.Label('\\$18', { at: [x, 2.0], size: ctx.narrow ? 12 : sz, color: K.pink, z: 22 }));
    const A = { plants, ground, baskets, tag, tagBox, tagLine, small };
    A.mobs = [...plants, ...ground, ...baskets.flat(), tagLine, ...(tagBox ? [tagBox] : []), tag, ...small];
    A.show = () => Succession([
      LaggedStart([...ground, ...plants].map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.06, runTime: 2 }),
      AnimGroup(baskets[0].map((m) => Create(m, { runTime: 0.7 }))),
      AnimGroup([Create(tagLine, { runTime: 0.4 }), ...(tagBox ? [Create(tagBox, { runTime: 0.6 })] : []), FadeIn(tag, { runTime: 0.6 })]),
      LaggedStart(baskets.slice(1).map((b, i) => AnimGroup([...b.map((m) => Create(m, { runTime: 0.6 })), FadeIn(small[i], { runTime: 0.5 })])), { lagRatio: 0.5, runTime: 1.8 }),
    ]);
    return A;
  };

  // ---------------------------------------------------------------- the teaser's wheat field: a field tagged "10 acres" and one
  // worker (a head, a body, arms and legs), with a gray "+1 worker?" beside the worker
  F.field = (ctx) => {
    const sz = ctx.narrow ? 15 : 18;
    const field = Poly([[0.8, 0.9], [6.0, 0.9], [6.0, 5.0], [0.8, 5.0]], { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.06, z: 4 });
    const rows = [1.7, 2.5, 3.3, 4.1].map((y) => Line([1.1, y], [5.7, y], { stroke: K.muted, width: 1.2, dash: '5 5', z: 3 }));
    const tag = new E.Label('\\mathrm{10\\ acres}', { at: [3.4, 3.0], size: sz + 3, color: K.violet, z: 22 });
    const wx = 8.2, wy = 1.6;
    const worker = [new Arc([wx, wy + 2.2], 0.36, 0, 360, { stroke: K.text, width: 2, z: 5 }), Line([wx, wy + 1.84], [wx, wy + 0.9], { stroke: K.text, width: 2, z: 5 }),
      Line([wx - 0.55, wy + 1.35], [wx + 0.55, wy + 1.35], { stroke: K.text, width: 2, z: 5 }), Line([wx, wy + 0.9], [wx - 0.45, wy], { stroke: K.text, width: 2, z: 5 }),
      Line([wx, wy + 0.9], [wx + 0.45, wy], { stroke: K.text, width: 2, z: 5 })];
    const note = new E.Label('+1\\ \\text{worker}\\ ?', { at: [wx, 4.6], size: sz, color: K.muted, z: 22 });
    const A = { field, rows, tag, worker, note };
    A.mobs = [field, ...rows, tag, ...worker, note];
    A.show = () => Succession([
      AnimGroup([Create(field, { runTime: 0.8 }), LaggedStart(rows.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2, runTime: 1 })]),
      FadeIn(tag, { runTime: 0.5 }),
      AnimGroup(worker.map((m) => Create(m, { runTime: 0.6 }))),
      FadeIn(note, { runTime: 0.5 }),
    ]);
    return A;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
