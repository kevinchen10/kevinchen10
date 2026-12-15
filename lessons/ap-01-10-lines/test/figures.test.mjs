// The lesson's own numbers, checked in Node: the pool of the hook and its line, every example's slope and line, the turned
// triangle, the right angle of PRQ, the your turn and its tempting wrong line, the teaser's meeting points, and the world boxes
// (each holds what the lesson draws in it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const W = FIG.W, X = FIG.ex;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const inside = (p, b, m = 0) => p[0] >= b[0] + m && p[0] <= b[2] - m && p[1] >= b[1] + m && p[1] <= b[3] - m;

test('the pool: 3 ft at 2 h and 6 ft at 6 h on the line y = 3/4 t + 1.5; it started 1.5 ft deep', () => {
  const { P, Q } = FIG.pool;
  assert.deepEqual([P, Q], [[2, 3], [6, 6]]);
  assert.equal(FIG.depth(2), 3);
  assert.equal(FIG.depth(6), 6);
  assert.equal(FIG.depth(0), 1.5);
  assert.equal(FIG.slope(P, Q), 0.75);
  assert.equal(FIG.icpt(P, 0.75), 1.5);
  // the tempting starts: empty would need 1.5 ft an hour and give 9 ft at 6 h; 1 ft an hour from 3 ft at 2 h gives 7 ft at 6 h
  assert.equal(0 + FIG.emptyRate * 2, 3);
  assert.equal(FIG.emptyRate * 6, 9);
  assert.equal(3 + FIG.oneFootRate * 4, 7);
  assert.equal(3 - 2 * FIG.oneFootRate, 1);
  for (const p of [P, Q, [0, 1.5], [0, 0]]) assert.ok(inside(p, W.plane), `${p} in the pool plane`);
  assert.ok(inside([6, 9], W.resolve), 'the empty start\'s 9 ft at 6 h is in resolve\'s box');
  assert.ok(!inside([6, 9], W.plane));
});

test('A(−2, 4) and B(4, 1): slope −1/2; every point B slides to is on y = −1/2 x + 3 and gives the same slope', () => {
  const { A, B, slides } = X.AB;
  assert.equal(FIG.slope(A, B), -0.5);
  assert.equal(FIG.icpt(A, -0.5), 3);
  for (const q of [B, ...slides]) { assert.equal(FIG.lineAt(A, -0.5)(q[0]), q[1]); assert.equal(FIG.slope(A, q), -0.5); assert.ok(inside(q, W.ab)); }
  assert.deepEqual([B[0] - A[0], B[1] - A[1]], [6, -3]);
});

test('the four lines: slopes 1, −2, 0 and a vertical line x = −3; all cross the box', () => {
  const f = X.four;
  assert.deepEqual(f.map((l) => l.m), [1, -2, 0, undefined]);
  assert.equal(f[3].x, -3);
  for (const l of f.slice(0, 3)) assert.ok(inside([0, l.b], W.four));
});

test('point-slope: P1(1, 1) with slope 1/2; P slides 5 → 7 → −3 and stays in the box', () => {
  const { P1, m, xs } = X.ps;
  const y = FIG.lineAt(P1, m);
  assert.equal(y(1), 1);
  assert.equal(FIG.icpt(P1, m), 0.5);
  for (const x of xs) assert.ok(inside([x, y(x)], W.ps), `P at x = ${x}`);
  assert.equal(y(-3), -1);
});

test('sketch: from (2, −3), 3 right and 1 down reach (5, −4); the line is y = −1/3 x − 7/3', () => {
  const { P, m, Q } = X.sketch;
  assert.ok(near(FIG.slope(P, Q), m));
  assert.ok(near(FIG.icpt(P, m), -7 / 3));
  for (const p of [P, Q]) assert.ok(inside(p, W.sketch));
});

test('two points (−1, 1) and (2, 7): slope 2, y = 2x + 3 from either point; y − 1 = 2(x − 1) misses (2, 7)', () => {
  const { P, Q } = X.two;
  assert.equal(FIG.slope(P, Q), 2);
  assert.equal(FIG.icpt(P, 2), 3);
  assert.equal(FIG.icpt(Q, 2), 3);
  assert.equal(1 + 2 * (2 - 1), 3, 'the wrong sign gives 3 at x = 2, not 7');
  for (const p of [P, Q]) assert.ok(inside(p, W.two));
});

test('slope-intercept: slope −2 and b = 5; 1 right and 2 down from (0, 5) is (1, 3)', () => {
  assert.equal(FIG.slope([0, 5], X.si.Q), -2);
  assert.ok(inside([0, 5], W.si) && inside(X.si.Q, W.si));
});

test('4y + 3x = 8 is y = −3/4 x + 2; from (0, 2), 4 right and 3 down reach (4, −1)', () => {
  const { m, b, Q } = X.read;
  for (const x of [-2, 0, 1, 4]) assert.ok(near(4 * (m * x + b) + 3 * x, 8));
  assert.equal(FIG.slope([0, b], Q), m);
  assert.ok(inside(Q, W.read));
});

