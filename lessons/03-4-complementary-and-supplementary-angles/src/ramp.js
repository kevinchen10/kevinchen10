// The numbers of "Complementary and Supplementary Angles": the ramp picture, complements, supplements, the live
// angles, the "your turn" equation and the next lesson's page. Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.RAMP).
(function (root) {
  const RAD = Math.PI / 180;
  const clean = (v) => Math.round(v * 1e9) / 1e9;
  const R = {};

  R.ANGLE = 23;            // the ramp's angle with the ground
  R.WALL = 4;              // the house wall's height: D = (0, 0), C = (0, 4)
  R.D = [0, 0];
  R.C = [0, R.WALL];
  R.B = [clean(-R.WALL / Math.tan(R.ANGLE * RAD)), 0];   // the foot of the ramp, -9.423
  R.A = [-12, 0];          // a point on the ground beyond B
  R.LENGTH = clean(Math.hypot(R.B[0], R.WALL));           // the ramp's length, about 10.23

  R.complement = (x) => clean(90 - x);
  R.supplement = (x) => clean(180 - x);
  // a point s along the ramp from its foot B
  R.rampPoint = (s) => [clean(R.B[0] + s * Math.cos(R.ANGLE * RAD)), clean(s * Math.sin(R.ANGLE * RAD))];

  // the three angles in the picture
  R.angles = () => ({ ground: R.ANGLE, wall: R.complement(R.ANGLE), far: R.supplement(R.ANGLE) });

  // the guess at the top of the ramp: the value counts from the wall (down) toward the ramp
  R.GUESS = { base: -90, dir: -1, range: [0, 120], r: 2.6 };
  R.wallValue = () => R.complement(R.ANGLE);
  R.wallClose = (g) => Math.abs(g - R.wallValue()) <= 8;
  // the point a learner taps for a value g, 2.2 out from C
  R.guessPoint = (g, r = 2.2) => {
    const h = (R.GUESS.base + R.GUESS.dir * g) * RAD;
    return [clean(R.C[0] + r * Math.cos(h)), clean(R.C[1] + r * Math.sin(h))];
  };

  // three angles: A is given, B complements A, C complements B
  R.chain = (a = 42) => { const b = R.complement(a); const c = R.complement(b); return { a, b, c, sumAC: a + c }; };
  // the friend's three angles and what their sums say
  R.THREE = [30, 90, 60];
  R.pairs = (xs = R.THREE) => {
    const out = [];
    for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) out.push({ i, j, sum: xs[i] + xs[j] });
    return out;
  };
  R.kind = (sum) => (sum === 90 ? 'complementary' : sum === 180 ? 'supplementary' : 'neither');

  // an angle whose supplement is k times the angle: x + k x = 180
  R.supplementTimes = (k) => clean(180 / (1 + k));
  // the kind of an angle in degrees
  R.sortKind = (deg) => (deg < 90 ? 'acute' : deg === 90 ? 'right' : deg < 180 ? 'obtuse' : 'straight');
  // what the three cards describe, for an acute angle such as 23
  R.cards = (x = R.ANGLE) => [
    { id: 'c1', says: 'the supplement of an acute angle', kind: R.sortKind(R.supplement(x)) },
    { id: 'c2', says: 'the complement of an acute angle', kind: R.sortKind(R.complement(x)) },
    { id: 'c3', says: 'an angle equal to its own supplement', kind: R.sortKind(R.supplementTimes(1)) },
  ];

  // the live acute angle (kinds-live): its complement and supplement, and their kinds
  R.KIND_RANGE = [10, 80];
  R.acuteParts = (x) => ({ x, comp: R.complement(x), supp: R.supplement(x), compKind: R.sortKind(R.complement(x)), suppKind: R.sortKind(R.supplement(x)) });
  // the live chain (chain-drag): A is dragged, B complements A, C complements B
  R.CHAIN_RANGE = [10, 80];

  // the next lesson's page in Chinese (as the next lesson shows it): lines AB and CD cross at O
  const heading = (from, to) => clean(Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD);
  const PAGE = { O: [0, 2.9], A: [-3.2, 4.1], B: [3.2, 1.7], C: [-2.6, 1.1], D: [2.6, 4.7], top: 6.4, bottom: -6.4, bottomNarrow: -8.1, halfNarrow: 4.8, halfWide: 6 };
  PAGE.h = { A: heading(PAGE.O, PAGE.A), B: heading(PAGE.O, PAGE.B), C: heading(PAGE.O, PAGE.C), D: heading(PAGE.O, PAGE.D) };
  PAGE.rowY = (r) => clean(-0.1 - 0.9 * r);
  // seven lines, top to bottom: zh = Chinese words (gray), tex = math (white); a piece marked br starts a new row when narrow
  PAGE.lines = [
    [{ zh: '定理　对顶角相等。' }],
    [{ zh: '已知：直线' }, { tex: 'AB' }, { zh: '、' }, { tex: 'CD' }, { zh: '相交于点' }, { tex: 'O' }, { zh: '。' }],
    [{ zh: '求证：' }, { tex: '\\angle AOD=\\angle BOC' }, { zh: '，' }, { tex: '\\angle AOC=\\angle BOD', br: true }, { zh: '。' }],
    [{ zh: '证明：' }, { tex: '\\angle AOD+\\angle AOC=2\\angle R' }, { zh: '，' }],
    [{ zh: '　　　' }, { tex: '\\angle BOC+\\angle AOC=2\\angle R' }, { zh: '，' }],
    [{ tex: '\\therefore\\ \\angle AOD=\\angle BOC' }, { zh: '（等量减等量，差相等）。', br: true }],
    [{ zh: '同理' }, { tex: '\\angle AOC=\\angle BOD' }, { zh: '。' }],
  ];
  // the rows of the page: [{ k (line), pieces, indent }]
  PAGE.rows = (narrow) => {
    const rows = [];
    PAGE.lines.forEach((ln, k) => {
      let cur = { k, pieces: [], indent: false };
      rows.push(cur);
      for (const pc of ln) {
        if (pc.br && narrow) { cur = { k, pieces: [], indent: true }; rows.push(cur); }
        cur.pieces.push(pc);
      }
    });
    return rows;
  };
  R.PAGE = PAGE;

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
  else root.RAMP = R;
})(typeof window !== 'undefined' ? window : globalThis);
