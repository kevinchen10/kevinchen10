import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const ORD = createRequire(import.meta.url)('../src/order.js');

test('the bar: the third customer, the little man, is the one out of place', () => {
  assert.deepEqual(ORD.HEIGHTS, [6.6, 6.0, 3.9, 5.4, 4.8]);
  assert.equal(ORD.descending(ORD.HEIGHTS), false);
  assert.equal(ORD.outOfPlace(ORD.HEIGHTS), 2);
  // a = his left neighbor, b = the little man, c = his right neighbor: a > b and b < c
  const [, a, b, c] = ORD.HEIGHTS;
  assert.ok(a > b && b < c);
});

test('the bar after the fix: 6.6, 6.0, 5.4, 4.8, 3.9, a chain of >', () => {
  assert.deepEqual(ORD.fixed(ORD.HEIGHTS), [6.6, 6.0, 5.4, 4.8, 3.9]);
  assert.deepEqual(ORD.fixedSlots(ORD.HEIGHTS), [0, 1, 3, 4, 2]);
  assert.ok(ORD.descending(ORD.fixed(ORD.HEIGHTS)));
});

test('a > b and c > b decide nothing about a and c; a > b and b > c give a > c', () => {
  const [l, r] = ORD.TWO_TALLER;
  for (const p of [l, r]) assert.ok(p.a > p.b && p.c > p.b);
  assert.ok(l.a > l.c && r.a < r.c);
  const ch = ORD.CHAIN;
  assert.ok(ch.a > ch.b && ch.b > ch.c && ch.a > ch.c);
  for (const m of ORD.CHAIN_MOVES) assert.ok(m.a > m.b && m.b > m.c);
});

test('the bars: adding or cutting the same block keeps the gap; doubling doubles it', () => {
  const { a, b, c, d } = ORD.BARS;
  assert.ok(a > b && c > d);
  assert.ok(Math.abs((a + c) - (b + c) - (a - b)) < 1e-9);
  assert.ok(Math.abs((a - c) - (b - c) - (a - b)) < 1e-9);
  assert.ok(Math.abs((2 * a - 2 * b) - 2 * (a - b)) < 1e-9);
  assert.ok(a + c > b + d);
  assert.ok(b - c > 0, 'the cut leaves something of bar b');
});

test('whole greater than its part: 12 = 3 + 9 gives two; 7 = -4 + 11 gives only 7 > -4', () => {
  assert.deepEqual(ORD.wholePart(12, 3, 9), [{ beats: 3, because: 9 }, { beats: 9, because: 3 }]);
  assert.deepEqual(ORD.wholePart(7, -4, 11), [{ beats: -4, because: 11 }]);
  assert.ok(7 < 11, 'the tempting 7 > 11 is false');
  assert.throws(() => ORD.wholePart(7, 4, 11));
});