test('2x − 5y − 10 = 0 crosses the axes at (5, 0) and (0, −2); its slope is 2/5', () => {
  const { A, B, C } = X.gen;
  assert.equal(FIG.xIcpt(A, B, C), 5);
  assert.equal(FIG.yIcpt(A, B, C), -2);
  assert.equal(FIG.slope([0, -2], [5, 0]), 0.4);
  for (const p of [[5, 0], [0, -2], [10, 2]]) assert.equal(A * p[0] + B * p[1] + C, 0);
  assert.ok(inside([5, 0], W.icpt) && inside([0, -2], W.icpt));
});

test('the family y = 1/3 x + b: the handle\'s track and the checker\'s releases (3, −2, 0) are on the y-axis in the box', () => {
  const { lo, hi, snap, b0 } = X.fam;
  for (const b of [b0, 3, -2, 0]) { assert.ok(b >= lo && b <= hi); assert.ok(near(b / snap, Math.round(b / snap))); assert.ok(inside([0, b], W.fam)); }
});

test('parallel: y = 1/3 x + 1 and y = 1/3 x − 2, legs 3 across and 1 up from (−3, 0) and (0, −2)', () => {
  const { m, b, from } = X.par;
  for (let i = 0; i < 2; i++) {
    assert.equal(FIG.lineAt([0, b[i]], m)(from[i][0]), from[i][1]);
    assert.ok(near(FIG.lineAt([0, b[i]], m)(from[i][0] + 3), from[i][1] + 1));
  }
});

test('parallel-guess: 4x − 2y = 5 is y = 2x − 5/2; through (−3, 1) the parallel is y = 2x + 7', () => {
  const { m, b, P } = X.parG;
  for (const x of [0, 1, 3]) assert.ok(near(4 * x - 2 * (m * x + b), 5));
  assert.equal(FIG.icpt(P, m), 7);
  assert.ok(inside(P, W.parG));
});

test('perpendicular: the triangle of slope 2/3 turned a quarter turn becomes (0, 0), (0, 3), (−2, 3): slope −3/2; product −1', () => {
  const { tri, turned, m } = X.perp;
  assert.deepEqual(tri.map(FIG.quarter).map((p) => p.map((v) => v + 0)), turned);
  assert.equal(FIG.slope(tri[0], tri[2]), m);
  assert.equal(FIG.slope(turned[0], turned[2]), -1.5);
  assert.ok(near(m * -1.5, -1));
  assert.ok(near(FIG.perpDeg, 33.690067525979785, 1e-9));
  for (const p of [...tri, ...turned]) { assert.ok(inside(p, W.perp)); assert.ok(inside(p, W.perpNarrow)); }
});

test('PRQ: PR has slope 1/3, RQ −3 (product −1, the right angle at R); PQ has slope 2', () => {
  const { P, R, Q } = X.corner;
  assert.ok(near(FIG.slope(P, R), 1 / 3));
  assert.equal(FIG.slope(R, Q), -3);
  assert.equal(FIG.slope(P, Q), 2);
  assert.ok(near(FIG.slope(P, R) * FIG.slope(R, Q), -1));
  assert.ok(near(FIG.slope(P, Q) * FIG.slope(P, R), 2 / 3));
  assert.equal(FIG.slope(P, Q) * FIG.slope(R, Q), -6);
  for (const p of [P, R, Q]) assert.ok(inside(p, W.corner));
});

test('your turn: 3x − 2y = 8 is y = 3/2 x − 4; the perpendicular through (3, 1) is y = −2/3 x + 3, meeting it at (42/13, 11/13)', () => {
  const { m, b, P, wrong } = X.yt;
  for (const x of [0, 2, 4]) assert.ok(near(3 * x - 2 * (m * x + b), 8));
  assert.ok(near(FIG.icpt(P, -1 / m), 3));
  const [x, y] = FIG.meet(m, b, -2 / 3, 3);
  assert.ok(near(x, 42 / 13) && near(y, 11 / 13));
  assert.ok(inside([x, y], W.why));
  // the tempting line also goes through (3, 1), and 2/3 · 3/2 = 1; the lines meet at about 23°
  assert.ok(near(FIG.lineAt(P, wrong.m)(0), wrong.b));
  assert.ok(near(wrong.m * m, 1));
  const deg = (Math.atan(m) - Math.atan(wrong.m)) * 180 / Math.PI;
  assert.ok(near(deg, 22.62, 0.01));
  // the other two hints' lines go through (3, 1) or not, as their messages say
  assert.ok(near(-1.5 * 3 + 5.5, 1));
  assert.ok(near(-2 / 3 * 3 + 1, -1));
});

test('the teaser: y = x³ − 8x² + 16x and y = 3√x meet at 0 and near 2.64 and 5.15 (the fourth near 0.04 hides at the origin)', () => {
  const m = FIG.teaserMeets();
  assert.equal(m.length, 3);
  assert.equal(m[0], 0);
  assert.ok(near(m[1], 2.642, 0.01) && near(m[2], 5.150, 0.01));
  for (const x of m) assert.ok(inside([x, FIG.root3(x)], W.teaser));
  assert.ok(near(FIG.cubic(4 / 3), 256 / 27) && 256 / 27 < W.teaser[3]);
});
