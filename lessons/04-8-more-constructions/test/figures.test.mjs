import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the rusted compass: arcs of 3 from the ends of AB (8 long) leave a gap of 2; stepping in gives A′B′ = 2, whose arcs cross', () => {
  near(F.dist(F.HOOK.A, F.HOOK.B), 8);
  assert.equal(F.HOOK.r, 3);
  assert.equal(F.HOOK.gap, 2);
  assert.deepEqual(F.HOOK.A1, [-1, 0]);
  assert.deepEqual(F.HOOK.B1, [1, 0]);
  near(F.HOOK.X[0][0], 0); near(F.HOOK.X[0][1], Math.sqrt(8)); near(F.HOOK.X[1][1], -Math.sqrt(8));
  // the arcs about A and B (radius 3) do not meet, the ones about A′ and B′ do
  assert.deepEqual(F.circleX(F.HOOK.A, 3, F.HOOK.B, 3), []);
  // M is as far from A as from B
  near(F.dist(F.HOOK.M, F.HOOK.A), F.dist(F.HOOK.M, F.HOOK.B));
});

test('equidistant: a release snaps onto the middle line only when PA and PB nearly agree', () => {
  assert.deepEqual(F.eqSnap([0.02, 2]), [0, 2]);
  assert.deepEqual(F.eqSnap([-0.02, 3.6]), [0, 3.6]);
  assert.equal(F.eqSnap([1.5, 1]), null);
  assert.equal(F.eqSnap([2.5, 2.5]), null);
  for (const p of F.EQ_DEFAULT) near(F.dist(p, F.EQ.A), F.dist(p, F.EQ.B));
  near(F.dist(F.EQ.C, F.EQ.A), F.dist(F.EQ.C, F.EQ.B));
});

test('bisecting a 6 cm segment: an opening of 4 crosses at (0, ±2.646); 3 only touches; 2.5 misses', () => {
  const x = F.segX(4);
  near(x.C[0], 0); near(x.C[1], Math.sqrt(7)); near(x.D[1], -Math.sqrt(7));
  near(F.dist(x.C, F.SEG.A), 4); near(F.dist(x.C, F.SEG.B), 4);
  assert.deepEqual(F.segX(3).C, [0, 0]);
  assert.equal(F.segX(2.5), null);
  assert.equal(F.SEG.half, 3);
});

test('bisecting ∠A: D ≈ (0.50, 0.95) for 70°, and the two halves are equal for every opening in range', () => {
  const a = F.angle(70);
  near(a.D[0], 0.4986, 1e-3); near(a.D[1], 0.9498, 1e-3);
  near(F.dist(a.A, a.B), 3); near(F.dist(a.A, a.C), 3); near(F.dist(a.B, a.D), 2.5); near(F.dist(a.C, a.D), 2.5);
  for (let t = F.ANG.range[0]; t <= F.ANG.range[1]; t += 5) {
    const g = F.angle(t);
    assert.ok(g.D, `D exists at ${t}°`);
    near(g.halves[0], t / 2, 1e-6); near(g.halves[1], t / 2, 1e-6);
  }
});

test('△TUG: the bisector of ∠G meets TU at (−1.29, −1.5), 1.29 left of the midpoint (0, −1.5)', () => {
  const t = F.TUG;
  near(t.foot[0], -1.293, 1e-3); assert.equal(t.foot[1], -1.5);
  assert.deepEqual(t.mid, [0, -1.5]);
  near(t.miss, 1.293, 1e-3);
  // the foot splits TU in the ratio GT : GU, and the construction point Q lies on the bisector
  near((t.foot[0] - t.T[0]) / (t.U[0] - t.foot[0]), t.GT / t.GU, 1e-6);
  near(F.angleAt(t.G, t.T, t.Q), F.angleAt(t.G, t.U, t.Q), 1e-6);
  assert.ok(t.GT < t.GU);
});
