import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const TR = require('../src/trip.js');
const CH5 = require('../../shared/src/ch5.js');
const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`);

test('the frog: 4 ft then 6 ft; 9.4 ft at 40°, 8 ft at about 76°, 10 ft straight on, and less than 10 ft for every turn', () => {
  near(TR.dist(TR.S, TR.J), 4);
  near(TR.dist(TR.J, TR.F(40)), 6);
  near(TR.d(TR.FIRST), 9.42);
  assert.equal(TR.fmt(TR.d(TR.FIRST)), '9.4');
  near(TR.EIGHT, 75.52);
  near(TR.d(TR.EIGHT), 8, 1e-9);
  assert.equal(TR.fmt(TR.d(TR.EIGHT)), '8');
  near(TR.F(TR.EIGHT)[0], 5.5); near(TR.F(TR.EIGHT)[1], 5.81);
  near(TR.d(0), 10, 1e-9);
  assert.equal(TR.MAX, 10);
  // every turn the explore allows lands strictly closer than 10 ft (so 12 is never reached), and the widest stays above 3 ft
  for (let deg = 1; deg <= TR.TURN_MAX; deg++) { const d = TR.d(deg); assert.ok(d < 10, `${deg}: ${d}`); }
  assert.equal(TR.fmt(TR.d(TR.TURN_MAX)), '3.2');
  // the readout shows 10 only straight on: a small turn reads 9.99, a wider one a single decimal
  assert.equal(TR.fmtD(0), '10');
  for (let deg = 1; deg <= TR.TURN_MAX; deg++) assert.notEqual(TR.fmtD(deg), '10', `${deg}°`);
  assert.equal(TR.fmtD(1), '9.99'); assert.equal(TR.fmtD(10), '9.96'); assert.equal(TR.fmtD(TR.FIRST), '9.4'); assert.equal(TR.fmtD(TR.EIGHT), '8');
});

test('the proof figure: BD = BC, D on ray AB beyond B, ∡1 = ∡2, ∡ACD = ∡3 + ∡1, AD = AB + BC > AC', () => {
  const P = TR.PROOF, N = TR.proofNumbers();
  near(P.D[0], 2.98); near(P.D[1], 6.98);
  near(N.AB, 3.96); near(N.BC, 5.91); near(N.BD, N.BC, 1e-9); near(N.AC, 8); near(N.AD, 9.87);
  near(N.AD, N.AB + N.BD, 1e-9);
  near(N.a1, N.a2, 1e-9); near(N.a1, 53.35); near(N.a3, 28.3); near(N.ACD, 81.65);
  near(N.ACD, N.a3 + N.a1, 1e-9);
  assert.ok(N.ACD > N.a2 && N.AD > N.AC && N.AB + N.BC > N.AC);
});

test('the other two corners: the laid-off points land on the right rays at the right distances', () => {
  const P = TR.PROOF, C = TR.CORNERS;
  near(TR.dist(P.C, C.C.D), P.BC, 1e-9); near(C.C.D[1], 0, 1e-9); near(C.C.D[0], 9.906);
  near(TR.dist(P.A, C.A.D), 8, 1e-9); near(TR.dist(P.B, C.A.D), TR.dist(P.B, P.A) + 8, 1e-9);
});

test('three lengths: KEN fails by a 1 cm gap; the quick test agrees, and the frog going straight on is the flat case', () => {
  const d = TR.KEN;
  near(TR.dist(d.P, d.Q), d.base, 1e-9);
  assert.equal(CH5.kind(d.base, d.rP, d.rQ), 'none');
  near(CH5.gap(TR.KEN.P, TR.KEN.Q, 2, 5), 1, 1e-9);
  assert.deepEqual(TR.test(8, 2, 5), { short: 7, long: 8, ok: false });
  assert.deepEqual(TR.test(4, 6, 10), { short: 10, long: 10, ok: false });
  assert.equal(CH5.kind(10, 4, 6), 'flat');
  assert.deepEqual(TR.test(4, 6, 8), { short: 10, long: 8, ok: true });
});

test('triangle RUM: 50°, 30°, 100°, and 50° + 30° < 100°', () => {
  const R = TR.RUM;
  near(TR.angleAt(R.R, R.U, R.M), 50, 0.2); near(TR.angleAt(R.U, R.R, R.M), 30, 0.2); near(TR.angleAt(R.M, R.R, R.U), 100, 0.2);
});
