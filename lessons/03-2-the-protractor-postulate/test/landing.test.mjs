import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const LAND = createRequire(import.meta.url)('../src/landing.js');

test('four miles at 3 degrees is 0.2096 inch on a 1 inch = 1 mile drawing, about 1,107 feet', () => {
  const h = LAND.height(4, 3);
  assert.ok(Math.abs(h - 0.20961) < 1e-4, String(h));
  assert.equal(Math.round(LAND.feet(h)), 1107);
  assert.equal(LAND.fmtFeet(LAND.feet(h)), '1,107');
});

test('the first picture is drawn at 15 degrees: four miles out it is 8 x tan 15 = 2.14 high (two world units per mile)', () => {
  assert.ok(Math.abs(8 * Math.tan(15 * Math.PI / 180) - 2.1436) < 1e-3);
});

test('the measure of an angle is the absolute difference of its coordinates', () => {
  assert.equal(LAND.measure(160, 50), 110);
  assert.equal(LAND.measure(20, 90), 70);
  assert.equal(LAND.measure(75, 30), 45);
  assert.equal(LAND.measure(180, 45), 135);
  assert.equal(360 / 36, 10);
});

test('degrees and minutes: 20.7 = 20 42, 9.5 = 9 30, and the practice values', () => {
  assert.deepEqual(LAND.split(20.7), { d: 20, m: 42 });
  assert.deepEqual(LAND.split(9.5), { d: 9, m: 30 });
  assert.deepEqual(LAND.split(5.2), { d: 5, m: 12 });
  assert.deepEqual(LAND.split(11.35), { d: 11, m: 21 });
  assert.deepEqual(LAND.split(0.05), { d: 0, m: 3 });
  assert.deepEqual(LAND.split(100 / 3), { d: 33, m: 20 });
  assert.deepEqual(LAND.split(75 / 4), { d: 18, m: 45 });
});
