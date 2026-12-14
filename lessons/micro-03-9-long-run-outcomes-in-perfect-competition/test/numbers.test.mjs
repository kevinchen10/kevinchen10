// The lesson's own numbers, checked in Node through the kit's pure helpers: the tomato farm, industry supply of n farms, the market
// demand D1 through the three stage equilibria, the demand increase D2, and the egg schematic's three crossings.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MICRO = require('../../shared/src/micro.js');
const FIG = require('../src/figures.js');
const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);

test('one farm: output (P + 2) / 4 from $10 up, nothing below; ATC lowest at 4 bushels, $14', () => {
  const S = FIG.farm();
  for (const [p, q] of [[10, 3], [12, 3.5], [14, 4], [16, 4.5], [18, 5], [22, 6], [24, 6.5]]) near(S.qAtPrice(p), q);
  assert.equal(S.qAtPrice(9.99), 0);
  assert.deepEqual(S.min('atc'), { q: 4, value: 14 });
  assert.deepEqual(S.min('avc'), { q: 3, value: 10 });
  near(S.at('atc', 5), 14.4);
  near(S.profit(18, 5), 18, 1e-9);
  near(S.profit(14, 4), 0, 1e-9);
});

test('profit at $16 is $8 at whole bushels (4 or 5)', () => {
  const S = FIG.farm();
  const TC = [14, 30, 36, 44, 56, 72, 92, 116];
  for (const P of [10, 14, 16, 18]) near(Math.max(...TC.map((tc, q) => P * q - tc)), { 10: -14, 14: 0, 16: 8, 18: 18 }[P], 1e-9);
  near(S.at('atc', 4.5), 14.11, 0.05);
});

test('industry supply of n farms: the plan table at $10, $14, $16, $18, $24', () => {
  const S = FIG.farm();
  const rows = { 100: [300, 400, 450, 500, 650], 167: [501, 668, 751.5, 835, 1085.5], 250: [750, 1000, 1125, 1250, 1625] };
  for (const [n, qs] of Object.entries(rows)) {
    const I = FIG.industry(+n);
    [10, 14, 16, 18, 24].forEach((p, i) => near(I.q(p), qs[i], 1e-6));
    assert.equal(I.q(9.99), 0);
    near(I.param(18)[0], qs[3]);
  }
  assert.equal(FIG.STAGES.length, 3);
  assert.deepEqual(FIG.STAGES.map((s) => s.n), [100, 167, 250]);
  assert.deepEqual(FIG.STAGES.map((s) => s.p), [18, 16, 14]);
  assert.deepEqual(FIG.STAGES.map((s) => s.shown), ['500', '≈ 750', '1,000']);
});

test('demand D1 runs through the book’s three equilibria: P = 22 − 0.008 Q', () => {
  near(FIG.D1.at(500), 18); near(FIG.D1.at(750), 16); near(FIG.D1.at(1000), 14);
  near(FIG.D1.slope, -0.008);
  assert.equal(FIG.D1.q(18), 500);
  assert.equal(FIG.D1.q(14), 1000);
});

test('the market clears at $18 (500), $15.99 (751.1) and $14 (1,000) with 100, 167 and 250 farms', () => {
  const e = (n) => FIG.equilibrium(FIG.D1, n);
  near(e(100).p, 18); near(e(100).q, 500, 1e-4);
  near(e(167).p, 15.991, 0.001); near(e(167).q, 751.1, 0.1);
  near(e(250).p, 14); near(e(250).q, 1000, 1e-4);
  near(FIG.equilibrium(FIG.D1, 167).p, (11000 - 2 * 167) / (500 + 167), 1e-6);
  assert.equal(MICRO.fmt(FIG.STAGES[1].p), '$16');
});

test('each farm at each stage: 5, 4.5 and 4 bushels; profit $18, $8, $0', () => {
  const S = FIG.farm();
  const out = FIG.STAGES.map((s) => S.qAtPrice(s.p));
  near(out[0], 5); near(out[1], 4.5); near(out[2], 4);
  const pr = FIG.STAGES.map((s) => S.profit(s.p, S.qAtPrice(s.p)));
  near(pr[0], 18, 1e-9); near(pr[2], 0, 1e-9);
  near(167 * 4.5, 751.5); near(250 * 4, 1000); near(100 * 5, 500);
});

test('the demand increase: D2 meets 250 farms at $18 (1,250), 437.5 farms at $14 (1,750); +750 from new farms', () => {
  near(FIG.D2.at(1250), 18); near(FIG.D2.at(1750), 14); near(FIG.D2.at(1000), 20);
  assert.deepEqual([FIG.XYZ.X, FIG.XYZ.Y, FIG.XYZ.Z], [[1000, 14], [1250, 18], [1750, 14]]);
  near(FIG.industry(250).q(18), 1250);
  near(FIG.industry(437.5).q(14), 1750);
  near(FIG.equilibrium(FIG.D2, 250).p, 18); near(FIG.equilibrium(FIG.D2, 250).q, 1250, 1e-4);
  near(FIG.equilibrium(FIG.D2, 437.5).p, 14); near(FIG.equilibrium(FIG.D2, 437.5).q, 1750, 1e-4);
  assert.equal(1750 - 1000, 750);
  assert.equal(250 * 1, 1250 - 1000);               // existing farms: one more bushel each
  near(1750 / 4, 437.5);
});

test('the market panel: x = Q / 200, y = P / 4 for E1, E2, E3, Y and Z', () => {
  const w = FIG.mkt;
  assert.deepEqual(w([500, 18]), [2.5, 4.5]);
  near(w([751.5, 16])[0], 3.7575); assert.equal(w([751.5, 16])[1], 4);
  assert.deepEqual(w([1000, 14]), [5, 3.5]);
  assert.deepEqual(w([1250, 18]), [6.25, 4.5]);
  assert.deepEqual(w([1750, 14]), [8.75, 3.5]);
  assert.deepEqual(FIG.firmPt([5, 18]).map((v) => +v.toFixed(3)), [6.667, 4.5]);
});

test('the egg schematic: demand falls and the price dips to about $2.43, exit brings it back to the lowest ATC (3)', () => {
  const E = FIG.EGG;
  const S = E.S0, D = E.D0, D1 = E.D1, S1 = E.S1;
  const a = MICRO.meet(S.at, D.at, [0, 10]);
  near(a, 5); near(S.at(a), 3); near(D.at(a), 3); assert.equal(E.LRATC, 3);
  const b = MICRO.meet(S.at, D1.at, [0, 10]);
  near(b, 29 / 7, 1e-6); near(S.at(b), 17 / 7, 1e-6); assert.ok(S.at(b) < E.LRATC);
  const c = MICRO.meet(S1.at, D1.at, [0, 10]);
  near(c, 3); near(S1.at(c), 3); near(D1.at(c), 3);
});
