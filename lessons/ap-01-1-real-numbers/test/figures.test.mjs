// The lesson's own numbers, checked in Node: the towns' highs, the repeating decimal, the garden, the intervals and the
// absolute values every beat shows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const W = FIG.W;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('the highs: A − B is +4, +7, −8, −1, +5, −7, +9; Wednesday is the most negative, Thursday the closest', () => {
  assert.deepEqual(FIG.days, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  assert.deepEqual(FIG.diffs(), [4, 7, -8, -1, 5, -7, 9]);
  const d = FIG.diffs(), gaps = d.map(Math.abs);
  assert.equal(d.indexOf(Math.min(...d)), 2);
  assert.equal(gaps.indexOf(Math.min(...gaps)), 3);
  assert.equal(gaps.filter((g) => g === 1).length, 1, 'Thursday alone is 1 apart');
  assert.deepEqual([FIG.alder[3], FIG.brook[3]], [80, 81]);
  assert.deepEqual(gaps, [4, 7, 8, 1, 5, 7, 9]);
  assert.deepEqual(FIG.diffTex(-8), '-8'); assert.deepEqual(FIG.diffTex(4), '+4');
});

test('2.1363636… = 47/22: 1000x − 10x = 2136.36… − 21.36… = 2115, and 2115/990 = 47/22 (÷ 45)', () => {
  const x = 47 / 22;
  assert.ok(near(x, 2.1363636363636));
  assert.ok(near(1000 * x - 10 * x, 2115, 1e-9));
  assert.equal(FIG.gcd(2115, 990), 45);
  assert.deepEqual([2115 / 45, 990 / 45], [47, 22]);
  assert.equal(FIG.repeating(47, 22, 8), '2.13636363');
  assert.equal(FIG.repeating(2, 3, 6), '0.666666');
  assert.equal(FIG.repeating(9, 7, 12), '1.285714285714');
  assert.ok(near(5 / 11, 0.454545454545), '0.45 repeating is 5/11');
});

test('kinds: √9 = 3 is an integer, √7 is not a ratio of small integers, −22/7 is near −π but not equal', () => {
  assert.equal(Math.sqrt(9), 3);
  for (let n = 1; n <= 500; n++) assert.ok(!near(Math.round(Math.sqrt(7) * n) / n, Math.sqrt(7), 1e-12));
  assert.ok(Math.abs(-22 / 7 + Math.PI) < 0.002 && -22 / 7 !== -Math.PI);
  assert.ok(near(W.sqrt2, Math.SQRT2));
});

test('the garden: 12(25 + x) = 300 + 12x for every length the handle allows; the strip starts at 8 ft', () => {
  assert.equal(FIG.area(0), 300);
  assert.equal(W.strip, 8);
  for (let x = W.xMin; x <= W.xMax; x += 0.5) {
    assert.equal(12 * (25 + x), 300 + 12 * x);
    assert.equal(FIG.area(x), 300 + 12 * x);
  }
  assert.deepEqual([W.xMin, W.xMax], [1, 20]);
});

test('intervals: (−1, 4) ∩ [2, 6] = [2, 4) and (−1, 4) ∪ [2, 6] = (−1, 6]', () => {
  const S = { a: -1, b: 4, open: [true, true] }, T = { a: 2, b: 6, open: [false, false] };
  assert.deepEqual(FIG.inter(S, T), { a: 2, b: 4, open: [false, true] });
  assert.deepEqual(FIG.union(S, T), { a: -1, b: 6, open: [true, false] });
  assert.equal(FIG.ivTex(FIG.inter(S, T)), '[2,\\ 4)');
  assert.equal(FIG.ivTex(FIG.union(S, T)), '(-1,\\ 6]');
});

test('absolute values: |4| = 4, |−7| = 7, |π − 4| = 4 − π, |3 − (−6)| = |−6 − 3| = 9, |√5 − 3| = 3 − √5 ≈ 0.76', () => {
  assert.equal(Math.abs(-7), 7);
  assert.ok(Math.PI - 4 < 0 && near(Math.abs(Math.PI - 4), 4 - Math.PI));
  assert.equal(Math.abs(3 - -6), 9); assert.equal(Math.abs(-6 - 3), 9);
  assert.ok(Math.sqrt(5) - 3 < 0 && near(Math.abs(Math.sqrt(5) - 3), 3 - Math.sqrt(5)));
  assert.equal((3 - Math.sqrt(5)).toFixed(2), '0.76');
  assert.ok(-Math.sqrt(5) > -2.5, '−√5 is to the right of −2.5');
  assert.equal((-Math.sqrt(5)).toFixed(2), '-2.24');
});

test('the boxes frame what each beat draws', () => {
  const inBox = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
  assert.ok(inBox(W.diag, W.sqrt2, 0) && inBox(W.diag, 1, 1));
  assert.ok(inBox(W.garden, 33, 12) && inBox(W.gardenWide, 45, 12));
  for (const c of [-1, 4, 2, 6]) assert.ok(inBox(W.ivBox, c, 0));
  for (const c of [-6, 3]) assert.ok(inBox(W.distBox, c, 0));
  for (const c of [Math.PI, 4]) assert.ok(inBox(W.piBox, c, 0));
  for (const c of [Math.sqrt(5), 3]) assert.ok(inBox(W.ytBox, c, 0));
  for (const c of [-2.5, -Math.sqrt(5)]) assert.ok(inBox(W.orderBox, c, 0));
  assert.equal(W.zooms.length, 3);
  W.zooms.forEach((z, i) => assert.ok(inBox(z, 0, 0) && inBox(z, 10 ** -(i + 2), 0), `zoom ${i} shows 0 and ${10 ** -(i + 2)}`));
  assert.equal(120 / 30, 4, 'the teaser: four times as long');
});
