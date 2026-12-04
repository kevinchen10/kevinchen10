import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const AN = require('../src/angles.js');

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} is not ${b}`);

test('AN.polar: a point at a distance and a heading', () => {
  const p = AN.polar([1, 2], 2, 90);
  close(p[0], 1); close(p[1], 4);
  const q = AN.polar([0, 0], 1, 180);
  close(q[0], -1); close(q[1], 0);
  const r = AN.polar([0, 0], 4, 30);
  close(r[0], 4 * Math.cos(Math.PI / 6)); close(r[1], 2);
});

test('AN.norm and AN.gap: directions on the circle', () => {
  assert.equal(AN.norm(0), 0); assert.equal(AN.norm(360), 0); assert.equal(AN.norm(-90), 270); assert.equal(AN.norm(725), 5);
  assert.equal(AN.norm(-360), 0); assert.equal(AN.norm(-1e-12), 0, 'no 359.9999 from float dust');
  assert.equal(AN.gap(10, 350), 20); assert.equal(AN.gap(350, 10), 20);
  assert.equal(AN.gap(0, 180), 180); assert.equal(AN.gap(90, 270), 180); assert.equal(AN.gap(45, 45), 0); assert.equal(AN.gap(-30, 330), 0);
  assert.equal(AN.gap(100, 200), 100);
});

test('AN.coord and AN.heading: a numbering is { base, dir }', () => {
  const n = { base: 315, dir: 1 };
  assert.equal(AN.coord(n, 315), 0); assert.equal(AN.coord(n, 60), 105); assert.equal(AN.coord(n, 0), 45); assert.equal(AN.coord(n, 314), 359);
  assert.equal(AN.heading(n, 105), 420);
  const m = { base: 180, dir: -1 };
  assert.equal(AN.coord(m, 180), 0); assert.equal(AN.coord(m, 90), 90); assert.equal(AN.coord(m, 0), 180); assert.equal(AN.heading(m, 30), 150);
  for (const num of [n, m, { base: -20, dir: 1 }, { base: 77.5, dir: -1 }]) for (const c of [0, 12, 90, 179.5, 300]) {
    close(AN.coord(num, AN.heading(num, c)), c, 1e-6);
  }
  assert.equal(AN.coord({}, 40), 40, 'a numbering with no fields is base 0, dir 1');
});

test('AN.between: strictly between, either way round', () => {
  assert.equal(AN.between(1, 2, 3), true); assert.equal(AN.between(3, 2, 1), true);
  assert.equal(AN.between(1, 1, 3), false); assert.equal(AN.between(1, 3, 3), false); assert.equal(AN.between(1, 4, 3), false); assert.equal(AN.between(3, 4, 1), false);
  assert.equal(AN.between(-10, 0, 10), true);
});

test('AN.halfRotation: the half-rotation that holds 3 p.m., 10 p.m. and a date line', () => {
  const three = 315, ten = 60;
  assert.equal(AN.halfRotation([three, ten, 210]), null, 'date line at 210 (8 a.m.): no half-rotation holds them');
  assert.deepEqual(AN.halfRotation([three, ten, 0]), { base: 315, coords: [0, 105, 45] }, 'date line at 0 (6 p.m.)');
  assert.deepEqual(AN.halfRotation([three, ten, 270]), { base: 270, coords: [45, 150, 0] }, 'date line at 270 (noon)');
  assert.deepEqual(AN.halfRotation([10, 100, 190]), { base: 10, coords: [0, 90, 180] }, 'a gap of exactly 180 still works');
  assert.deepEqual(AN.halfRotation([40]), { base: 40, coords: [0] });
  assert.deepEqual(AN.halfRotation([20, 20, 80]), { base: 20, coords: [0, 0, 60] });
  assert.equal(AN.halfRotation([0, 100, 200]), null, 'widest gap 160');
  assert.equal(AN.halfRotation([]), null);
});

test('AN.dms: degrees, minutes, seconds with true primes', () => {
  assert.equal(AN.dms(9.5), '9°30′'); assert.equal(AN.dms(20.7), '20°42′'); assert.equal(AN.dms(5.2), '5°12′');
  assert.equal(AN.dms(11.35), '11°21′'); assert.equal(AN.dms(0.05), '0°3′'); assert.equal(AN.dms(100 / 3), '33°20′'); assert.equal(AN.dms(18.75), '18°45′');
  assert.equal(AN.dms(0.1, { seconds: true }), '0°6′0″');
  assert.equal(AN.dms(59.9999), '60°0′', 'carries 60 minutes upward');
  assert.equal(AN.dms(1.5, { seconds: true }), '1°30′0″');
  assert.equal(AN.dms(10 / 3, { seconds: true }), '3°20′0″');
  assert.equal(AN.dms(45), '45°0′');
  assert.equal(AN.dms(-2.5), '−2°30′');
  assert.ok(AN.dms(9.5).includes('′') && !AN.dms(9.5).includes("'"), 'true primes');
});
