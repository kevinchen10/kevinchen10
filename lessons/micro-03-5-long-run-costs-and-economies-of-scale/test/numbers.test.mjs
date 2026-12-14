// The lesson's own numbers, checked in Node through the kit's pure helpers: the two kitchens, the long-run family (LRATC and the
// short-run curves that touch it), and the three setups of the your turn.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MICRO = require('../../shared/src/micro.js');
const FIG = require('../src/figures.js');

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} is not ${b} (eps ${eps})`);

test('the two kitchens: ATC at 1 to 10 cases, to the cent', () => {
  const a1 = FIG.kit1(), a2 = FIG.kit2();
  const want1 = [120, 78, 72, 75, 81.6, 90, 99.43, 109.5, 120, 130.8], want2 = [222, 120, 90, 78, 73.2, 72, 72.86, 75, 78, 81.6];
  for (let q = 1; q <= 10; q++) {
    close(a1.at('atc', q), want1[q - 1], 0.006, `ATC1 at ${q}`);
    close(a2.at('atc', q), want2[q - 1], 0.006, `ATC2 at ${q}`);
  }
  // the book's totals: TC1 = 108 + 12Q², TC2 = 216 + 6Q², and the variable costs halve
  for (const [q, vc1, vc2] of [[1, 12, 6], [3, 108, 54], [9, 972, 486], [10, 1200, 600]]) {
    assert.equal(a1.at('vc', q), vc1); assert.equal(a2.at('vc', q), vc2);
    assert.equal(a1.at('tc', q), 108 + vc1); assert.equal(a2.at('tc', q), 216 + vc2);
  }
  // ATC1 is lower through 4 cases, ATC2 from 5 on
  for (let q = 1; q <= 4; q++) assert.ok(a1.at('atc', q) < a2.at('atc', q), `ATC1 < ATC2 at ${q}`);
  for (let q = 5; q <= 10; q++) assert.ok(a2.at('atc', q) < a1.at('atc', q), `ATC2 < ATC1 at ${q}`);
});

test('the curves cross at the square root of 18, about 4.243 cases, near $76.37', () => {
  const a1 = FIG.kit1(), a2 = FIG.kit2();
  const x = MICRO.meet((q) => a1.at('atc', q), (q) => a2.at('atc', q), [1, 10]);
  close(x, Math.sqrt(18), 1e-6);
  close(FIG.CROSS, 4.242640687, 1e-9);
  close(a1.at('atc', x), 76.37, 0.01);
  // the lower of the two is the white line: it follows ATC1 before the crossing and ATC2 after
  const lo = MICRO.lowerEnvelope([(q) => a1.at('atc', q), (q) => a2.at('atc', q)], [1, 10]);
  assert.equal(lo.which(3), 0); assert.equal(lo.which(4), 0); assert.equal(lo.which(5), 1); assert.equal(lo.which(9), 1);
});

test('why the order flips: extra fixed cost per case 108/Q against the wage saving 6Q', () => {
  const a1 = FIG.kit1(), a2 = FIG.kit2();
  for (const [q, fcPer, save, diff] of [[3, 36, 18, 18], [9, 12, 54, -42]]) {
    close(108 / q, fcPer); close(a1.at('avc', q) - a2.at('avc', q), save); close(a2.at('atc', q) - a1.at('atc', q), diff);
    close(fcPer - save, diff);
  }
});

test('the family: each kitchen k has its lowest ATC at k cases only when k = 6; LRATC is 144/Q + 240 + Q³/27', () => {
  const S6 = FIG.kitchen(6);
  close(S6.min('atc').q, 6, 1e-6); close(S6.min('atc').value, 272, 1e-6);
  const m3 = FIG.kitchen(3).min('atc'), m9 = FIG.kitchen(9).min('atc');
  close(m3.q, 3.49, 0.01); close(m3.value, 285.59, 0.01);
  close(m9.q, 7.80, 0.01); close(m9.value, 278.50, 0.01);
  close(FIG.lratc(3), 289); close(FIG.lratc(6), 272); close(FIG.lratc(9), 283);
  close(FIG.atc(6)(3), 349); close(FIG.atc(6)(9), 303);
  // fixed cost grows with k, variable cost shrinks at every output
  for (const k of [3, 6, 9]) close(FIG.kitchen(k).fc, 144 + 120 * k);
  for (let q = 1; q <= 12; q++) assert.ok(FIG.kitchen(9).at('vc', q) < FIG.kitchen(3).at('vc', q));
  // every short-run curve touches LRATC at its own output and lies above it everywhere else
  for (const k of [2, 3, 4.5, 6, 9, 10]) {
    close(FIG.atc(k)(k), FIG.lratc(k), 1e-9, `touch at ${k}`);
    for (let q = 1; q <= 12; q += 0.25) assert.ok(FIG.atc(k)(q) >= FIG.lratc(q) - 1e-9, `ATC_${k} above LRATC at ${q}`);
    close(FIG.atc(k)(7) - FIG.lratc(7), 120 * (7 - k) ** 2 / (k * 7), 1e-9);
  }
  // LRATC is lowest at 6 cases
  const lowest = MICRO.costs({ q: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], fc: 144, vc: (q) => 240 * q + q ** 4 / 27 }).min('atc');
  close(lowest.q, 6, 1e-6); close(lowest.value, 272, 1e-9);
});

test('the named points of the family: A, B, C, X, Y', () => {
  const P = FIG.PT;
  assert.deepEqual([P.A[0], P.B[0], P.C[0], P.X[0], P.Y[0]], [3, 3, 6, 9, 9]);
  close(P.A[1], 289); close(P.B[1], 349); close(P.C[1], 272); close(P.X[1], 283); close(P.Y[1], 303);
  assert.ok(P.B[1] > P.A[1] && P.Y[1] > P.X[1]);
});

test('the lower envelope of many kitchens is LRATC, and its which picks the nearest kitchen', () => {
  const ks = []; for (let k = 2; k <= 10 + 1e-9; k += 0.05) ks.push(Math.round(k * 100) / 100);
  const env = MICRO.lowerEnvelope(ks.map((k) => FIG.atc(k)), [2, 10]);
  for (let q = 2; q <= 10; q += 0.1) close(env(q), FIG.lratc(q), 0.05, `envelope at ${q}`);
  for (const q of [3, 6, 9, 4.5]) assert.ok(Math.abs(ks[env.which(q)] - q) <= 0.06, `kitchen for ${q}`);
});

test('an honest schedule: marginal cost and long-run total cost are positive and rising', () => {
  for (const k of [3, 6, 9]) for (let q = 1; q <= 12; q++) assert.ok(240 * q / k + 4 * q ** 3 / 27 > 0);
  let prev = 0;
  for (let q = 1; q <= 12; q++) { const tc = q * FIG.lratc(q); assert.ok(tc > prev); prev = tc; }
});

test('the your turn: ATC at 22,000 is $1.36, $1.30 and $1.34; choice 1, 2, 3 are cheapest at 12,000, 22,000, 30,000', () => {
  const T = FIG.TURN;
  const at = (q) => T.map((c) => FIG.turnAtc(c, q));
  const f = (x) => Math.round(x * 100) / 100;
  assert.deepEqual(at(22000).map(f), [1.36, 1.3, 1.34]);
  assert.deepEqual(at(12000).map(f), [1.67, 1.75, 2.25]);
  assert.deepEqual(at(30000).map(f), [1.27, 1.15, 1.05]);
  const best = (q) => at(q).indexOf(Math.min(...at(q))) + 1;
  assert.deepEqual([best(12000), best(22000), best(30000)], [1, 2, 3]);
  // the rounded parts add to the rounded totals shown
  assert.deepEqual(T.map((c) => f(c.fc / 22000) + c.avc).map(f), [1.36, 1.3, 1.34]);
  assert.equal(f(24000 / 22000), 1.09);
  assert.equal(FIG.turnParts(T[2], 22000).avc, 0.25);
});

test('the brakes: counting the sunk $250, 1,750 > 1,600; from now on 1,500 < 1,600', () => {
  assert.equal(250 + 1500, 1750); assert.ok(1750 > 1600); assert.ok(1500 < 1600); assert.equal(1600 - 1500, 100);
});
