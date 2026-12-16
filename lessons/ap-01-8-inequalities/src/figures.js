// Shapes and numbers for "Inequalities" (window.FIG): the colors, the fence of the hook, the opening table, every real line
// and sign chart the lesson draws, the two carnival tickets, the street grid of the teaser, every inequality's solution set
// and every world box the lesson frames. World units are number-line units (feet for the fence, city blocks in the teaser),
// y up. The quantity colors: white the first object (the line, the first factor, Plan A, settled results); lavender the
// second (the second factor and its zero, the squared factor, the denominator 3 − x, Plan B, Leo's home); violet every
// exponent; gold the fence's length x and the distance 3 around 4; pink the fence's width 50 − x; blue every solution at its
// reveal; gray tick numbers, notes, test values and the dashed zero lines.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the fence: 100 ft round a rectangle x by 50 − x
  F.fence = { perim: 100, half: 50, min: 600, start: 25, morph: [25, 10, 40, 25], tooLong: 35, tries: [20, 25, 30], post: 5 };
  F.area = (x) => x * (50 - x);
  F.rect = (x) => [[0, 0], [x, 0], [x, 50 - x], [0, 50 - x]];
  // the point s feet round the rectangle from (0, 0) (counterclockwise: along the bottom first) and the outward normal there
  F.along = (x, s) => {
    const w = x, h = 50 - x;
    s = ((s % 100) + 100) % 100;
    if (s <= w) return { p: [s, 0], n: [0, -1] };
    if (s <= w + h) return { p: [w, s - w], n: [1, 0] };
    if (s <= 2 * w + h) return { p: [w - (s - w - h), h], n: [0, 1] };
    return { p: [0, h - (s - 2 * w - h)], n: [-1, 0] };
  };
  F.posts = () => Array.from({ length: 20 }, (_, k) => 5 * k);

  // ---------------------------------------------------------------- the opening table: 3x + 5 ≤ 17 for x = 1 … 5
  F.table = [1, 2, 3, 4, 5].map((x) => ({ x, v: 3 * x + 5, ok: 3 * x + 5 <= 17 }));

  // ---------------------------------------------------------------- the inequalities, step by step (each a test on x)
  F.CHAINS = {
    ray: [(x) => 3 * x + 5 <= 17, (x) => 3 * x <= 12, (x) => x <= 4],
    linear: [(x) => 2 * x < 7 * x + 10, (x) => -5 * x < 10, (x) => x > -2],
    between: [(x) => 1 <= 2 * x + 3 && 2 * x + 3 < 11, (x) => -2 <= 2 * x && 2 * x < 8, (x) => -1 <= x && x < 4],
    quad: [(x) => x * x <= 2 * x + 8, (x) => x * x - 2 * x - 8 <= 0, (x) => (x + 2) * (x - 4) <= 0],
    repeated: [(x) => x * (x - 2) ** 2 * (x - 5) < 0],
    quotient: [(x) => x !== 3 && (3 + x) / (3 - x) >= 1, (x) => x !== 3 && (3 + x) / (3 - x) - 1 >= 0, (x) => x !== 3 && (3 + x - (3 - x)) / (3 - x) >= 0, (x) => x !== 3 && (2 * x) / (3 - x) >= 0],
    absIn: [(x) => Math.abs(x - 4) < 3, (x) => -3 < x - 4 && x - 4 < 3, (x) => 1 < x && x < 7],
    absOut: [(x) => Math.abs(2 * x - 1) >= 5, (x) => 2 * x - 1 <= -5 || 2 * x - 1 >= 5, (x) => x <= -2 || x >= 3],
    carnival: [(x) => 6 + 0.25 * x < 2 + 0.5 * x, (x) => 4 < 0.25 * x, (x) => 16 < x],
    medicine: [(F) => 10 <= (5 / 9) * (F - 32) && (5 / 9) * (F - 32) <= 25, (F) => 18 <= F - 32 && F - 32 <= 45, (F) => 50 <= F && F <= 77],
    yourTurn: [(x) => x * x >= x + 12, (x) => x * x - x - 12 >= 0, (x) => (x + 3) * (x - 4) >= 0],
    fence: [(x) => x * (50 - x) >= 600, (x) => 50 * x - x * x - 600 >= 0, (x) => x * x - 50 * x + 600 <= 0, (x) => (x - 20) * (x - 30) <= 0, (x) => 20 <= x && x <= 30],
  };
  // the solution of each, as interval text (AP.ivset reads it)
  F.SETS = {
    ray: '(-∞,4]', linear: '(-2,∞)', between: '[-1,4)', quad: '[-2,4]', repeated: '(0,2)∪(2,5)', quotient: '[0,3)',
    absIn: '(1,7)', absOut: '(-∞,-2]∪[3,∞)', carnival: '(16,∞)', medicine: '[50,77]', yourTurn: '(-∞,-3]∪[4,∞)', fence: '[20,30]',
  };
  // the tempting wrong answers the lesson names, each with a number that shows it wrong
  F.WRONG = {
    flipLt: () => -2 * 2 < -2 * 5,                        // −4 < −10 is false
    linearW1: (x) => x < -2,                              // x = 0 solves −5x < 10 but is not below −2
    quadW2: (x) => (x + 2) * (x - 4),                     // at −3 it is (−1)(−7) = 7 > 0
    repeatedAt2: (x) => x * (x - 2) ** 2 * (x - 5),       // 0 at x = 2
    quotientAt4: (x) => (3 + x) / (3 - x),                // 7/(−1) = −7 at x = 4
    yourTurnAt: (x) => [x * x, x + 12],                   // x = −5: 25 ≥ 7
  };
  F.carnival = { A: (x) => 6 + 0.25 * x, B: (x) => 2 + 0.5 * x, tie: 16, note: 20 };
  F.toF = (c) => (9 / 5) * c + 32;

  // ---------------------------------------------------------------- the real lines (span, ticks on wide and narrow stages; sn: a
  // shorter span on narrow stages, where −2 and −1 would crowd each other at one tick a unit). On a phone two negative numbers
  // one unit apart run together, so the numbers there go every 2 where that keeps every number the beat uses (its zeros, ends
  // and points), or are only the ones listed in nl (numbers on narrow stages): those, 0, and a few more where they don't crowd.
  F.lines = {
    ray: { span: [-2, 7], ticks: [1, 1], tn: [1, 2] },
    flip: { span: [-11, 6], ticks: [1, 1], tn: [1, 2], nl: [-10, -4, 0, 2, 5] },
    linear: { span: [-6, 4], ticks: [1, 1], tn: [1, 2] },
    between: { span: [-3, 6], ticks: [1, 1], tn: [1, 1], nl: [-1, 0, 2, 4, 6] },
    abs: { span: [-2, 9], sn: [0, 9], ticks: [1, 1], tn: [1, 1] },
    absOut: { span: [-6, 7], ticks: [1, 1], tn: [1, 2] },
    carnival: { span: [0, 30], ticks: [2, 4], tn: [2, 8] },
    medicine: { span: [30, 100], ticks: [5, 10], tn: [10, 20] },
    fence: { span: [0, 50], y: -10, ticks: [10, 10], tn: [10, 10] },
  };
  F.flip = { pts: [2, 5], k: -2, arc: 1.5 };
  // a point on the half-arc above the line from a to b (t from 0 to 1), as high as h
  F.arcAt = (a, b, h, t) => [a + (b - a) * t, h * Math.sin(Math.PI * t)];

  // ---------------------------------------------------------------- sign charts
  // zeros cut the span into pieces; each factor row shows its sign at the piece's test value; tn and nl: the numbers on a phone,
  // as for the lines above (the test values have their own gray numbers over the line)
  F.charts = {
    quad: {
      span: [-5, 7], zeros: [-2, 4], zc: ['text', 'lav'], tests: [-3, 0, 5], want: '≤', tn: [1, 2],
      rows: [{ tex: 'x + 2', color: 'text', f: (x) => x + 2 }, { tex: 'x - 4', color: 'lav', f: (x) => x - 4 }],
      product: { tex: '(x + 2)(x - 4)', f: (x) => (x + 2) * (x - 4) }, picks: [1],
    },
    repeated: {
      span: [-2, 7], zeros: [0, 2, 5], zc: ['text', 'lav', 'text'], tests: [-1, 1, 3, 6], want: '<', nl: [0, 1, 2, 3, 4, 5, 6, 7],
      rows: [{ tex: 'x', color: 'text', f: (x) => x }, { tex: '(x - 2)^2', color: 'lav', f: (x) => (x - 2) ** 2 }, { tex: 'x - 5', color: 'text', f: (x) => x - 5 }],
      product: { tex: 'x(x - 2)^2(x - 5)', f: (x) => x * (x - 2) ** 2 * (x - 5) }, picks: [1, 2],
    },
    quotient: {
      span: [-3, 5], zeros: [0, 3], zc: ['text', 'lav'], tests: [-1, 1, 4], want: '≥', undef: 3, nl: [-3, -1, 0, 1, 2, 3, 4, 5],
      rows: [{ tex: '2x', color: 'text', f: (x) => 2 * x }, { tex: '3 - x', color: 'lav', f: (x) => 3 - x }],
      product: { tex: '\\dfrac{2x}{3 - x}', tn: '2x / (3 - x)', f: (x) => (2 * x) / (3 - x) }, picks: [1],
    },
    yourTurn: {
      span: [-6, 6], zeros: [-3, 4], zc: ['text', 'lav'], tests: [-5, 0, 5], want: '≥', nl: [-6, -3, 0, 2, 4, 6],
      rows: [{ tex: 'x + 3', color: 'text', f: (x) => x + 3 }, { tex: 'x - 4', color: 'lav', f: (x) => x - 4 }],
      product: { tex: '(x + 3)(x - 4)', f: (x) => (x + 3) * (x - 4) }, picks: [0, 2],
    },
  };
  F.sign = (v) => (v > 0 ? '+' : '-');
  F.pieces = (span, zeros) => { const c = [span[0], ...zeros, span[1]]; return c.slice(1).map((b, i) => [c[i], b]); };
  F.mid = ([a, b]) => (a + b) / 2;
  // where the rows sit: wide stages put each row's name left of the span; narrow ones put it above its row, rows further apart
  F.chartGeo = (n, narrow) => {
    // on a phone each name sits over its row, so the rows are further apart (2.6 units, about 65 px at a phone's scale)
    const rowY = Array.from({ length: n }, (_, k) => (narrow ? -3.6 - 2.6 * k : -1.5 - k));
    const last = rowY[n - 1];
    const prodY = narrow ? last - 2.9 : last - 1.2;
    return { rowY, prodY, ruleY: last - (narrow ? 1.2 : 0.55), labelDy: narrow ? 1.15 : 0, cutTop: 0.3, cutBottom: prodY - 0.6, narrow };
  };
  // the chart's world box: the span (and the names' room on the left on wide stages), the line and its marks above, the rows
  F.chartBox = (c, narrow, left = 4) => {
    const g = F.chartGeo(c.rows.length, narrow);
    return [c.span[0] - (narrow ? 0.6 : left), g.cutBottom - (c.undef !== undefined ? 1 : 0.4), c.span[1] + 0.6, 1.8];
  };

  // the chart drawn on a real line L (browser only): gray dashed cuts at the zeros, each factor's name and its white signs
  // piece by piece, a gray rule, the product's row, gray test values above the pieces, blue frames round the product's chosen
  // pieces, and a gray "undefined" under a quotient's bad end. Every part is made here and put on stage by its own Anim.
  // Measured in px at the camera's scale now: a cut starts under the line's numbers (the zero's number is not crossed) and, on a
  // phone, where a row's name runs over it (the names sit over their rows there), it breaks round the name; a frame is tall
  // enough to clear its sign. On a phone a quotient's name is written on one line (product.tn),
  // so it keeps to its row's height.
  F.signChart = (ctx, c, o = {}) => {
    const narrow = ctx.narrow, u = ctx.uiScale, g = F.chartGeo(c.rows.length, narrow), P = F.pieces(c.span, c.zeros);
    const sS = o.signSize ?? (narrow ? 18 : 22), lS = o.labelSize ?? (narrow ? 14 : 19);
    const labX = narrow ? c.span[0] : c.span[0] - 0.6;
    const sc = ctx.scene, perPx = () => 1 / sc.cam.s;
    const L = (tex, at, size, color, x = {}) => new E.Label(tex, Object.assign({ at, size, color, z: 12 }, x));
    const texOf = (t) => t.replace(/\^2/g, `^{\\textcolor{${K.violet}}{2}}`), ptex = narrow && c.product.tn ? c.product.tn : c.product.tex;
    const name = (tex, y, color) => L(tex, [labX, y + g.labelDy], lS, color, { align: narrow ? 'left' : 'right' });
    const signs = (f, y) => P.map((p, i) => L(F.sign(f(c.tests[i])), [F.mid(p), y], sS, K.text));
    const R = { geo: g, pieces: P };
    // the names (and their px sizes) a cut may have to break round, on a phone
    const nameRows = [...c.rows.map((r, k) => ({ tex: texOf(r.tex), y: g.rowY[k] + g.labelDy })), { tex: texOf(ptex), y: g.prodY + g.labelDy }]
      .map((n) => Object.assign(n, root.W && narrow ? root.W.measure(n.tex, { tex: true, size: lS * u }) : { w: 0, h: 0 }));
    const numFoot = (narrow ? 8 + 13 * 1.1 + 3 : 8 + 15 * 1.1 + 3) * u; // px under the line: the foot of its numbers, and 3 px
    const cutParts = (z) => {
      const k = perPx(), top = -numFoot * k;
      const gaps = nameRows.filter((n) => labX + (n.w + 4 * u) * k > z).map((n) => [n.y - (n.h / 2 + 3 * u) * k, n.y + (n.h / 2 + 3 * u) * k]).sort((a, b) => b[1] - a[1]);
      const parts = [];
      let y = top;
      for (const [lo, hi] of gaps) { if (hi < y) parts.push([y, hi]); y = Math.min(y, lo); }
      parts.push([y, g.cutBottom]);
      return parts;
    };
    R.cuts = c.zeros.flatMap((z) => Array.from({ length: nameRows.length + 1 }, (_, i) => {
      const m = E.Line([z, g.cutTop], [z, g.cutBottom], { stroke: K.muted, width: 1.5, dash: '5 5', z: 3 });
      m.addUpdater(() => { const p = cutParts(z)[i]; m.pts = p ? [[z, p[0]], [z, p[1]]] : [[z, g.cutBottom], [z, g.cutBottom]]; });
      return m;
    }));
    R.names = c.rows.map((r, k) => name(texOf(r.tex), g.rowY[k], K[r.color]));
    R.signs = c.rows.map((r, k) => signs(r.f, g.rowY[k]));
    R.rule = E.Line([narrow ? c.span[0] : c.span[0] - 3.8, g.ruleY], [c.span[1], g.ruleY], { stroke: K.muted, width: 1, z: 3 });
    R.pname = name(texOf(ptex), g.prodY, K.text);
    R.psigns = signs(c.product.f, g.prodY);
    R.tests = c.tests.map((t) => L(`${t}`, [t, 0], narrow ? 13 : 16, K.muted, { dy: -34 * u }));
    const fh = () => Math.max(narrow ? 0.5 : 0.42, (0.35 * sS * u + 3) * perPx());
    R.frames = c.picks.map((i) => {
      const [a, b] = P[i], m = E.Poly([[a, 0], [b, 0], [b, 0], [a, 0]], { closed: true, stroke: K.truth, width: 2.5, z: 11 });
      m.addUpdater(() => { const h = fh(); m.pts = [[a + 0.15, g.prodY - h], [b - 0.15, g.prodY - h], [b - 0.15, g.prodY + h], [a + 0.15, g.prodY + h]]; });
      return m;
    });
    R.undef = c.undef === undefined ? null : L('\\text{undefined}', [c.undef, g.cutBottom], narrow ? 12 : 15, K.muted, { valign: 'top', dy: 2 * u });
    R.mobs = [...R.cuts, ...R.names, ...R.signs.flat(), R.rule, R.pname, ...R.psigns, ...R.tests, ...R.frames, ...(R.undef ? [R.undef] : [])];
    R.showCuts = () => E.LaggedStart(R.cuts.map((m) => E.Create(m, { runTime: 0.5 })), { lagRatio: 0.3 });
    R.showTests = () => E.LaggedStart(R.tests.map((m) => E.FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.4 });
    R.showRow = (k) => E.Succession([E.Write(R.names[k], { runTime: 0.4 }), E.LaggedStart(R.signs[k].map((m) => E.FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.45 })]);
    R.showProduct = () => E.Succession([E.Create(R.rule, { runTime: 0.4 }), E.Write(R.pname, { runTime: 0.5 }), E.LaggedStart(R.psigns.map((m) => E.FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.45 })]);
    R.showPicks = () => E.AnimGroup([...R.frames.map((m) => E.Create(m, { runTime: 0.6 })), ...(R.undef ? [E.FadeIn(R.undef, { runTime: 0.5 })] : [])]);
    // everything at once (a rebuild of a later beat, or the chart's second showing)
    R.showAll = () => E.Succession([R.showCuts(), R.showTests(), ...c.rows.map((_, k) => R.showRow(k)), R.showProduct()]);
    return R;
  };

  // ---------------------------------------------------------------- the carnival tickets (our drawing: a notch each side)
  F.ticket = ([x0, y0, x1, y1], r = 0.6, n = 8) => {
    const ym = (y0 + y1) / 2, pts = [[x0, y0], [x1, y0], [x1, ym - r]];
    for (let i = 1; i < n; i++) { const a = -Math.PI / 2 - (Math.PI * i) / n; pts.push([x1 + r * Math.cos(a), ym + r * Math.sin(a)]); }
    pts.push([x1, ym + r], [x1, y1], [x0, y1], [x0, ym + r]);
    for (let i = 1; i < n; i++) { const a = Math.PI / 2 - (Math.PI * i) / n; pts.push([x0 + r * Math.cos(a), ym + r * Math.sin(a)]); }
    pts.push([x0, ym - r]);
    return pts;
  };
  F.tickets = {
    wide: { A: [0, 0, 10, 5], B: [12, 0, 22, 5] },
    narrow: { A: [0, 7.6, 10, 12.6], B: [0, 0, 10, 5] },
    costDy: -1.4,
  };

  // ---------------------------------------------------------------- the next lesson's city (a copy of its street grid)
  F.city = { lo: 1, hi: 11, cafe: [6, 6], mia: [2, 3], leo: [10, 9], r: 5 };
  F.cup = (p) => ({ body: [[p[0] - 0.3, p[1] + 0.3], [p[0] - 0.22, p[1] - 0.32], [p[0] + 0.22, p[1] - 0.32], [p[0] + 0.3, p[1] + 0.3]], handle: { c: [p[0] + 0.3, p[1] + 0.03], r: 0.14 } });
  F.house = (p) => [[p[0] - 0.35, p[1] - 0.3], [p[0] + 0.35, p[1] - 0.3], [p[0] + 0.35, p[1] + 0.1], [p[0], p[1] + 0.42], [p[0] - 0.35, p[1] + 0.1]];

  // ---------------------------------------------------------------- the world boxes [x0, y0, x1, y1]
  F.W = {
    fence: [-9, -6, 46, 46],
    resolve: [-9, -14, 53, 36],
    ray: [-2.6, -1.4, 7.6, 2.4],
    flip: [-11.6, -1.4, 6.6, 2.8],
    linear: [-6.6, -1.4, 4.6, 2.4],
    between: [-3.6, -1.4, 6.6, 2.4],
    abs: [-2.6, -1.4, 9.6, 3],
    absOut: [-6.6, -1.4, 7.6, 2.4],
    tickets: [-1, -2.6, 23, 6.5],
    // an upright phone's boxes hold only world points (lesson.js adds the room for names and numbers in px)
    ticketsN: [0, -2.3, 10, 12.6],
    carnival: [-1, -1.4, 31, 2.6],
    medicine: [28, -1.4, 102, 2.6],
    teaser: [-0.9, -1.1, 12, 12],
    teaserN: [0.1, -0.1, 11.5, 11.5],
  };
  for (const [k, c] of Object.entries(F.charts)) {
    F.W[`chart_${k}`] = F.chartBox(c, false, k === 'yourTurn' || k === 'quad' ? 4 : 4.2);
    F.W[`chart_${k}N`] = F.chartBox(c, true);
    // the line alone (a phone's guess, when the boxes need the room under it)
    F.W[`line_${k}`] = [c.span[0] - 0.6, -1.4, c.span[1] + 0.6, 1.8];
  }

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
