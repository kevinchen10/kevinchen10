// The lesson's own numbers, checked in Node: simple radical form, the free throw and the your-turn lengths.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.CH10 = require('../../shared/src/ch10.js');
const CH17 = require('../../shared/src/ch17.js');
const FIG = require('../src/figures.js');

test('simple radical form', () => {
  assert.equal(FIG.surd(13).tex, '\\sqrt{13}');
  assert.equal(FIG.surd(52).tex, '2\\sqrt{13}');
  assert.equal(FIG.surd(117).tex, '3\\sqrt{13}');
  assert.equal(FIG.surd(234).tex, '3\\sqrt{26}');
  assert.equal(FIG.surd(25).tex, '5');
  assert.equal(FIG.distTex(41), '\\sqrt{41} \\approx 6.40');
  assert.equal(FIG.distTex(32), '4\\sqrt{2} \\approx 5.66');
  assert.equal(FIG.distTex(100), '10');
});

test('the free throw: A(0, 7), B(15, 10), legs 15 and 3, AB = √234 ≈ 15.3', () => {
  const { A, B, corner } = FIG.W;
  assert.deepEqual([A, B, corner], [[0, 7], [15, 10], [15, 7]]);
  assert.equal(B[0] - A[0], 15);
  assert.equal(B[1] - A[1], 3);
  assert.equal(CH17.dist2(A, B), 234);
  assert.equal(Math.round(CH17.dist(A, B) * 10) / 10, 15.3);
  // the guess line: 10 ft at x = 0, 25 ft at x = 18
  assert.equal(-12 + 1.2 * 10, 0);
  assert.equal(-12 + 1.2 * 25, 18);
});

test('your turn: JK = √13, KL = 2√13, JL = 3√13, and JK + KL = JL', () => {
  const { J, Kp, L } = FIG.W;
  const jk = CH17.dist2(J, Kp), kl = CH17.dist2(Kp, L), jl = CH17.dist2(J, L);
  assert.deepEqual([jk, kl, jl], [13, 52, 117]);
  assert.equal(FIG.surd(kl).tex, '2\\sqrt{13}');
  assert.equal(FIG.surd(jl).tex, '3\\sqrt{13}');
  assert.ok(Math.abs(Math.sqrt(jk) + Math.sqrt(kl) - Math.sqrt(jl)) < 1e-12);
  assert.notEqual(jk + kl, jl); // not a right triangle either
});

test('the general figure: Q is below P₁ and level with P₂; the feet sit on the axes', () => {
  const { P1, P2, Q, E, F, G, H } = FIG.W;
  assert.deepEqual(Q, [P1[0], P2[1]]);
  assert.deepEqual([E, F, G, H], [[P1[0], 0], [P2[0], 0], [0, P1[1]], [0, P2[1]]]);
});
