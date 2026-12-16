// Shapes and numbers for "Complex Numbers" (window.FIG): the colors, the real line of the explore (x and the value
// x² − 6x + 13 on one line), the loop of powers of i, the table of real and imaginary parts, the teaser's reservoir, a little
// complex arithmetic the tests check every example with, and every world box the lesson frames. World units are real-line
// units (the line, the loop and the table) or the reservoir's own units, y up. The quantity colors: white numbers, signs, the
// line and settled results; gold every real part; pink every imaginary part with its i; violet (periwinkle) the exponent of a
// power of i; lavender the value x² − 6x + 13 beside x (only where no complex number is on stage); blue the truth at its
// reveal; gray notes, the "never reached" brace, struck candidates and the "× i" arcs.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };
  F.pts = (b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];

  // ---------------------------------------------------------------- complex numbers as [re, im]
  const cx = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    conj: (a) => [a[0], -a[1]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; const t = cx.mul(a, cx.conj(b)); return [t[0] / d, t[1] / d]; },
    // the principal square root of a real number: i√r for a negative one
    sqrt: (r) => (r >= 0 ? [Math.sqrt(r), 0] : [0, Math.sqrt(-r)]),
  };
  F.cx = cx;
  // iⁿ for a whole n ≥ 0, exactly: it depends only on n mod 4
  F.ipow = (n) => [[1, 0], [0, 1], [-1, 0], [0, -1]][((n % 4) + 4) % 4];

  // ---------------------------------------------------------------- the hook's value and the explore's line
  F.v = (x) => x * x - 6 * x + 13;
  F.line = { span: [-2, 21], x0: -1, x1: 7, snap: 0.1, start: 0, need: 3 };

  // ---------------------------------------------------------------- the loop of powers of i (no axes: a cycle)
  // Four spots 1, i, −1, −i at a diamond's corners; four gray arcs inside them, each one "× i", counterclockwise; the pointer
  // rides the arcs' circle, so at each spot it sits just inside the spot's label. Each spot's stack of powers sits outward.
  const SPOT_R = 1.8, ARC_R = 1.25, TRIM = 20;
  const rad = (d) => (d * Math.PI) / 180;
  const polar = (r, d) => [r * Math.cos(rad(d)), r * Math.sin(rad(d))];
  F.loop = {
    spotR: SPOT_R, arcR: ARC_R,
    spots: [
      { tex: '1', z: [1, 0], p: [SPOT_R, 0], stackAt: [2.3, 0], align: 'left' },
      { tex: 'i', z: [0, 1], p: [0, SPOT_R], stackAt: [0, 2.55], align: 'center' },
      { tex: '-1', z: [-1, 0], p: [-SPOT_R, 0], stackAt: [-2.45, 0], align: 'right' },
      { tex: '-i', z: [0, -1], p: [0, -SPOT_R], stackAt: [0, -2.6], align: 'center' },
    ],
    // arc k runs from spot k to spot k + 1
    arcs: [0, 1, 2, 3].map((k) => ({
      pts: Array.from({ length: 25 }, (_, j) => polar(ARC_R, k * 90 + TRIM + ((90 - 2 * TRIM) * j) / 24)),
      label: polar(ARC_R + 0.55, k * 90 + 45),
    })),
    // on an upright phone the side spots keep their stacks just under their labels, so the loop is narrower and drawn larger
    narrowStack: [[1.85, -0.62], [0, 2.45], [-1.85, -0.62], [0, -2.55]],
    // the pointer after t steps (t may be fractional)
    at: (t) => polar(ARC_R, t * 90),
    // the powers each spot holds after n steps (1 … n), plus any extra exponents: [right, top, left, bottom]
    stack: (n, extra = []) => {
      const s = [[], [], [], []];
      for (let k = 1; k <= n; k++) s[k % 4].push(k);
      for (const e of extra) s[e % 4].push(e);
      return s;
    },
  };

  // ---------------------------------------------------------------- the table of parts
  F.parts = {
    rows: [
      { tex: '4 - 7i', re: '4', im: '-7', z: [4, -7] },
      { tex: '-\\tfrac{3}{4} + \\tfrac{1}{2}i', re: '-\\tfrac{3}{4}', im: '\\tfrac{1}{2}', z: [-0.75, 0.5] },
      { tex: '5i', re: '0', im: '5', z: [0, 5] },
      { tex: '-9', re: '-9', im: '0', z: [-9, 0] },
    ],
    // three columns: number, real part, imaginary part
    wide: { cols: [0, 4.2, 7.6], head: 4.4, rows: [3.4, 2.4, 1.4, 0.4] },
    // on an upright phone each number takes two lines: the number, and its two parts under it
    // (the imaginary column's x is set on stage, so it ends just inside the Continue zone)
    tall: { rows: [9, 6.5, 4, 1.5], dx: 0.3, dy: 1.2 },
  };

  // ---------------------------------------------------------------- the teaser's reservoir (the next lesson's hook)
  // As the next lesson draws it, with gray outlines only: the bank, the floor, the dam with gates A and B, the water line.
  F.res = {
    bank: [[-4, 10], [2, 0]], floor: [[2, 0], [20, 0]], dam: [20, 0, 22, 11],
    gateA: [20, 6.2, 22, 7.8], gateB: [20, 3.4, 22, 4.2], level: 9,
    labA: [23, 7], labB: [23, 3.8], together: [21, 11.7],
  };
  F.res.bankX = (y) => { const [[x0, y0], [x1, y1]] = F.res.bank; return x0 + ((x1 - x0) * (y0 - y)) / (y0 - y1); };
  F.res.box = [-5, -1, 28, 12.4];
  // on an upright phone the bank comes closer to the dam (as the next lesson draws it there), so the sketch is larger; its box
  // runs from the bank to just past the gates' names (their text runs on in px, into the camera's side margin)
  F.resNarrow = Object.assign({}, F.res, { bank: [[10, 10], [13, 0]], floor: [[13, 0], [20, 0]], box: [9.8, -1, 24.4, 12.4] });
  F.resNarrow.bankX = (y) => { const [[x0, y0], [x1, y1]] = F.resNarrow.bank; return x0 + ((x1 - x0) * (y0 - y)) / (y0 - y1); };
  F.resOf = (narrow) => (narrow ? F.resNarrow : F.res);

  // ---------------------------------------------------------------- world boxes [x0, y0, x1, y1]
  F.W = {
    line: [-3, -2.8, 22, 2.6],
    loop: [-4.2, -3.2, 4.2, 3.2],
    // an upright phone frames the loop and the tall table by their world points only: the stacks, the spot names and the
    // parts' text run on in px into the camera's side margin, so the figure spans the width between Back and Continue
    loopNarrow: [-2.15, -3.1, 2.15, 3.1],
    parts: [-1.6, -0.4, 9.2, 5],
    partsTall: [-0.1, 0, 7, 10.2],
    teaser: [-5, -1, 28, 12.4],
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
