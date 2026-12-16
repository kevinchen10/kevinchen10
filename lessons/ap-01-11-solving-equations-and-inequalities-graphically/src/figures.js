// Shapes and numbers for "Solving Equations and Inequalities Graphically" (window.FIG): the colors, every graph the lesson
// draws (as a base for AP.curve), the numbers it reads from them, the teaser's lamp and book, and every world box it frames.
// World units are plane units, y up. The quantity colors: white the first graph (one side of an equation, or everything moved
// to one side), the axes and settled results; lavender the second graph (the other side); gold the x-values read from a graph
// (a dashed drop and its number); pink heights (where two graphs meet, and c in y = x² − 6x + c); blue the revealed solutions
// (crossing dots, the part of a graph that solves an inequality, the interval on the x-axis); gray the grid, notes and the
// tempting interval of the your turn.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the graphs (bases for AP.curve: y = a·base(b(x − h)) + k)
  F.hook = (x) => x * (x - 4) ** 2; // x³ − 8x² + 16x, the hook's left side
  F.root3 = (x) => 3 * Math.sqrt(x); // 3√x, its right side
  F.hookD = (x) => x * (x - 4) ** 2 - 3 * Math.sqrt(x); // everything moved to one side (x ≥ 0)
  F.sq = (x) => x * x;
  F.lin = (x) => x;
  F.quad = (x) => x * x - 2 * x - 3; // (x + 1)(x − 3)
  F.cubic = (x) => x ** 3 - 4 * x ** 2 + 2;
  F.par = (x) => 2.5 * x * x + 0.5 * x - 2;
  F.line2 = (x) => 1 - 1.5 * x;
  F.parOne = (x) => 2.5 * x * x + 2 * x - 3; // par − line2
  F.yt = (x) => (x + 1) * (x - 1) * (x - 2); // x³ − 2x² − x + 2
  // the function AP.curve draws for a base and its params
  F.at = (base, p = {}) => { const { a = 1, b = 1, h = 0, k = 0 } = p; return (x) => a * base(b * (x - h)) + k; };
  // the zeros of f on [lo, hi]: a scan every 0.005 and bisection (a touch without a sign change is not found)
  F.roots = (f, lo, hi, step = 0.005) => {
    const out = [];
    for (let x = lo; x < hi; x += step) {
      const fa = f(x), fb = f(x + step);
      if (fa === 0) { out.push(x); continue; }
      if (Math.sign(fa) * Math.sign(fb) < 0) {
        let a = x, b = x + step;
        for (let k = 0; k < 60; k++) { const c = (a + b) / 2; if (Math.sign(f(c)) === Math.sign(f(a))) a = c; else b = c; }
        out.push((a + b) / 2);
      }
    }
    return out;
  };
  // y = x² − 6x + c is the square slid to the vertex (3, c − 9); its crossings and how many there are
  F.quadParams = (c) => ({ h: 3, k: c - 9 });
  F.quadXs = (c) => { const d = 9 - c; return d > 1e-9 ? [3 - Math.sqrt(d), 3 + Math.sqrt(d)] : Math.abs(d) <= 1e-9 ? [3] : []; };
  F.crossings = (c) => F.quadXs(c).length;
  // a number to two decimals with a true minus
  F.r2 = (v) => { const r = Math.round(v * 100) / 100; return (r < 0 ? '−' : '') + String(Math.abs(r)); };

  // ---------------------------------------------------------------- the examples
  F.ex = {
    hook: { sols: [0, 0.03647, 2.64136, 5.14978], dip: [0.0089, -0.141] },
    two: { params: { a: 2, h: 3.5 } }, // y = 2x − 7
    quads: { cs: [7, 9, 11] },
    cExp: { lo: -4, hi: 3, snap: 0.5, start: -4 }, // the vertex (3, c − 9) on (3, −4)–(3, 3): c from 5 to 12
    lines: { left: { a: -2, k: 6 }, right: { a: 3, k: -8 }, diff: { a: -5, k: 14 }, meet: [2.8, 0.4] },
    twoGraph: { meets: [[-1.57, 3.35], [0.77, -0.15]] },
    cubic: { roots: [-0.66, 0.79, 3.87] },
    yt: {
      roots: [-1, 1, 2], turns: [[-0.215, 2.113], [1.549, -0.631]], barY: -2.6,
      answer: '(-∞,-1]∪[1,2]',
      hints: [
        ['[-1,2]', 'Test x = 0: 0 ≤ −2 is false. A cubic isn’t a U: between −1 and 1 this one is above the axis.'],
        ['[1,2]', 'That stretch is right, but left of −1 the cubic is below the axis too: it rises from far below.'],
        ['[-1,1]∪[2,∞)', 'Those are the stretches on or above the axis (≥ 0). We want on or below.'],
      ],
    },
    teaser: { lamp: [0, 2], x: [1, 3], book: { w: 0.3, h: 1.2 }, lux: 900 },
  };

  // ---------------------------------------------------------------- world boxes [x0, y0, x1, y1]
  F.W = {
    hook: [-1, -1.5, 6.5, 11],
    two: [-1, -3, 6, 5],
    quads: [-1, -5, 7, 8],
    lines: [-1, -4, 5, 8],
    window: [0.5, -7, 6.3, 7],
    zoom1: [2.4, -0.6, 2.9, 0.6],
    zoom2: [2.62, -0.06, 2.66, 0.06],
    zoom3: [5.13, -0.06, 5.17, 0.06],
    below: [-3, -5, 5, 6],
    twoGraph: [-3, -3, 2.5, 6],
    cubic: [-2, -9, 5, 5],
    yt: [-2.5, -3.5, 3.2, 3.5],
    whole: [-1, -7.5, 6.5, 7.5],
    hidden: [-0.01, -0.2, 0.05, 0.08],
    teaser: [-1, -0.5, 4, 3.5],
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
