import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('the right triangle: legs 4.5 and 5, area 11.25, half of rectangle ABCD', () => {
  const { A, B, C, D } = F.RT;
  assert.equal(F.RT.AB, 4.5); assert.equal(F.RT.BC, 5);
  assert.equal(F.RT.area, 11.25);
  assert.equal(F.area([A, B, C, D]), 2 * F.RT.area);
  assert.ok(near(F.area([C, D, A]), F.RT.area));
});

test('the acute triangle: base 7, altitude 4.5, area 15.75 = ½ · BD · (AD + DC); B anywhere on the parallel keeps it', () => {
  assert.equal(F.GT.AC, 7); assert.equal(F.GT.BD, 4.5);
  assert.ok(near(F.GT.AD + F.GT.DC, F.GT.AC));
  assert.equal(F.GT.area, 15.75);
  for (const x of [-6.5, -3.5, 0, 3.5, 5.5, 6.5]) assert.ok(near(F.liveArea(x), 15.75));
  const f = F.foot(F.OT.B, F.OT.A, F.OT.C);
  assert.ok(f[0] > F.OT.C[0], 'the obtuse triangle\'s foot lies past C');
});

test('△LOU: OT 7, TU 18, OU 25, LT 24, LU 30, area 300, OS 20', () => {
  const L = F.LOU;
  for (const [k, v] of Object.entries({ OT: 7, TU: 18, OU: 25, LT: 24, LU: 30, LO: 25, OS: 20, area: 300 })) assert.ok(near(L[k], v), `${k} = ${L[k]}`);
  assert.ok(near(0.5 * L.OU * L.LT, 300)); assert.ok(near(0.5 * L.LU * L.OS, 300));
  assert.notEqual(30 * 10, 0.5 * 30 * 10); // the tempting 10 forgets the ½
});

test('rhombus GERA: diagonals 4 and 7 cross at right angles, area 14', () => {
  const R = F.RH;
  assert.equal(R.EA, 4); assert.equal(R.GR, 7); assert.equal(R.GN + R.NR, R.GR);
  assert.equal(R.area, 14); assert.equal(0.5 * R.EA * R.GR, 14);
  const u = [R.E[0] - R.A[0], R.E[1] - R.A[1]], v = [R.R[0] - R.G[0], R.R[1] - R.G[1]];
  assert.equal(u[0] * v[0] + u[1] * v[1], 0);
});

test('your turn: 5, 5, 6 and 5, 5, 8 both have area 12 (altitudes 4 and 3); 5, 5, 10 lies flat with area 0', () => {
  assert.equal(F.isoAlt(5, 6), 4); assert.equal(F.isoAlt(5, 8), 3); assert.equal(F.isoAlt(5, 10), 0);
  assert.equal(F.isoArea(5, 6), 12); assert.equal(F.isoArea(5, 8), 12); assert.equal(F.isoArea(5, 10), 0);
  for (const n of [false, true]) assert.deepEqual(F.trio(n).map((d) => Math.round(F.hyp(d.P, d.Q) * 1e9) / 1e9), [6, 8, 10]);
});

test('the hinge: base 6 and 8 give area 12; the most is 12.5; near θ = 89° the base is almost 10 and the area almost 0', () => {
  const th6 = Math.asin(0.6) * 180 / Math.PI, th8 = Math.asin(0.8) * 180 / Math.PI;
  assert.ok(near(F.hingeBase(th6), 6) && near(F.hingeArea(th6), 12));
  assert.ok(near(F.hingeBase(th8), 8) && near(F.hingeArea(th8), 12));
  assert.ok(near(F.hingeArea(45), 12.5));
  assert.ok(F.hingeBase(89) > 9.99 && F.hingeArea(89) < 0.5);
  assert.ok(near(F.hingeOf(F.hingePts(30).Q), 30));
});
