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
  // the still box holds the whole figure with F (x = 4) and its name; the drag of C needs the wider TZ.box
  const [x0, y0, x1, y1] = F.TZ.still;
  for (const p of [A, B, C, D, E, Fp]) assert.ok(p[0] >= x0 && p[0] <= x1 - 0.8 && p[1] >= y0 && p[1] <= y1);
  assert.ok(F.TZ.box[2] >= F.TZ.cMax && F.TZ.still[2] < F.TZ.box[2]);
});

test('any side may be the base: the altitude to AB comes from D, lands on AB, and AB times it is 21', () => {
  const { A, B, D } = F.PG, G = F.PG.footAB;
  const d = [B[0] - A[0], B[1] - A[1]], e = [D[0] - G[0], D[1] - G[1]];
  assert.ok(near(d[0] * e[0] + d[1] * e[1], 0), 'perpendicular to AB');
  assert.ok(G[1] > A[1] && G[1] < B[1], 'the foot lies on side AB');
  assert.ok(near(F.hyp(A, B) * F.hyp(D, G), 21));
});

test('the hinged frame: area 24 upright, 18 at altitude 3 (a copy of RAVE), perimeter 20 throughout', () => {
  assert.ok(near(F.frameArea(90), 24));
  assert.ok(near(F.frameAlt(F.FRAME.phi1), 3) && near(F.frameArea(F.FRAME.phi1), 18));
  assert.equal(F.framePerim(), 20);
  const p = F.framePts(F.FRAME.phi1);
  assert.ok(near(F.hyp(p.A, p.B), 4) && near(F.hyp(p.B, p.C), 6));
  assert.ok(near(F.area([p.A, p.B, p.C, p.D]), 18));
  assert.ok(p.C[0] < F.FRAME.leanBox[2] - 0.3, 'the leaned frame stays inside its box');
});

test('RAVE, HOLS and VERD: perimeters 20, 20, 23; areas 18, 14, 18; each a parallelogram with its labeled sides', () => {
  const want = { RAVE: [20, 18], HOLS: [20, 14], VERD: [23, 18] };
  for (const narrow of [false, true]) {
    for (const [k, [rho, a]] of Object.entries(want)) {
      const sp = F.PGS[k], P = F.cornersOf(sp, F.pgsAt(narrow)[k]);
      assert.equal(sp.perim, rho); assert.equal(sp.area, a);
      assert.ok(near(F.hyp(P[0], P[1]), sp.base) && near(F.hyp(P[2], P[3]), sp.base));
      assert.ok(near(F.hyp(P[0], P[3]), sp.side) && near(F.hyp(P[1], P[2]), sp.side));
      assert.ok(near(P[3][1] - P[0][1], sp.alt));
      assert.ok(near(F.area(P), a));
      assert.ok(sp.off > 0 && sp.off < sp.base, 'the altitude from the top-left corner lands on the base');
      const box = F.pgsBox(narrow);
      for (const q of P) assert.ok(q[0] > box[0] + 0.8 && q[0] < box[2] - 0.6 && q[1] > box[1] + 0.8 && q[1] < box[3] - 1, `${k} fits its box`);
    }
  }
  // RAVE is the frame leaned to altitude 3
  assert.deepEqual([F.PGS.RAVE.base, F.PGS.RAVE.side, F.PGS.RAVE.alt], [F.FRAME.base, F.FRAME.side, 3]);
});
