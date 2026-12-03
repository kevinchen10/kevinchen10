import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const I = require('../src/island.js');

const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg || ''} ${a} should be within ${eps} of ${b}`);
const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

test('the island is the equilateral triangle with 12 km sides', () => {
  assert.deepEqual(I.A, [0, 0]);
  assert.deepEqual(I.B, [12, 0]);
  near(I.C[0], 6, 1e-12); near(I.C[1], 6 * Math.sqrt(3), 1e-12);
  near(d(I.A, I.C), 12, 1e-9); near(d(I.B, I.C), 12, 1e-9);
  near(I.center[0], 6, 1e-9); near(I.center[1], 3.4641, 1e-3);
});

test("spotter point D: 4.4 + 9.1 + 8.0 = 21.5", () => {
  const D = I.D;
  near(d(D, I.A), 4.4, 0.05); near(d(D, I.B), 9.1, 0.05); near(d(D, I.C), 8.0, 0.05);
  near(I.spotterTotal(D), 21.5, 0.05);
});

test("spotter point E: 10.5 + 5.0 + 7.0 = 22.5", () => {
  const E = I.E;
  near(d(E, I.A), 10.5, 0.05); near(d(E, I.B), 5.0, 0.05); near(d(E, I.C), 7.0, 0.05);
  near(I.spotterTotal(E), 22.5, 0.05);
});

test("surfer point D: 1.5 + 2.8 + 6.1 = 10.4 (to AC, AB, BC)", () => {
  const p = [3.349, 2.8];
  near(I.distToSide(p, 'CA'), 1.5, 0.05); near(I.distToSide(p, 'AB'), 2.8, 0.05); near(I.distToSide(p, 'BC'), 6.1, 0.05);
  near(I.surferTotal(p), 10.4, 0.05);
  // the lesson uses one point D for both, and the rounded numbers it shows must still read 1.5, 2.8, 6.1
  const r = (v) => Math.round(v * 10) / 10;
  assert.deepEqual([r(I.distToSide(I.D, 'CA')), r(I.distToSide(I.D, 'AB')), r(I.distToSide(I.D, 'BC'))], [1.5, 2.8, 6.1]);
});

test('spotter totals at the center, a corner and a side midpoint', () => {
  near(I.spotterTotal(I.center), 20.78, 0.005);
  near(I.spotterTotal(I.A), 24, 1e-9);
  near(I.spotterTotal(I.B), 24, 1e-9);
  near(I.spotterTotal(I.C), 24, 1e-9);
  near(I.spotterTotal([6, 0]), 22.39, 0.005);
});

test('the surfer total is the same everywhere inside', () => {
  const rnd = (() => { let s = 12345; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
  let n = 0;
  while (n < 50) {
    const p = [rnd() * 12, rnd() * 10.4];
    if (!I.inside(p)) continue;
    n++;
    near(I.surferTotal(p), 6 * Math.sqrt(3), 1e-9, 'surfer total at ' + p);
  }
});

test('perpFoot is the foot of the perpendicular on each side', () => {
  const f = I.perpFoot([3.349, 2.8], 'AB');
  near(f[0], 3.349, 1e-9); near(f[1], 0, 1e-9);
  for (const side of ['AB', 'BC', 'CA']) {
    const p = [5, 3];
    const q = I.perpFoot(p, side);
    near(d(p, q), I.distToSide(p, side), 1e-9, side);
    const [u, v] = I.sideEnds(side);
    const dot = (q[0] - p[0]) * (v[0] - u[0]) + (q[1] - p[1]) * (v[1] - u[1]);
    near(dot, 0, 1e-9, 'perpendicular to ' + side);
  }
});

test('heat samples about 2000 spots inside the island', () => {
  const s = I.heat(I.spotterTotal, 2000);
  assert.ok(s.length > 1700 && s.length < 2300, `got ${s.length} samples`);
  assert.ok(s.every((q) => I.inside(q.p, 1e-9)));
  assert.ok(s.every((q) => typeof q.v === 'number'));
});

test('the lowest measured spotter spot is near the center', () => {
  const low = I.lowest(I.heat(I.spotterTotal, 2000));
  assert.ok(d(low.p, I.center) < 0.4, `lowest at ${low.p}`);
  near(low.v, 20.78, 0.03);
});

test('clampInside keeps a point on the island', () => {
  assert.deepEqual(I.clampInside([3, 2]), [3, 2]);
  const q = I.clampInside([20, -5]);
  assert.ok(I.inside(q, 1e-9));
  const q2 = I.clampInside([6, 30]);
  near(q2[0], 6, 1e-6); near(q2[1], I.C[1], 1e-6);
});
