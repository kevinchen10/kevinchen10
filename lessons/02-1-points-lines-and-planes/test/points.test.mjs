// The pure numbers of the lesson (src/points.js): where the posts and points sit, and the counts of lines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = require('../src/points.js');
const G = require('../../shared/src/geom.js');
const at = (list, id) => list.find((x) => x[0] === id)[1];

test('three of the four posts lie on one line and the third is 0.70 off it', () => {
  const [p1, p2, p3, p4] = P.POSTS.map((x) => x[1]);
  assert.ok(G.collinear(p1, p2, p4), 'P1, P2 and P4 are collinear');
  assert.ok(!G.collinear(p1, p2, p3) && !G.collinear(p1, p3, p4) && !G.collinear(p2, p3, p4), 'P3 is on no line through two others');
  assert.ok(Math.abs(P.distToLine(p1, p4, p3) - 0.7) < 0.01, `P3 is ${P.distToLine(p1, p4, p3)} off the line`);
  assert.equal(P.ODD, 'P3');
});
test('the foot of the gap mark is on the string', () => {
  const [p1, , p3, p4] = P.POSTS.map((x) => x[1]);
  const f = P.footOnLine(p1, p4, p3);
  assert.ok(G.collinear(p1, p4, f, 1e-9));
  assert.ok(Math.abs(Math.hypot(f[0] - p3[0], f[1] - p3[1]) - P.distToLine(p1, p4, p3)) < 1e-9);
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
