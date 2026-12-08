import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('the fish grid: every slanted cell keeps its rectangle\'s base 1.5, altitude 1.2 and area 1.8', () => {
  for (const narrow of [false, true]) {
    const at = F.fishAt(narrow);
    for (let i = 0; i < F.FISH.nu; i++) for (let j = 0; j < F.FISH.nv; j++) {
      const r = F.cellPts(at.first, F.FISH.v, i, j), p = F.cellPts(at.second, F.FISH.lean, i, j);
      assert.ok(near(F.area(r), 1.8) && near(F.area(p), 1.8));
      assert.ok(near(F.hyp(p[0], p[1]), 1.5) && near(p[3][1] - p[0][1], 1.2));
    }
    assert.ok(near(F.area(F.FISH.body.map(([s, t]) => F.gridAt(at.first, F.FISH.v, s, t))), F.area(F.FISH.body.map(([s, t]) => F.gridAt(at.second, F.FISH.lean, s, t)))), 'the two fish have the same area');
  }
  assert.ok(near(F.FISH.lean[0] / F.FISH.lean[1], F.FISH.k));
});

test('the parallelogram: AD = 6, BE = 3.5, area 21 wherever B slides; perimeter 19 upright, about 24.2 at the far lean', () => {
  assert.equal(F.PG.AD, 6); assert.equal(F.PG.BE, 3.5); assert.equal(F.PG.area, 21);
  for (let x = F.PG.xMin; x <= F.PG.xMax; x += 0.5) assert.ok(near(F.pgArea(x), 21));
  assert.equal(F.pgPerim(F.PG.A[0]), 19);
  assert.ok(near(F.pgPerim(F.PG.xMax), 12 + 2 * Math.hypot(5, 3.5)));
  assert.ok(F.pgPerim(F.PG.xMax) > 24.2 && F.pgPerim(F.PG.xMax) < 24.25);
  assert.ok(near(2 * F.area([F.PG.A, F.PG.B, F.PG.D]), 21), 'diagonal BD halves it');
});

test('the trapezoid: b = 8, a = 3, h = 3.5, area 19.25 = sum of the triangles; a = 0 is a triangle, a = 8 a parallelogram', () => {
  const { A, B, C, D, E, F: Fp } = F.TZ;
  assert.equal(F.TZ.b, 8); assert.equal(F.TZ.a, 3); assert.equal(F.TZ.h, 3.5);
  assert.equal(F.TZ.area, 19.25);
  assert.ok(near(F.area([A, B, C, D]), 19.25));
  assert.ok(near(F.area([A, B, D]) + F.area([C, D, B]), 19.25));
  assert.ok(near(F.hyp(D, Fp), F.hyp(B, E)), 'DF = BE');
  assert.equal(F.tzA(F.TZ.cMin), 0); assert.equal(F.tzA(F.TZ.cMax), 8);
  assert.equal(F.trapArea(0, 8, 3.5), 14); assert.equal(F.trapArea(8, 8, 3.5), 28);
});

test('the hinged frame: area 24 upright, about 18.4 at 50°, perimeter 20 throughout', () => {
  assert.ok(near(F.frameArea(90), 24));
  assert.ok(Math.abs(F.frameArea(50) - 18.4) < 0.05);
  assert.equal(F.framePerim(), 20);
  const p = F.framePts(50);
  assert.ok(near(F.hyp(p.A, p.B), 4) && near(F.hyp(p.B, p.C), 6));
  assert.ok(near(F.area([p.A, p.B, p.C, p.D]), F.frameArea(50)));
});
