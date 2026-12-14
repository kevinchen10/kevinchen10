// The lesson's own numbers, pinned through the kit's pure helpers: every value that appears on screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MICRO = require('../../shared/src/micro.js');
const NUM = require('../src/numbers.js');
const S = NUM.S;
const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} is not ${b}`);

test('the farm: the table rows, fixed cost $14, ATC lowest at C (4, $14) and AVC lowest at A (3, $10)', () => {
  assert.deepEqual(S.rows.map((r) => r.tc), [14, 30, 36, 44, 56, 72, 92, 116]);
  assert.deepEqual(S.rows.map((r) => r.vc), [0, 16, 22, 30, 42, 58, 78, 102]);
  assert.equal(S.fc, 14);
  assert.deepEqual(S.min('atc'), { q: 4, value: 14 });
  assert.deepEqual(S.min('avc'), { q: 3, value: 10 });
  assert.equal(S.breakEven().value, 14);
  assert.equal(S.shutDown().value, 10);
  close(S.at('avc', 4), 10.5); close(S.at('atc', 4) - S.at('avc', 4), 3.5, 1e-9, 'AFC at 4 bushels');
});

test('the named points E, Z, A, Y, C, B', () => {
  assert.deepEqual(NUM.E, [5, 18]); close(NUM.Z[1], 14.4);
  assert.deepEqual(NUM.A, [3, 10]); close(NUM.Y[1], 44 / 3);
  assert.deepEqual(NUM.C, [4, 14]); assert.deepEqual(NUM.B, [3.5, 12]);
  close(S.qAtPrice(18), 5); close(S.qAtPrice(10), 3); close(S.qAtPrice(14), 4); close(S.qAtPrice(12), 3.5, 1e-9);
});

test('the profit and loss rectangles: +$18 at $18, -$14 at $10, 0 at $14', () => {
  const rect = (p) => { const q = S.qAtPrice(p); return (p - S.at('atc', q)) * q; };
  close(rect(18), 18, 1e-9); close(18 - NUM.Z[1], 3.6, 1e-9, 'per bushel');
  close(rect(10), -14, 1e-9); close(NUM.Y[1] - 10, 14 / 3, 1e-9); close(3 * 4.67, 14.01, 1e-9);
  close(rect(14), 0, 1e-9);
  close(S.profit(18, 5), 18); close(S.profit(10, 3), -14); close(S.profit(14, 4), 0);
  // the table check at $12: 3 and 4 bushels each lose $8
  assert.equal(12 * 3 - 44, -8); assert.equal(12 * 4 - 56, -8);
  // the guess's wrong options: one bushel's profit, total revenue, ATC's lowest point
  close(18 - NUM.Z[1], 3.6); assert.equal(5 * 18, 90); assert.equal(3 * (14 - 10), 12);
});

test('growing nothing loses the fixed cost; growing at $10 loses the same', () => {
  close(NUM.shutProfit(), -14); close(S.profit(12, 0), -14); assert.equal(S.rows[3].tc, 44);
  close(NUM.growProfit(10), -14, 1e-9);
});

test('the fixed-cost band between AVC and ATC is always $14', () => {
  for (const q of [2.5, 3, 4.5, 6]) close(NUM.band(q), 14, 1e-9, `q ${q}`);
});

test('growing below $10: MC\'s rising branch and what it loses against shutting down', () => {
  close(S.qRising(6), 1.5, 1e-6); close(S.qRising(8), 2.5, 1e-6); close(S.qRising(10), 3, 1e-6); close(S.qRising(18), 5, 1e-6); assert.ok(Number.isNaN(S.qRising(5)));
  assert.equal(S.qAtPrice(8), 0); assert.equal(S.qAtPrice(9), 0);
  // growing beats shutting down exactly when P is above $10
  for (const p of [13, 12, 11, 10, 9, 8, 6]) assert.equal(NUM.growProfit(p) > -14 + 1e-9, p > 10, `grow vs shut at $${p}`);
});

test('what the screen shows when the farm grows at a low price: the cost table\'s value at whole bushels', () => {
  for (const [p, shown] of [[12, -8], [9, -17], [8, -20], [6, -24]]) close(NUM.shown(p, S.qRising(p)), shown, 1e-9, `at $${p}`);
  close(NUM.shown(16, S.qAtPrice(16)), 8, 1e-9, 'at $16'); close(NUM.shown(20, S.qAtPrice(20)), 28, 1e-9, 'at $20');
});

test('the supply curve: output follows MC from A up and is zero below $10', () => {
  for (const [p, q] of [[24, 6.5], [22, 6], [18, 5], [16, 4.5], [14, 4], [12, 3.5], [10, 3], [9.99, 0], [6, 0]]) close(S.qAtPrice(p), q, 1e-6, `price ${p}`);
});

test('your turn: a $10,000 loss with a $15,000 fixed cost', () => {
  assert.equal(NUM.YT.trMinusVc, 5000);
  assert.equal(5000 - 15000, -10000);
  assert.equal(NUM.YT.trMinusVc2, -4000);
  assert.equal(-4000 - 6000, -10000);
  assert.ok(-15000 < -10000, 'shutting down loses more than producing');
  assert.ok(-6000 > -10000, 'with a $6,000 fixed cost, shutting down loses less');
});

test('shown profit agrees with the cost table: whole bushels exact, else the best whole-bushel value', () => {
  const eq = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);
  eq(NUM.shown(18, 5), 18); eq(NUM.shown(10, 3), -14); eq(NUM.shown(14, 4), 0);
  eq(NUM.shown(11, S.qRising(11)), -11); eq(NUM.shown(13, S.qRising(13)), -4);
});
