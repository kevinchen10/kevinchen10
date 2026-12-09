// The pure numbers of the lesson (src/points.js): where the posts and points sit, and the counts of lines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../src/points.js');
const G = require('../../shared/src/geom.js');
const at = (list, id) => list.find((x) => x[0] === id)[1];

test('A, B and C are noncollinear: C is 2.9 off the line through A and B', () => {
  const { A, B, C } = P.ABC;
  assert.ok(!G.collinear(A, B, C), 'no line holds A, B and C');
  assert.ok(Math.abs(P.distToLine(A, B, C) - 2.9) < 0.01, `C is ${P.distToLine(A, B, C)} off the line`);
});
test('the foot of the gap mark is on line AB, where C slides to make the three collinear', () => {
  const { A, B, C } = P.ABC;
  const f = P.footOnLine(A, B, C);
  assert.ok(G.collinear(A, B, f, 1e-9));
  assert.ok(Math.abs(Math.hypot(f[0] - C[0], f[1] - C[1]) - P.distToLine(A, B, C)) < 1e-9);
});
test('as m turns, its one crossing with l stays on l and on m, and on the stage', () => {
  const { Q, psi0, psi1, psi2 } = P.ONCE;
  const c0 = P.crossAt(psi0);
  assert.ok(Math.hypot(c0[0] + 3, c0[1]) < 1e-9, 'm starts through A = (-3, 0)');
  for (const [from, to] of [[psi0, psi1], [psi1, psi2]]) {
    for (let k = 0; k <= 40; k++) {
      const psi = from + (to - from) * k / 40, c = P.crossAt(psi);
      assert.ok(Math.abs(c[1] - 0.3 * (c[0] + 3)) < 1e-9, 'on l');
      assert.ok(Math.abs((c[0] - Q[0]) * Math.sin(psi) - (c[1] - Q[1]) * Math.cos(psi)) < 1e-9, 'on m');
      assert.ok(c[0] >= -3.01 && c[0] <= 4.6 && Math.abs(c[1]) <= 2.4, `crossing ${c} stays on the stage`);
    }
  }
});
test('the point sets keep every three apart from a line', () => {
  for (const [name, set, min] of [['three', P.THREE, 1], ['four', P.FOUR, 1], ['five', P.FIVE, 2.2], ['six', P.SIX, 1], ['ten', P.TEN, 0.5]]) {
    assert.ok(!P.anyThreeCollinear(set), `${name}: some three are collinear`);
    assert.ok(P.minSeparation(set) >= min, `${name}: three points are only ${P.minSeparation(set).toFixed(2)} from a line`);
  }
  assert.deepEqual([P.THREE.length, P.FOUR.length, P.FIVE.length, P.SIX.length, P.TEN.length], [3, 4, 5, 6, 10]);
});
test('the ten points are a regular decagon of radius 4', () => {
  for (const [, p] of P.TEN) assert.ok(Math.abs(Math.hypot(p[0], p[1]) - 4) < 1e-9);
  const sides = P.TEN.map(([, p], k) => Math.hypot(p[0] - P.TEN[(k + 1) % 10][1][0], p[1] - P.TEN[(k + 1) % 10][1][1]));
  assert.ok(Math.max(...sides) - Math.min(...sides) < 1e-9, 'all ten sides are equal');
});
test('the numbers of lines: 3, 6, 10, 15 and 45', () => {
  assert.deepEqual([3, 4, 5, 6, 10].map(P.linesFor), [3, 6, 10, 15, 45]);
  for (const n of [3, 4, 5, 6, 10]) assert.equal(P.pairsOf([...Array(n).keys()]).length, P.linesFor(n));
  assert.equal(P.tenTimesNine, 90, 'the tempting answer');
  assert.equal(P.tenTimesNine / 2, 45);
  assert.equal(P.FIVE_CLIP[0] < P.FIVE[0][1][0], true);
});
test('the count line puts 15 at world x = 0 and 12 at x = -1.5', () => {
  const c = P.COUNT_LINE, x = (v) => c.at + c.unit * v;
  assert.equal(x(15), 0);
  assert.equal(x(12), -1.5);
  assert.deepEqual(c.span, [0, 30]);
});
test('every desert line is long, straight, inside the box, and the eight cross at different angles', () => {
  const lines = P.desertLines();
  assert.equal(lines.length, 8);
  const angles = new Set();
  for (const [a, b] of lines) {
    for (const p of [a, b]) assert.ok(p[0] >= P.DESERT[0] && p[0] <= P.DESERT[2] && p[1] >= P.DESERT[1] && p[1] <= P.DESERT[3]);
    assert.ok(Math.hypot(b[0] - a[0], b[1] - a[1]) > 7, 'long');
    angles.add(Math.round((Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + 360) % 180));
  }
  assert.equal(angles.size, 8, 'eight different directions');
});
test('the dog’s mouth spans 3 inches, from 6 to 9', () => {
  assert.deepEqual(P.MOUTH, [6, 9]);
  assert.equal(P.MOUTH[1] - P.MOUTH[0], 3);
});
