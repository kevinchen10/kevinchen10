// AP.plot (src/ap-plot.js): sampling y = f(x) into polylines that never lie (no line across an asymptote, a domain edge found
// exactly, no huge coordinates), and the grid's nice step. Pure: Node only.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const AP = require('../src/ap-plot.js');

const near = (p, q, eps) => Math.hypot(p[0] - q[0], p[1] - q[1]) <= eps;
// the distance in px from the middle of the curve between two neighbors to their chord
function chordOff(f, a, b, ppu) {
  const m = (a[0] + b[0]) / 2, ym = f(m);
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
  return Math.abs((m - a[0]) * dy - (ym - a[1]) * dx) / L * ppu;
}

test('√x starts exactly at its domain edge (0, 0)', () => {
  const pieces = AP.plot.sample(Math.sqrt, -2, 4);
  assert.equal(pieces.length, 1);
  assert.ok(near(pieces[0][0], [0, 0], 1e-6), `first point ${pieces[0][0]}`);
  assert.ok(near(pieces[0][pieces[0].length - 1], [4, 2], 1e-12));
});

test('1/x: two pieces, none crossing x = 0', () => {
  const pieces = AP.plot.sample((x) => 1 / x, -3, 3, { yLo: -5, yHi: 5 });
  assert.equal(pieces.length, 2);
  for (const pc of pieces) assert.ok(pc.every((p) => p[0] < 0) || pc.every((p) => p[0] > 0), 'a piece on both sides of 0');
});

test('tan on [−4, 4]: three pieces, broken at ±π/2', () => {
  const pieces = AP.plot.sample(Math.tan, -4, 4, { yLo: -5, yHi: 5, pxPerUnit: 50 });
  assert.equal(pieces.length, 3);
  for (const pc of pieces) {
    const xs = pc.map((p) => p[0]);
    for (const a of [-Math.PI / 2, Math.PI / 2]) assert.ok(xs.every((x) => x < a) || xs.every((x) => x > a), 'a piece across an asymptote');
  }
});

test('a jump (no asymptote) breaks too: sign(x)', () => {
  const pieces = AP.plot.sample(Math.sign, -3, 3, { yLo: -2, yHi: 2, pxPerUnit: 50 });
  assert.ok(pieces.length >= 2, `${pieces.length} pieces`);
  for (const pc of pieces) for (let i = 1; i < pc.length; i++) assert.ok(Math.abs(pc[i][1] - pc[i - 1][1]) < 0.5, 'a segment drawn across the jump');
});

test('y is clipped to one view span beyond the view', () => {
  const pieces = AP.plot.sample((x) => 1 / x, -3, 3, { yLo: -5, yHi: 5 });
  for (const pc of pieces) for (const p of pc) assert.ok(p[1] >= -15 && p[1] <= 15, `y ${p[1]}`);
});

test('x² at 60 px a unit: on the curve, within 0.5 px of every chord, under 400 points', () => {
  const f = (x) => x * x, ppu = 60;
  const pieces = AP.plot.sample(f, -3, 3, { pxPerUnit: ppu });
  assert.equal(pieces.length, 1);
  const pc = pieces[0];
  assert.ok(pc.length < 400, `${pc.length} points`);
  for (const p of pc) assert.ok(Math.abs(p[1] - f(p[0])) < 1e-12);
  for (let i = 1; i < pc.length; i++) assert.ok(chordOff(f, pc[i - 1], pc[i], ppu) <= 0.5, `chord ${i} is ${chordOff(f, pc[i - 1], pc[i], ppu)} px off`);
});

test('the sample budget holds', () => {
  const pieces = AP.plot.sample((x) => Math.sin(1 / x), -1, 1, { yLo: -2, yHi: 2, pxPerUnit: 400, maxPts: 1500 });
  const n = pieces.reduce((s, pc) => s + pc.length, 0);
  assert.ok(n <= 1600, `${n} points`);
});

test('niceStep: the smallest 1, 2 or 5 × 10^k at least minPx long', () => {
  assert.equal(AP.plot.niceStep(60), 1);
  assert.equal(AP.plot.niceStep(20), 5);
  assert.equal(AP.plot.niceStep(600), 0.1);
  assert.equal(AP.plot.niceStep(6), 10);
  assert.equal(AP.plot.niceStep(30), 2);
  assert.equal(AP.plot.niceStep(48), 1);
});

test('points named in `at` are always sampled, so a corner or a vertex is never cut', () => {
  const pieces = AP.plot.sample((x) => Math.abs(x - 0.3), -1, 2, { at: [0.3, 5] });
  assert.equal(pieces.length, 1);
  assert.ok(pieces[0].some((p) => p[0] === 0.3 && p[1] === 0), 'the corner (0.3, 0) is a point of the line');
  assert.ok(pieces[0].every((p) => p[0] >= -1 && p[0] <= 2), 'an `at` outside [x0, x1] is ignored');
});
