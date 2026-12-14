// The lesson's own numbers, pinned through the kit's pure helpers in Node: the tomato farm (table, marginal values, the output at a
// price, ATC at 5 bushels, profit per bushel along the price drag), the market's two straight lines, and the your-turn firm measured
// off the review graph.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const MICRO = createRequire(import.meta.url)('../../shared/src/micro.js');
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} ${a} vs ${b}`);

const farm = () => MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [14, 30, 36, 44, 56, 72, 92, 116] });
const firm = () => MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [6, 15, 18, 22, 28, 36, 46, 58] });

test('the farm: TC, marginal cost steps, net gain at $18 (+2, +12, +10, +6, +2, -2, -6)', () => {
  const S = farm();
  assert.deepEqual(S.rows.map((r) => r.tc), [14, 30, 36, 44, 56, 72, 92, 116]);
  assert.deepEqual(S.steps.map((s) => s.mc), [16, 6, 8, 12, 16, 20, 24]);
  assert.deepEqual(S.steps.map((s) => 18 - s.mc), [2, 12, 10, 6, 2, -2, -6]);
  assert.deepEqual(S.rows.map((r) => 18 * r.q), [0, 18, 36, 54, 72, 90, 108, 126]);
});

test('the farm: ATC at 3 and 4 bushels, lowest at C (4 bushels, $14); 56 / 4 = 14', () => {
  const S = farm();
  near(S.row(3).atc, 44 / 3, 1e-9);
  assert.equal(S.row(4).atc, 14);
  assert.equal(56 / 4, 14);
  assert.deepEqual({ q: S.min('atc').q, v: S.min('atc').value }, { q: 4, v: 14 });
  assert.equal(S.breakEven().value, 14);
  near(S.at('atc', 5), 14.4, 1e-9);
});

test('the farm: output at a price is (P + 2) / 4 from $10 up', () => {
  const S = farm();
  for (const [p, q] of [[10, 3], [12, 3.5], [14, 4], [16, 4.5], [18, 5], [22, 6], [24, 6.5]]) near(S.qAtPrice(p), q, 1e-6, `P = ${p}`);
  assert.equal(S.qAtPrice(9.99), 0);
});

test('the farm: profit per bushel P - ATC(Q) along the price drag', () => {
  const S = farm();
  const per = (p) => p - S.at('atc', S.qAtPrice(p));
  near(per(22), 6.67, 0.05); near(per(18), 3.6, 1e-9); near(per(16), 1.89, 0.05); near(per(14), 0, 1e-9); near(per(12), -2.14, 0.05);
  assert.equal(18 - 14, 4); // the tempting wrong answer: P minus ATC's lowest point
  near(S.profit(18, 5), 18, 1e-9);
  near(S.profit(14, 4), 0, 1e-9);
  assert.ok(per(14.25) > 0 && per(13.75) < 0, 'the zones of the drag');
});

test('the market lines cross at (5, $18) and the demand is flat nowhere', () => {
  const D = MICRO.line([[1, 23], [9, 13]]), Sup = MICRO.line([[2, 10], [8, 26]]);
  near(MICRO.meet((q) => D.at(q), (q) => Sup.at(q), [1, 9]), 5, 1e-6);
  near(D.at(5), 18, 1e-9); near(Sup.at(5), 18, 1e-9);
  assert.ok(D.slope < 0 && Sup.slope > 0);
  near(Sup.at(2 + 6 * 14 / 16), 24, 1e-9);
});

test('the your-turn firm: ATC lowest at 4 units, $7; price $7 touches it; MC = $7 falls near 0.78 and rises at 4', () => {
  const Y = firm();
  near(Y.row(1).atc, 15, 1e-9); near(Y.row(2).atc, 9, 1e-9); near(Y.row(3).atc, 22 / 3, 1e-9); near(Y.row(4).atc, 7, 1e-9); near(Y.row(7).atc, 58 / 7, 1e-9);
  assert.deepEqual(Y.steps.map((s) => s.mc), [9, 3, 4, 6, 8, 10, 12]);
  assert.deepEqual({ q: Y.min('atc').q, v: Y.min('atc').value }, { q: 4, v: 7 });
  near(Y.qAtPrice(7), 4, 1e-6);
  near(Y.profit(7, 4), 0, 1e-9);
  let falling = NaN;
  for (let q = 0.5; q <= 1.5; q += 0.005) if (Y.at('mc', q) >= 7 && Y.at('mc', q + 0.005) < 7) falling = q;
  assert.ok(falling > 0.6 && falling < 1.0, `falling crossing ${falling}`);
  near(Y.min('mc').value, 3, 1e-9); near(Y.min('mc').q, 1.5, 1e-9);
  // the unit costs under $7 from the falling crossing to 4
  for (const q of [1.5, 2.5, 3.5]) assert.ok(Y.at('mc', q) < 7);
});

test('axes mapping: x = 4Q/3, y = P/4 puts E at (6.667, 4.5) and C at (5.333, 3.5)', () => {
  const w = (q, c) => [4 * q / 3, c / 4];
  near(w(5, 18)[0], 6.667, 1e-3); assert.equal(w(5, 18)[1], 4.5);
  near(w(4, 14)[0], 5.333, 1e-3); assert.equal(w(4, 14)[1], 3.5);
});
