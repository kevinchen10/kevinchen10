// The lesson's own numbers, pinned through the kit's pure helpers: every value that appears on screen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MICRO = require('../../shared/src/micro.js');
const NUM = require('../src/numbers.js');
const { fmt } = MICRO;
const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} is not ${b}`);

test('the wheat farm: $400 of land, $200 a worker, the total cost column A to I', () => {
  const S = NUM.WHEAT;
  assert.deepEqual(S.rows.map((r) => r.q), [0, 19, 36, 51, 64, 75, 84, 91, 96]);
  assert.deepEqual(S.rows.map((r) => r.vc), [0, 200, 400, 600, 800, 1000, 1200, 1400, 1600]);
  assert.deepEqual(S.rows.map((r) => r.tc), [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000]);
  assert.ok(S.rows.every((r) => r.fc === 400));
  // 3 workers grow 51 bushels: TC = FC + VC = 400 + 600
  assert.deepEqual([S.row(51).fc, S.row(51).vc, S.row(51).tc], [400, 600, 1000]);
  assert.deepEqual(NUM.WHEAT_P.steps.map((s) => s.mp), [19, 17, 15, 13, 11, 9, 7, 5]);
  assert.equal(NUM.WHEAT_P.steps.reduce((s, x) => s + x.mp, 0), 96);
});

test('the wheat farm: the cost of each extra bushel, $200 over the step\'s extra bushels', () => {
  const per = NUM.WHEAT.steps.map((s) => s.mc);
  [200 / 19, 200 / 17, 200 / 15, 200 / 13, 200 / 11, 200 / 9, 200 / 7, 200 / 5].forEach((v, i) => close(per[i], v, 1e-12, `step ${i}`));
  assert.equal(fmt(per[0], { kind: 'cents' }), '$10.53');
  assert.equal(fmt(per[7]), '$40');
  assert.deepEqual(per.map((v) => fmt(v, { kind: 'cents' })), ['$10.53', '$11.76', '$13.33', '$15.38', '$18.18', '$22.22', '$28.57', '$40.00']);
  assert.deepEqual(NUM.WHEAT.steps.map((s) => s.at), [9.5, 27.5, 43.5, 57.5, 69.5, 79.5, 87.5, 93.5]);
});

test('the wheat farm: the average cost per bushel falls to F (75 bushels, $18.67) and rises', () => {
  const S = NUM.WHEAT;
  assert.deepEqual(S.rows.slice(1).map((r) => fmt(r.atc, { kind: 'cents' })), ['$31.58', '$22.22', '$19.61', '$18.75', '$18.67', '$19.05', '$19.78', '$20.83']);
  const m = S.min('atc');
  assert.equal(m.q, 75);
  close(m.value, 1400 / 75, 1e-12);
  // the step into F costs less than E's average (the average falls); the step out costs more (it rises)
  assert.ok(S.steps[4].mc < S.row(64).atc && S.steps[5].mc > S.row(75).atc);
  // the farm's marginal cost curve crosses the average at the lowest point
  close(S.at('mc', 75), S.at('atc', 75), 1e-9);
});

test('the salsa maker: the table, MC of each step, and the averages', () => {
  const S = NUM.SALSA;
  assert.deepEqual(S.rows.map((r) => r.fc), Array(11).fill(108));
  assert.deepEqual(S.rows.map((r) => r.vc), [0, 12, 48, 108, 192, 300, 432, 588, 768, 972, 1200]);
  assert.deepEqual(S.rows.map((r) => r.tc), [108, 120, 156, 216, 300, 408, 540, 696, 876, 1080, 1308]);
  assert.deepEqual(S.steps.map((s) => s.mc), [12, 36, 60, 84, 108, 132, 156, 180, 204, 228]);
  assert.deepEqual(S.steps.map((s) => s.at), [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.5, 9.5]);
  // the 8th case adds $876 - $696 = $180, shown at 7 1/2
  assert.equal(S.steps[7].mc, 180);
  assert.deepEqual(S.rows.slice(1).map((r) => fmt(r.atc, { kind: 'cents' })), ['$120.00', '$78.00', '$72.00', '$75.00', '$81.60', '$90.00', '$99.43', '$109.50', '$120.00', '$130.80']);
  assert.deepEqual(S.rows.slice(1).map((r) => fmt(r.afc, { kind: 'cents' })), ['$108.00', '$54.00', '$36.00', '$27.00', '$21.60', '$18.00', '$15.43', '$13.50', '$12.00', '$10.80']);
  assert.deepEqual(S.rows.slice(1).map((r) => fmt(r.avc, { kind: 'cents' })), ['$12.00', '$24.00', '$36.00', '$48.00', '$60.00', '$72.00', '$84.00', '$96.00', '$108.00', '$120.00']);
  // at 4 cases: $300 / 4 = $75 = $27 + $48
  assert.deepEqual([S.row(4).atc, S.row(4).afc, S.row(4).avc], [75, 27, 48]);
  assert.equal(S.row(7).tc / 7 !== 109.5, true);
  assert.equal(fmt(S.row(8).tc / 8, { kind: 'cents' }), '$109.50');
});

test('the salsa maker: ATC is a U with M at 3 cases and $72, and MC passes through M', () => {
  const S = NUM.SALSA;
  assert.deepEqual(S.min('atc'), { q: 3, value: 72 });
  close(S.at('mc', 3), 72, 1e-9);
  close(S.at('atc', 3), 72, 1e-12);
  // the 3rd case adds $60 (below ATC at 2, $78): ATC falls; the 4th adds $84 (above $72): ATC rises
  assert.ok(S.steps[2].mc < S.row(2).atc && S.steps[3].mc > S.row(3).atc);
  // ATC - AVC = AFC everywhere on the drawn curves
  for (const q of [1, 2.5, 4, 7.3, 10]) close(S.at('atc', q) - S.at('avc', q), S.at('afc', q), 1e-9, `q=${q}`);
  // AVC is a straight rise from the start: its lowest point is the first row (not interior), which the 'specialize' bridge explains real firms differ on
  assert.equal(S.interiorMin('avc'), null);
  // the data to world map the figures use: per-case panel y = 0.024 c, M = (3, 1.728)
  close(0.024 * 72, 1.728, 1e-12);
});

test('the realistic curves: MC lowest at 4 ($15), AVC lowest at 6 ($27), ATC lowest at 8 ($63), MC through both', () => {
  const S = NUM.REAL;
  const mc = S.min('mc'), avc = S.min('avc'), atc = S.min('atc');
  close(mc.q, 4, 1e-6); close(mc.value, 15, 1e-6);
  close(avc.q, 6, 1e-6); close(avc.value, 27, 1e-6);
  close(atc.q, 8, 1e-6); close(atc.value, 63, 1e-6);
  close(S.at('mc', 6), 27, 1e-9);
  close(S.at('mc', 8), 63, 1e-9);
  assert.deepEqual(S.rows.map((r) => r.vc), [0, 52, 86, 108, 124, 140, 162, 196, 248, 324, 430, 572]);
  assert.deepEqual(S.rows.map((r) => r.tc), [256, 308, 342, 364, 380, 396, 418, 452, 504, 580, 686, 828]);
  assert.deepEqual([3, 4, 5, 6, 7, 8, 9].map((q) => S.row(q).avc), [36, 31, 28, 27, 28, 31, 36]);
  assert.equal(fmt(S.row(7).atc, { kind: 'cents' }), '$64.57');
  assert.equal(fmt(S.row(8).atc, { kind: 'cents' }), '$63.00');
  // AVC's bottom is to the left of ATC's, because AFC keeps falling
  assert.ok(avc.q < atc.q);
  // MC below AVC where AVC falls, above it where AVC rises
  assert.ok(S.at('mc', 5) < S.at('avc', 5) && S.at('mc', 7) > S.at('avc', 7));
  // the drag beat judges Q = 6 within 0.5, and Q = 4 (MC's lowest point) is wrong
  assert.ok(Math.abs(4 - avc.q) > 0.5 && Math.abs(5.6 - avc.q) <= 0.5 && Math.abs(6.4 - avc.q) <= 0.5);
  // the world map of that figure: x = 10 q / 11, y = 0.0375 c (window 0-160)
  close(10 * 6 / 11, 5.4545, 1e-3); close(0.0375 * 27, 1.0125, 1e-9);
});

test('the pie stand: the cost of each pie, the totals on screen and the average, lowest at 4 pies', () => {
  const S = NUM.PIE;
  assert.deepEqual(NUM.PIE_COST.map((v) => fmt(v, { kind: 'cents' })), ['$1.00', '$1.50', '$2.25', '$3.38', '$5.06', '$7.59']);
  assert.deepEqual(S.rows.map((r) => fmt(r.tc, { kind: 'cents' })), ['$9.00', '$10.00', '$11.50', '$13.75', '$17.13', '$22.19', '$29.78']);
  assert.deepEqual(S.steps.map((s) => fmt(s.mc, { kind: 'cents' })), ['$1.00', '$1.50', '$2.25', '$3.38', '$5.06', '$7.59']);
  assert.deepEqual(S.rows.slice(1).map((r) => fmt(r.atc, { kind: 'cents' })), ['$10.00', '$5.75', '$4.58', '$4.28', '$4.44', '$4.96']);
  assert.deepEqual(S.min('atc'), { q: 4, value: 17.125 / 4 });
  // dividing the rounded totals on screen gives the same cents
  assert.deepEqual([17.13 / 4, 22.19 / 5, 29.78 / 6, 13.75 / 3].map((v) => fmt(v, { kind: 'cents' })), ['$4.28', '$4.44', '$4.96', '$4.58']);
  // the 4th pie ($3.38) is under the average so far ($4.58); the 5th ($5.06) is over the average at 4 ($4.28): the tempting 5
  assert.ok(S.steps[3].mc < S.row(3).atc && S.steps[4].mc > S.row(4).atc);
  assert.equal(fmt((17.13 + 5.06) / 5, { kind: 'cents' }), '$4.44');
});

test('the grade comparison: a 3.0 is below a 3.4 average', () => {
  assert.ok(NUM.GPA.next < NUM.GPA.avg);
  // five grades averaging 3.4 plus a 3.0 give 20 / 6 = 3.33: down
  assert.ok((5 * NUM.GPA.avg + NUM.GPA.next) / 6 < NUM.GPA.avg);
});
