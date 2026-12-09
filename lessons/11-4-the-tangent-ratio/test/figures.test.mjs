import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');

const r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const rightAt = (V, P, Q) => Math.abs((P[0] - V[0]) * (Q[0] - V[0]) + (P[1] - V[1]) * (Q[1] - V[1])) < 1e-9;

test('the end car: 14 ft high at 15°, about 52 ft long; the ghost ramps give 14 ft and about 24 ft', () => {
  const C = F.CAR;
  assert.ok(rightAt(C.C, C.A, C.B));
  assert.equal(r(F.angle(C.A, C.C, C.B)), 15);
  assert.equal(r(C.h * C.ft), 14);
  assert.equal(Math.round(C.w * C.ft), 52);
  assert.equal(Math.round(14 / 0.268), 52);
  assert.equal(r((C.w - C.ghost45[0]) * C.ft), 14);
  assert.equal(Math.round((C.w - C.ghost30[0]) * C.ft), 24);
  assert.equal(r(F.angle(C.ghost45, C.C, C.B)), 45);
  assert.equal(r(F.angle(C.ghost30, C.C, C.B)), 30);
  // the stretched ramp keeps 15° at every length
  for (const cx of [4, 8, 11, 14]) { const P = F.CAR.at(cx); assert.equal(r(F.angle(P.A, P.C, P.B)), 15); assert.equal(r(P.B[1] / cx), 0.268); }
});

test('the two 35° triangles: legs 2.80/4 and 4.20/6, both 0.700, in both layouts', () => {
  for (const narrow of [false, true]) {
    const P = F.TWO(narrow);
    assert.ok(rightAt(P.C, P.A, P.B) && rightAt(P.F, P.D, P.E));
    assert.equal(r(F.angle(P.A, P.C, P.B)), 35); assert.equal(r(F.angle(P.D, P.F, P.E)), 35);
    assert.equal(r(F.len(P.C, P.B), 2), 2.80); assert.equal(r(F.len(P.A, P.C)), 4);
    assert.equal(r(F.len(P.F, P.E), 2), 4.20); assert.equal(r(F.len(P.D, P.F)), 6);
    assert.equal(r(F.len(P.C, P.B) / F.len(P.A, P.C)), 0.700); assert.equal(r(F.len(P.F, P.E) / F.len(P.D, P.F)), 0.700);
  }
});

test('the shadow, the palm tree and the street: their angles and the suns on the line of sight', () => {
  const S = F.SH, M = F.PALM, T = F.ST;
  assert.equal(r(F.angle(S.A, S.C, S.B)), 40);
  assert.equal(Math.round(-S.A[0] * 20), 83);
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  assert.ok(Math.abs(cross(S.A, S.B, S.sun)) < 1e-9, 'the sun is on the line from the shadow’s tip through the head');
  assert.ok(Math.abs(cross(M.A, M.B, M.sun)) < 1e-9, 'the sun is on the line from the shadow’s tip through the treetop');
  assert.equal(r(M.B[1] / -M.A[0]), 0.700);
  assert.equal(Math.round(F.angle(M.A, M.C, M.B)), 35);
  assert.equal(r((M.B[1] * 5) / 21), 1); assert.equal(r((-M.A[0] * 5) / 30), 1);
  assert.equal(r(F.angle(T.A, T.C, T.B)), 15);
  assert.equal(Math.round(T.B[1] * 10), 32);
});

test('the trains: the left train climbs, crosses the roofs and comes back down to the track past the far ramp', () => {
  for (const narrow of [false, true]) {
    const P = F.trainPath(narrow), cars = F.rightTrain(narrow);
    const last = cars[cars.length - 1];
    assert.equal(cars[0].kind, 'rampUp'); assert.equal(last.kind, 'rampDown');
    // stopped: the engine's front is short of the first ramp
    const stop = F.leftCars(narrow, P, F.arcAtX(P, F.TR.stopX));
    assert.ok(Math.max(...stop[0].poly.map((p) => p[0])) < cars[0].x0, 'the engine stops before the ramp');
    // at the top: the cars ride on the roofs
    const end = F.leftCars(narrow, P, F.overArc(narrow));
    const backX = Math.min(...end[end.length - 1].poly.map((p) => p[0]));
    assert.ok(backX > last.x0 + F.TR.L, 'the whole left train is past the far ramp at the end');
    for (const c of end) for (const w of c.wheels) assert.ok(Math.abs(w[1] - (F.TR.rail + F.TR.floor - 0.13)) < 1e-6, 'back on the track');
    // the first end car is the triangle that grows into the end car
    const R = F.rampTri();
    assert.ok(rightAt(R.C, R.A, R.B));
  }
});

test('the turning triangle stays right-angled at C with AB = 5 from 5° to 75°', () => {
  for (const d of [5, 15, 35, 45, 60, 75]) {
    const P = F.turnAt(d);
    assert.ok(rightAt(P.C, P.A, P.B));
    assert.equal(r(F.len(P.A, P.B)), 5);
    assert.equal(r(F.angle(P.A, P.C, P.B)), d);
  }
});
