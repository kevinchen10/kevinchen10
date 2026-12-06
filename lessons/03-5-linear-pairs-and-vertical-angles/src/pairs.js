// The numbers and pure maths of "Linear Pairs and Vertical Angles" (window.PAIRS; also loads in Node for the tests).
// Angles are degrees; a heading is counterclockwise from +x, y up.
(function (root) {
  const RAD = Math.PI / 180;
  const clean = (v) => Math.round(v * 1e9) / 1e9;
  const heading = (from, to) => clean(Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD);
  const gap = (a, b) => { let d = (((a - b) % 360) + 360) % 360; if (d > 180) d = 360 - d; return clean(d); };

  // the page: lines AB and CD cross at O
  const PAGE = { O: [0, 2.9], A: [-3.2, 4.1], B: [3.2, 1.7], C: [-2.6, 1.1], D: [2.6, 4.7], top: 6.4, bottom: -6.4, bottomNarrow: -8.1, halfNarrow: 4.8, halfWide: 6 };
  PAGE.h = { A: heading(PAGE.O, PAGE.A), B: heading(PAGE.O, PAGE.B), C: heading(PAGE.O, PAGE.C), D: heading(PAGE.O, PAGE.D) };
  // the four angles at O: AOD and BOC are vertical angles, AOC and BOD are the other pair
  PAGE.angles = { AOD: gap(PAGE.h.A, PAGE.h.D), BOC: gap(PAGE.h.B, PAGE.h.C), AOC: gap(PAGE.h.A, PAGE.h.C), BOD: gap(PAGE.h.B, PAGE.h.D) };
  // seven lines of the page, top to bottom, in our own words: zh = Chinese words (gray), tex = math (white); gloss = what it says in English
  PAGE.lineY = (k) => clean(-0.1 - 0.9 * k);
  // on a narrow screen a line marked br wraps there: the rows of each line, the row of each line's first piece
  PAGE.rowY = (r) => clean(-0.1 - 0.9 * r);
  PAGE.lines = [
    { pieces: [{ zh: '定理　对顶角相等。' }], gloss: 'Theorem: vertical angles are equal.' },
    { pieces: [{ zh: '已知：直线' }, { tex: 'AB' }, { zh: '、' }, { tex: 'CD' }, { zh: '相交于点' }, { tex: 'O' }, { zh: '。' }], gloss: 'Given: lines AB and CD meet at O.' },
    { pieces: [{ zh: '求证：' }, { tex: '\\angle AOD=\\angle BOC' }, { zh: '，' }, { tex: '\\angle AOC=\\angle BOD', br: true }, { zh: '。' }], gloss: 'Prove: ∡AOD = ∡BOC, ∡AOC = ∡BOD.' },
    { pieces: [{ zh: '证明：' }, { tex: '\\angle AOD+\\angle AOC=2\\angle R' }, { zh: '，' }], gloss: '∠AOD and ∠AOC: a linear pair, 180°.' },
    { pieces: [{ zh: '　　　' }, { tex: '\\angle BOC+\\angle AOC=2\\angle R' }, { zh: '，' }], gloss: '∠BOC and ∠AOC: a linear pair, 180°.' },
    { pieces: [{ tex: '\\therefore\\ \\angle AOD=\\angle BOC' }, { zh: '（等量减等量，差相等）。', br: true }], gloss: 'So ∡AOD = ∡BOC: take ∡AOC from both.' },
    { pieces: [{ zh: '同理' }, { tex: '\\angle AOC=\\angle BOD' }, { zh: '。' }], gloss: 'Likewise ∡AOC = ∡BOD.' },
  ];

  // the rows of the first `upTo` lines: [{ k (line), pieces, indent }]; br pieces start a new row only when narrow
  PAGE.rows = (narrow, upTo = 7) => {
    const rows = [];
    PAGE.lines.slice(0, upTo).forEach((ln, k) => {
      let cur = { k, pieces: [], indent: false };
      rows.push(cur);
      for (const pc of ln.pieces) {
        if (pc.br && narrow) { cur = { k, pieces: [], indent: true }; rows.push(cur); }
        cur.pieces.push(pc);
      }
    });
    return rows;
  };
  // a linear pair on a protractor: OC at 0, OA at 180, OB at b
  const linearPair = (b) => ({ AOB: clean(180 - b), BOC: clean(b) });
  // two crossing lines SY and RT (R opposite T, Y opposite S): the four angles
  const crossing = (s, t) => ({ SOT: gap(s, t), TOY: gap(t, s + 180), YOR: gap(s + 180, t + 180), ROS: gap(t + 180, s) });
  // a0 + a1 x = b0 + b1 x  ->  x
  const solve = (a0, a1, b0, b1) => clean((b0 - a0) / (a1 - b1));
  // lines FB and AL cross at E: F at 20, A at 124, B at 200, L at 304 (the angles are x + 120 and 24 - 5x)
  const FEBAL = { F: 20, A: 124, B: 200, L: 304 };
  FEBAL.x = solve(120, 1, 24, -5);
  FEBAL.fea = clean(FEBAL.x + 120);
  FEBAL.bel = clean(24 - 5 * FEBAL.x);
  // the ramp of the previous lesson (23 degrees at its foot) and a gable roof whose ridge angle is 157
  const RAMP = (() => {
    const deg = 23, wall = 2.4, ridgeDeg = 157, half = 1.75;
    const wallX = clean(wall / Math.tan(deg * RAD));
    const rise = clean(half * Math.tan(((180 - ridgeDeg) / 2) * RAD));
    const eaveL = [wallX, wall], eaveR = [clean(wallX + 2 * half), wall], ridge = [clean(wallX + half), clean(wall + rise)];
    const ridgeAngle = gap(heading(ridge, eaveL), heading(ridge, eaveR));
    return { deg, wall, wallX, foot: [0, 0], eaveL, eaveR, ridge, ridgeAngle, foot23: deg };
  })();
  // the impossible cube of the teaser: two squares, the back one shifted; the crossings are the two places the squares' edges meet
  const CUBE = { s: 3, off: 1.4, gap: 0.2 };

  const PAIRS = { RAD, heading, gap, PAGE, linearPair, crossing, solve, FEBAL, RAMP, CUBE };
  if (typeof module !== 'undefined' && module.exports) module.exports = PAIRS;
  else root.PAIRS = PAIRS;
})(typeof window !== 'undefined' ? window : globalThis);
