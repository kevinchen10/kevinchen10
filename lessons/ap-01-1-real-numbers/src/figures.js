// Shapes and numbers for "Real Numbers" (window.FIG): the colors, the two towns' week of highs, the repeating decimal, the
// garden, the intervals and their intersection and union, and every world box the lesson frames. World units are
// number-line units (feet in the garden and the teaser), y up. The quantity colors: white the first object (Alder, S, the
// line and its points); lavender the second (Brook, T); gold distances along the line and the garden's across side; pink
// the garden's up side and the −1 hidden in −( … ); blue the truth at its reveal; gray numbers, notes and canceled tails.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the two towns (our own week of highs, °F)
  F.days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  F.dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  F.alder = [78, 84, 71, 80, 75, 69, 82];
  F.brook = [74, 77, 79, 81, 70, 76, 73];
  F.diffs = () => F.alder.map((a, i) => a - F.brook[i]);
  F.diffTex = (d) => (d > 0 ? `+${d}` : `${d}`);

  // ---------------------------------------------------------------- numbers
  F.gcd = (a, b) => (b ? F.gcd(b, a % b) : Math.abs(a));
  // m/n written out by long division to `dp` decimal places (cut, not rounded)
  F.repeating = (m, n, dp) => {
    let s = `${Math.floor(m / n)}.`, r = m % n;
    for (let i = 0; i < dp; i++) { r *= 10; s += Math.floor(r / n); r %= n; }
    return s;
  };
  F.area = (x) => 12 * (25 + x);

  // ---------------------------------------------------------------- intervals { a, b, open: [openA, openB] }
  // the overlap of two overlapping intervals, and the union of two that meet: an end is open when the interval it comes
  // from leaves it out (at a tie, both must keep it for the overlap, one is enough for the union)
  const pick = (u, v, k, better, keepBoth) => {
    if (u[k] === v[k]) return { c: u[k], open: keepBoth ? u.open[k === 'a' ? 0 : 1] || v.open[k === 'a' ? 0 : 1] : u.open[k === 'a' ? 0 : 1] && v.open[k === 'a' ? 0 : 1] };
    const w = better(u[k], v[k]) ? u : v;
    return { c: w[k], open: w.open[k === 'a' ? 0 : 1] };
  };
  F.inter = (u, v) => {
    const A = pick(u, v, 'a', (p, q) => p > q, true), B = pick(u, v, 'b', (p, q) => p < q, true);
    return { a: A.c, b: B.c, open: [A.open, B.open] };
  };
  F.union = (u, v) => {
    const A = pick(u, v, 'a', (p, q) => p < q, false), B = pick(u, v, 'b', (p, q) => p > q, false);
    return { a: A.c, b: B.c, open: [A.open, B.open] };
  };
  // KaTeX for an interval, as AP.intervalTex writes it (plain minus here: KaTeX draws it as a true minus)
  F.ivTex = (iv) => `${iv.open[0] ? '(' : '['}${iv.a},\\ ${iv.b}${iv.open[1] ? ')' : ']'}`;
  F.S = { a: -1, b: 4, open: [true, true] };
  F.T = { a: 2, b: 6, open: [false, false] };

  // ---------------------------------------------------------------- the world boxes [x0, y0, x1, y1]
  F.W = {
    table: [-2.9, -0.5, 6.6, 3],          // the highs table: columns Mon–Sun at x = 0…6
    rowY: { day: 2.5, alder: 1.8, brook: 1.1, diff: 0.2 },
    kinds: [-6.6, -1.4, 6.6, 2.6],        // the real line [−6, 6]
    near0: [-1.2, -0.9, 2.5, 2.1],        // the same line near 0: the rationals and 47/22
    rationals: [-3 / 7, 0.5, 0.17],
    sqrt2: Math.SQRT2,
    diag: [-0.6, -0.8, 2.4, 1.6],         // the unit square and its diagonal swung down to √2
    nest: [-0.5, -0.5, 12.5, 8.5],        // the nested kinds of real numbers
    nestN: [-0.5, -0.5, 9.9, 10.9],
    tableN: [-0.9, 0.4, 5.7, 8.6],        // the table on an upright phone: days down, towns across
    garden: [-4, -4, 36, 15],             // the garden, 1 unit = 1 ft
    gardenWide: [-4, -4, 48, 15],         // the garden while its end is dragged
    strip: 8, xMin: 1, xMax: 20,          // the added strip: 8 ft at first; the handle gives x from 1 to 20
    orderBox: [-3, -0.8, -1.8, 1.1],      // −2.5 and −√5, close up
    ivBox: [-3.6, -1.4, 8.6, 3.2],        // S and T above the line [−3, 8]
    ivBoxN: [-3.6, -1.4, 8.6, 5.6],       // the same on an upright phone (the bars lifted by px)
    unit: [-0.4, -0.5, 1.4, 0.8],         // (0, 1) above the line [−0.5, 1.5]
    zooms: [[-0.04, -0.05, 0.14, 0.08], [-0.004, -0.005, 0.014, 0.008], [-0.0004, -0.0005, 0.0014, 0.0008]],
    absBox: [-8.6, -1.4, 8.6, 2.6],
    piBox: [1.6, -1.4, 5.4, 2.2],
    distBox: [-8.6, -1.4, 6.6, 2.6],
    ytBox: [0.6, -1.4, 4.4, 2.2],
    teaser: [-6, -10, 150, 36],
    teaserN: [-6, -10, 150, 56],
  };

  // ---------------------------------------------------------------- the nested kinds of numbers (our drawing)
  // each region: its rounded box, its name's place (top left, inside) and two members
  F.nest = [
    { id: 'nat', name: 'Natural', box: [1.2, 1.2, 3.8, 3.9], members: [['1', [1.9, 2.1]], ['46', [3.0, 2.1]]] },
    { id: 'int', name: 'Integers', box: [0.8, 0.8, 5.8, 5.4], members: [['0', [4.8, 3.7]], ['-5', [4.8, 2.0]]] },
    { id: 'rat', name: 'Rational', box: [0.4, 0.4, 8.0, 7.0], members: [['\\dfrac{1}{2}', [6.9, 4.3]], ['0.17', [6.9, 2.1]]] },
    { id: 'irr', name: 'Irrational', box: [8.4, 0.4, 11.6, 7.0], members: [['\\sqrt{2}', [10, 4.3]], ['\\pi', [10, 2.1]]] },
    { id: 'real', name: 'Real numbers', box: [0, 0, 12, 8], members: [] },
  ];
  // the same, stacked for an upright phone: the irrationals in a band above the rationals; each kind's name and
  // members share one row (row: the row's y), so the bands stay short and the drawing large enough for its labels
  F.nestN = [
    { id: 'nat', name: 'Natural', box: [1.2, 1.2, 8.2, 2.8], row: 2.0, members: [['1', [5.6, 2.0]], ['46', [7.2, 2.0]]] },
    { id: 'int', name: 'Integers', box: [0.8, 0.8, 8.6, 4.6], row: 3.7, members: [['0', [5.6, 3.7]], ['-5', [7.2, 3.7]]] },
    { id: 'rat', name: 'Rational', box: [0.4, 0.4, 9.0, 7.0], row: 5.8, members: [['\\dfrac{1}{2}', [5.6, 5.8]], ['0.17', [7.2, 5.8]]] },
    { id: 'irr', name: 'Irrational', box: [0.4, 7.4, 9.0, 9.0], row: 8.2, members: [['\\sqrt{2}', [5.6, 8.2]], ['\\pi', [7.2, 8.2]]] },
    { id: 'real', name: 'Real numbers', box: [0, 0, 9.4, 10.4], members: [] },
  ];
  // a rounded rectangle's outline, as points (corner radius r)
  F.rounded = ([x0, y0, x1, y1], r = 0.3, n = 6) => {
    const pts = [];
    const corner = (cx, cy, a0) => { for (let i = 0; i <= n; i++) { const a = (a0 + (90 * i) / n) * Math.PI / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    corner(x0 + r, y0 + r, 180); corner(x1 - r, y0 + r, 270); corner(x1 - r, y1 - r, 0); corner(x0 + r, y1 - r, 90);
    return pts;
  };

  // ---------------------------------------------------------------- drawing helpers
  // an arrow from world point p to q (functions are read every frame)
  F.arrow = (p, q, o = {}) => {
    const color = o.color || K.muted, width = o.width ?? 2;
    const at = (x) => (typeof x === 'function' ? x() : x);
    const line = E.Line(at(p), at(q), { stroke: color, width, z: o.z ?? 8 });
    line.addUpdater(() => { line.pts = [at(p), at(q)]; });
    const head = root.W.chevron(() => at(q), () => { const a = at(p), b = at(q); return [b[0] - a[0], b[1] - a[1]]; }, { stroke: color, width, z: o.z ?? 8, len: 9 });
    const R = { line, head, mobs: [line, head] };
    R.show = (runTime = 0.6) => E.Succession([E.Create(line, { runTime }), E.FadeIn(head, { runTime: 0.2 })]);
    return R;
  };
  F.dot = (p, color = K.text, r = 5, z = 12) => new E.Dot(p, { r, style: { fill: color, stroke: 'none', width: 0 }, z });

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
