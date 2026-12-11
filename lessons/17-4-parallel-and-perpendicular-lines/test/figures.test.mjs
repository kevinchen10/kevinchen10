// The lesson's own numbers, checked in Node: the runner's limbs, the two proof figures and the your-turn points.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.CH10 = require('../../shared/src/ch10.js');
const CH17 = require('../../shared/src/ch17.js');
const FIG = require('../src/figures.js');
const W = FIG.W;

test('the runner: AB and CD have slope 4/5, DE −5/4, and CD ⊥ DE', () => {
  assert.equal(CH17.slope(W.B, W.A).tex, '\\tfrac{4}{5}');
  assert.equal(CH17.slope(W.D, W.C).tex, '\\tfrac{4}{5}');
  const de = CH17.slope(W.E, W.D);
  assert.deepEqual([de.run, de.rise], [4, -5]);
  assert.equal(de.tex, '−\\tfrac{5}{4}');
  assert.equal(CH17.slope(W.D, W.C).m * de.m, -1);
});

test('the parallel proof: equal runs 2, equal rises 3, both lines slope 3/2', () => {
  assert.equal(W.R[0] - W.Q[0], W.U[0] - W.T[0]);
  assert.equal(W.P[1] - W.R[1], W.S[1] - W.U[1]);
  assert.equal(CH17.slope(W.Q, W.P).m, 1.5);
  assert.equal(CH17.slope(W.T, W.S).m, 1.5);
  assert.deepEqual([W.R[0], W.U[0]], [W.P[0], W.S[0]]);
});

test('the perpendicular proof: FK = 4, GK = 2, KH = 1, and GK is their geometric mean', () => {
  const FK = W.F[1] - W.Kp[1], GK = W.Kp[0] - W.G[0], KH = W.Kp[1] - W.H[1];
  assert.deepEqual([FK, GK, KH], [4, 2, 1]);
  assert.equal(FK / GK, GK / KH);
  const m1 = CH17.slope(W.G, W.F).m, m2 = CH17.slope(W.G, W.H).m;
  assert.equal(m1, FK / GK);
  assert.equal(m2, -KH / GK);
  assert.equal(m1 * m2, -1);
  assert.equal(W.Kp[1], W.G[1]);
  assert.equal(W.F[0], W.H[0]);
});

test('your turn: JK has slope 3/5; N(18, −27) makes LN perpendicular, (18, 7) parallel, (18, 23) neither', () => {
  const jk = CH17.slope(W.J, W.Kj);
  assert.equal(jk.tex, '\\tfrac{3}{5}');
  assert.ok(Math.abs(jk.m * CH17.slope(W.L, W.N).m + 1) < 1e-12);
  assert.equal(CH17.slope(W.L, [18, 7]).m, jk.m);
  assert.ok(Math.abs(jk.m * CH17.slope(W.L, W.N23).m - 1) < 1e-12);
  assert.equal(CH17.slope(W.L, [18, -11]).tex, '−\\tfrac{3}{5}');
  const m = FIG.meetJK(-5 / 3);
  assert.ok(Math.abs(m[0] - 0.882) < 1e-3 && Math.abs(m[1] - 1.529) < 1e-3);
});

test('the turning lines: the dot starts at 40° on its circle and the walkthrough drags reach 80°, −30° and 10°', () => {
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 2e-3;
  assert.ok(near(FIG.onPar(40), [0.298, 2.928]));
  assert.ok(near(FIG.onPar(80), [-1.479, 3.954]));
  assert.ok(near(FIG.onPar(-30), [0.598, -0.5]));
  assert.ok(near(FIG.onPar(10), [0.954, 1.521]));
});
