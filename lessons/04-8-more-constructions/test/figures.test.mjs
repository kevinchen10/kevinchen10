import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the rusted compass: arcs of 2.5 from the ends of AB (8 long) leave a gap of 3; stepping in gives A′B′ = 3, whose arcs cross', () => {
  near(F.dist(F.HOOK.A, F.HOOK.B), 8);
  assert.equal(F.HOOK.r, 2.5);
  assert.equal(F.HOOK.gap, 3);
  assert.deepEqual(F.HOOK.A1, [-1.5, 0]);
  assert.deepEqual(F.HOOK.B1, [1.5, 0]);
  near(F.dist(F.HOOK.A1, F.HOOK.B1), 3);
  near(F.HOOK.X[0][0], 0); near(F.HOOK.X[0][1], 2); near(F.HOOK.X[1][1], -2);
  // the arcs about A and B (radius 2.5) do not meet, the ones about A′ and B′ do (2.5 is more than half of 3)
  assert.deepEqual(F.circleX(F.HOOK.A, 2.5, F.HOOK.B, 2.5), []);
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
  // P stays well below the arrowhead of the perpendicular bisector (drawn to y = 4.1), so no mark sits on it
  assert.ok(F.EQ.drag[3] <= 3.5 && F.EQ.drag[3] < F.EQ.bounds[3] - 0.5);
  for (const p of F.EQ_DEFAULT) assert.ok(p[1] <= F.EQ.drag[3]);
});

test('bisecting a 6 cm segment: an opening of 4 crosses at (0, ±2.646); 3 only touches; 2.5 misses', () => {
  const x = F.segX(4);
  near(x.C[0], 0); near(x.C[1], Math.sqrt(7)); near(x.D[1], -Math.sqrt(7));
  near(F.dist(x.C, F.SEG.A), 4); near(F.dist(x.C, F.SEG.B), 4);
  assert.deepEqual(F.segX(3).C, [0, 0]);
  assert.equal(F.segX(2.5), null);
  assert.equal(F.SEG.half, 3);
});

test('bisecting ∠A: 50° gives D ≈ (2.61, 0.42) and halves of 25°; the halves stay equal for every opening up to 120°', () => {
  assert.equal(F.ANG.theta, 50);
  assert.deepEqual(F.ANG.range, [50, 120]);
  const a = F.angle(50);
  near(a.D[0], 2.607, 1e-3); near(a.D[1], 0.4151, 1e-3);
  near(F.dist(a.A, a.B), F.ANG.r); near(F.dist(a.A, a.C), F.ANG.r); near(F.dist(a.B, a.D), F.ANG.r2); near(F.dist(a.C, a.D), F.ANG.r2);
  near(a.halves[0], 25); near(a.halves[1], 25);
  const w = F.angle(120);
  near(w.halves[0], 60); near(w.halves[1], 60);
  for (let t = F.ANG.range[0]; t <= F.ANG.range[1]; t += 5) {
    const g = F.angle(t);
    assert.ok(g.D, `D exists at ${t}°`);
    // D lies inside the drawn sides, and the ray reaches past it
    assert.ok(F.dist(g.A, g.D) < F.ANG.side && F.dist(g.A, g.D) < F.ANG.ray - 0.5, `D inside the figure at ${t}°`);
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
