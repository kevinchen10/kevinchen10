// The numbers of "Complementary and Supplementary Angles": the ramp picture, complements, supplements and the
// "your turn" equation. Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.RAMP).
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

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
  else root.RAMP = R;
})(typeof window !== 'undefined' ? window : globalThis);
