import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the canyon map: AD ⊥ ℓ and CE ⊥ ℓ, CB = BA, and E, B, D in one line', () => {
  const { A, B, C, D, E } = F.MAP;
  near(F.angleAt(A, D, B), 90);
  near(F.angleAt(C, B, E), 90);
  near(F.dist(C, B), F.dist(B, A));
  assert.ok(F.collinear(E, B, D));
  near(F.angleAt(B, A, D), F.angleAt(B, C, E)); // vertical angles
  near(F.dist(A, D), F.dist(C, E));             // the distance across and its copy
  near(F.dist(A, D), 4.5);
  // the strides: as many from B to C as from A to B; the sight line from E through B reaches D
  assert.equal(F.strides(A, B).length, F.strides(B, C).length);
  const end = F.sightEnd(E);
  near(end[0], D[0]); near(end[1], D[1]);
});

test('the ride for any corner B: CB = BA, CE ⊥ ℓ, E, B and D in one line, and CE = AD', () => {
  const { A, D } = F.MAP;
  for (let n = 4; n <= 7; n++) { // the drag's range
    const { B, C, E } = F.rideFor(-n * F.MAP.stride);
    near(F.dist(C, B), F.dist(B, A));
    near(F.angleAt(C, B, E), 90);
    assert.ok(F.collinear(E, B, D));
    near(F.dist(C, E), F.dist(A, D));
    near(F.dist(C, E) / F.MAP.stride, 9);
  }
  const r = F.rideFor(F.MAP.B[0]);
  assert.deepEqual([r.B, r.C, r.E], [F.MAP.B, F.MAP.C, F.MAP.E]); // the ride on the map is one of them
});

test('three triangles: ABC and DEF are each congruent to GHI (DEF turned over), so to each other', () => {
  for (const narrow of [false, true]) {
    const { ghi, abc, def } = F.THREE(narrow);
    const d = (t, a, b) => F.dist(t[a], t[b]);
    near(d(abc, 'A', 'B'), d(ghi, 'G', 'H')); near(d(def, 'D', 'E'), d(ghi, 'G', 'H'));
    near(d(abc, 'A', 'C'), d(ghi, 'G', 'I')); near(d(def, 'D', 'F'), d(ghi, 'G', 'I'));
    near(F.angleAt(abc.A, abc.B, abc.C), F.angleAt(def.D, def.E, def.F));
    const cross = (t, [a, b, c]) => (t[b][0] - t[a][0]) * (t[c][1] - t[a][1]) - (t[b][1] - t[a][1]) * (t[c][0] - t[a][0]);
    assert.ok(Math.sign(cross(abc, 'ABC')) === Math.sign(cross(ghi, 'GHI')));
    assert.ok(Math.sign(cross(def, 'DEF')) === -Math.sign(cross(ghi, 'GHI')));
  }
  // reshaping GHI (as the theorem's beat does) keeps both copies congruent to it
  for (const narrow of [false, true]) {
    const { ghi, abc, def } = F.THREE(narrow, { G: F.GHI.G, H: F.GHI.H, I: [0.3, 1.85] });
    near(F.dist(abc.A, abc.C), F.dist(ghi.G, ghi.I)); near(F.dist(def.D, def.F), F.dist(ghi.G, ghi.I));
    near(F.dist(abc.B, abc.C), F.dist(def.E, def.F));
  }
});

test('the split triangle: CH = CD, CA bisects ∠HCD, A on HD, ∠1 = ∠2 = 90°', () => {
  const { C, H, D, A } = F.KITE;
  near(F.dist(C, H), F.dist(C, D));
  near(F.angleAt(C, H, A), F.angleAt(C, A, D));
  assert.ok(F.collinear(H, A, D));
  near(F.angleAt(A, H, C), 90); near(F.angleAt(A, C, D), 90);
});

test('the lake: walking on as far again copies LK; the walks add to about 8.5, LK is 6', () => {
  const { L, K, P, L2, K2 } = F.LAKE;
  near(F.dist(P, L2), F.dist(P, L)); near(F.dist(P, K2), F.dist(P, K));
  assert.ok(F.collinear(L, P, L2)); assert.ok(F.collinear(K, P, K2));
  near(F.dist(L2, K2), F.dist(L, K));
  near(F.LAKE.lk, 6);
  near(Math.round(F.LAKE.walk * 10) / 10, 8.5);
  assert.ok(F.LAKE.walk > F.LAKE.lk);
});
