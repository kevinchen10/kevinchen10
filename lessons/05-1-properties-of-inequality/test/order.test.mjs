import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const ORD = createRequire(import.meta.url)('../src/order.js');

test('the bar: the fourth customer, the little man, stands just left of a taller man, c', () => {
  assert.deepEqual(ORD.HEIGHTS, [6.6, 6.0, 5.4, 3.9, 4.8]);
  assert.equal(ORD.descending(ORD.HEIGHTS), false);
  assert.deepEqual(ORD.rises(ORD.HEIGHTS), [3], 'the row goes up in one place only: from the little man to c');
  assert.equal(ORD.LITTLE, 3);
  assert.equal(Math.min(...ORD.HEIGHTS), ORD.HEIGHTS[ORD.LITTLE], 'the little man is the shortest');
  // a = his left neighbor, b = the little man, c = his right neighbor: a > b and b < c
  const [, , a, b, c] = ORD.HEIGHTS;
  assert.ok(a > b && b < c);
});

test('on a phone the row and the bar squeeze together: men never overlap, and the counter and bartender stay in the box', () => {
  for (const narrow of [false, true]) {
    const xs = ORD.xs(narrow), [x0, , x1] = ORD.box(narrow), [c0, c1] = ORD.counter(narrow), bx = ORD.bartender(narrow);
    for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] > 1.6, 'men are about 1.44 wide');
    assert.ok(x0 < c0 - 0.3 && c1 + 0.3 < x1, 'the counter top fits the box');
    assert.ok(bx - 1.0 > c0 && bx + 1.0 < xs[0] - 0.72, 'the bartender stands behind the counter, left of the first man');
    assert.ok(xs[4] + 0.72 < c1, 'the last man stands in front of the counter');
  }
});

test('the bar after the fix: the little man and c trade places, so c > b reads left to right and the row is in order', () => {
  assert.deepEqual(ORD.fixedSlots(ORD.HEIGHTS), [0, 1, 2, 4, 3]);
  assert.deepEqual(ORD.fixed(ORD.HEIGHTS), [6.6, 6.0, 5.4, 4.8, 3.9]);
  assert.ok(ORD.descending(ORD.fixed(ORD.HEIGHTS)));
});

test('x > 4, both sides times 2: every x above 4 gives 2x above 8', () => {
  const { lo, k } = ORD.TIMES;
  assert.ok(k > 0);
  assert.equal(k * lo, 8);
  for (const x of [4.01, 5, 10, 100]) assert.ok(k * x > k * lo);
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
