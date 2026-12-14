// The lesson's own numbers, pinned through the kit's pure helpers in Node: the tomato farm at $18 a bushel (totals, marginal
// values, net gain, the drawn curve's reading at the best output) and the firm that sells at $15 (the your turn).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const req = createRequire(import.meta.url);
const MICRO = req('../../shared/src/micro.js');
const F = req('../src/figures.js'); // the numbers the screen draws

const farm = () => MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [14, 30, 36, 44, 56, 72, 92, 116] });
const firm = () => MICRO.costs({ q: [0, 1, 2, 3, 4, 5], tc: [2, 10, 20, 33, 50, 71] });

test('the farm: total revenue 18Q, profit TR - TC, best at 5 bushels with $18', () => {
  const S = farm();
  const tr = S.rows.map((r) => 18 * r.q), profit = S.rows.map((r) => 18 * r.q - r.tc);
  assert.deepEqual(S.rows.map((r) => r.tc), [14, 30, 36, 44, 56, 72, 92, 116]);
  assert.deepEqual(tr, [0, 18, 36, 54, 72, 90, 108, 126]);
  assert.deepEqual(profit, [-14, -12, 0, 10, 16, 18, 16, 10]);
  assert.equal(Math.max(...profit), 18);
  assert.equal(profit.indexOf(18), 5);
  for (let q = 0; q <= 7; q++) assert.ok(Math.abs(S.profit(18, q) - profit[q]) < 1e-9, `profit at ${q}`);
  assert.equal(S.tr(18, 3), 54);
});

test('the farm: marginal cost 16, 6, 8, 12, 16, 20, 24 at the midpoints; marginal revenue 18; net gain 2, 12, 10, 6, 2, -2, -6', () => {
  const S = farm();
  assert.deepEqual(S.steps.map((s) => s.mc), [16, 6, 8, 12, 16, 20, 24]);
  assert.deepEqual(S.steps.map((s) => s.at), [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5]);
  const trs = [0, 18, 36, 54, 72, 90, 108, 126];
  const mr = trs.slice(1).map((v, i) => v - trs[i]);
  assert.deepEqual(mr, [18, 18, 18, 18, 18, 18, 18]);
  const net = S.steps.map((s, i) => mr[i] - s.mc);
  assert.deepEqual(net, [2, 12, 10, 6, 2, -2, -6]);
  // each profit step is that bushel's net gain
  const profit = S.rows.map((r) => 18 * r.q - r.tc);
  assert.deepEqual(profit.slice(1).map((v, i) => v - profit[i]), net);
  // the first five net gains add up to the rise from -14 to 18
  assert.equal(net.slice(0, 5).reduce((a, b) => a + b, 0), 32);
  // the swoosh: the lowest marginal cost is the 2nd bushel's
  assert.equal(Math.min(...S.steps.map((s) => s.mc)), 6);
  assert.equal(S.steps.findIndex((s) => s.mc === 6), 1);
});

test('the drawn curve reads $18 at 5 bushels, so the best output is exactly 5', () => {
  const S = farm();
  assert.ok(Math.abs(S.at('mc', 5) - 18) < 1e-6);
  assert.ok(Math.abs(S.qAtPrice(18) - 5) < 1e-6);
  assert.ok(Math.abs(S.at('mc', 3) - 10) < 1e-9);
  assert.ok(Math.abs(S.at('mc', 4) - 14) < 1e-9);
  // from 2.5 bushels on the points lie on MC = 4q - 2
  for (const [q, c] of [[2.5, 8], [3.5, 12], [4.5, 16], [5.5, 20], [6.5, 24]]) assert.ok(Math.abs(S.at('mc', q) - c) < 1e-6 && c === 4 * q - 2);
  // the rule's three outcomes (the hook): the biggest output sells most but earns $10, break-even stops at 2 with $0, the rule earns $18
  for (const [q, v] of [[7, 10], [2, 0], [5, 18]]) assert.ok(Math.abs(S.profit(18, q) - v) < 1e-9);
  assert.ok(S.at('mc', 5.5) > 18 && S.at('mc', 4.5) < 18);
});

test('the your turn at $15: MC 8, 10, 13, 17, 21; profit largest at 3 units with $12; the 4th unit takes $2 away', () => {
  const S = firm();
  assert.deepEqual(S.steps.map((s) => s.mc), [8, 10, 13, 17, 21]);
  const profit = S.rows.map((r) => 15 * r.q - r.tc);
  assert.deepEqual(profit, [-2, 5, 10, 12, 10, 4]);
  assert.equal(Math.max(...profit), 12);
  assert.equal(profit.indexOf(12), 3);
  // units 1-3 have MC under $15, the 4th and 5th over it
  assert.deepEqual(S.steps.map((s) => s.mc < 15), [true, true, true, false, false]);
  assert.equal(profit[3] + 15 - 17, 10);
  assert.equal(profit[3] + 15 - 17, profit[4]);
});

test('formatting: true minus, dollars, and signed marginal values', () => {
  assert.equal(MICRO.fmt(-14), '−$14');
  assert.equal(MICRO.fmt(2, { sign: true }), '+$2');
  assert.equal(MICRO.fmt(-6, { sign: true }), '−$6');
  assert.equal(MICRO.fmt(126), '$126');
});

test('what the screen shows: the figures.js numbers, and the per-bushel arrays derived from the cost and the price', () => {
  assert.equal(F.PRICE, 18);
  assert.deepEqual(F.TC, [14, 30, 36, 44, 56, 72, 92, 116]);
  assert.deepEqual(F.TR, [0, 18, 36, 54, 72, 90, 108, 126]);
  assert.deepEqual(F.PROFIT, [-14, -12, 0, 10, 16, 18, 16, 10]);
  // the per-bushel table (MR, MC, MR - MC) comes from the cost column and the price, never typed in twice
  assert.deepEqual(F.MC, [16, 6, 8, 12, 16, 20, 24]);
  assert.deepEqual(F.MR, [18, 18, 18, 18, 18, 18, 18]);
  assert.deepEqual(F.NET, [2, 12, 10, 6, 2, -2, -6]);
  assert.deepEqual(F.MC, farm().steps.map((s) => s.mc));
  // the check-totals beat: the Change column of profit equals each bushel's net gain
  assert.deepEqual(F.PROFIT.slice(1).map((v, i) => v - F.PROFIT[i]), F.NET);
  // the mr beat: ($54 - $36) / (3 - 2) = $18 = TR(3) - TR(2) at $18 a bushel
  assert.equal((F.TR[3] - F.TR[2]) / (F.Q[3] - F.Q[2]), 18);
  assert.equal(F.TR[3], 54); assert.equal(F.TR[2], 36);
  // the your turn at $15
  assert.deepEqual(F.YT.profit, [-2, 5, 10, 12, 10, 4]);
  assert.deepEqual(F.YT.tc.slice(1).map((v, i) => v - F.YT.tc[i]), [8, 10, 13, 17, 21]);
});
