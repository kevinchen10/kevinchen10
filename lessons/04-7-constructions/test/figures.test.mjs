import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the segment copy: D is AB = √17 from C, on ℓ', () => {
  near(F.SEG.len, Math.sqrt(17));
  near(F.dist(F.SEG.C, F.SEG.D), F.SEG.len, 1e-8);
  assert.equal(F.SEG.D[1], -2);
  near(F.SEG.D[0], 0.123, 1e-3);
});

test('the angle copy: for every opening in range, BF = AE, BG = AD, FG = DE and ∡B = ∡A', () => {
  const a = F.angle();
  near(F.angleAt(a.A, a.lowTip, a.upTip), 50, 1e-6);
  near(a.chord, 2.113, 1e-3);
  near(a.D[0], -4.393, 1e-3); near(a.D[1], 0.915, 1e-3); near(a.G[0], 2.607, 1e-3);
  for (let t = F.ANG.range[0]; t <= F.ANG.range[1]; t += 5) {
    const g = F.angle(t);
    near(F.dist(g.B, g.F), F.dist(g.A, g.E)); near(F.dist(g.B, g.G), F.dist(g.A, g.D));
    near(F.dist(g.F, g.G), F.dist(g.D, g.E), 1e-8); near(g.chord, F.dist(g.D, g.E), 1e-8);
    near(F.angleAt(g.B, g.C, g.G), t, 1e-6);
    // G is where the arc about F crosses the long arc about B, inside both drawn arcs
    near(F.heading(g.F, g.G), (g.arcF[0] + g.arcF[1]) / 2, 1e-6);
    assert.ok(t + 1 < F.ARC_B[1] && g.arcA[0] < 0 && g.arcA[1] > t);
  }
  assert.ok(F.ANG.range[0] < F.ANG.narrow && F.ANG.wide < F.ANG.range[1]);
});

test('the triangle copy: DE = AB = 4, DF = AC, EF = BC; F is where the two arcs cross', () => {
  near(F.AB_LEN, 4); near(F.dist(F.DEF.D, F.DEF.E), 4);
  near(F.TRI_F[0], 2, 1e-9); near(F.TRI_F[1], 1.3, 1e-9);
  near(F.dist(F.DEF.D, F.TRI_F), F.AC_LEN); near(F.dist(F.DEF.E, F.TRI_F), F.BC_LEN);
  const hD = F.heading(F.DEF.D, F.TRI_F), hE = F.heading(F.DEF.E, F.TRI_F);
  assert.ok(hD > F.TRI_ARC_D[0] && hD < F.TRI_ARC_D[1] && hE > F.TRI_ARC_E[0] && hE < F.TRI_ARC_E[1]);
});

test('the difference: AR = 5, CO = 2, XY = AR, YZ = CO, XZ = 3', () => {
  const d = F.DIFF;
  near(d.ar, 5); near(d.co, 2);
  near(F.dist(d.X, d.Y), d.ar); near(F.dist(d.Y, d.Z), d.co); near(F.dist(d.X, d.Z), 3);
  near(F.dist(d.Y, d.ON), d.co); near(F.dist(d.X, d.ON), 7);
});

test('PUMA keeps its four sides 4, 3, 3.5, 2.5 at 100°, 110° and 70°, in three different shapes', () => {
  const shapes = [F.PUMA.angleU, ...F.PUMA.bends].map((t) => {
    const q = F.pumaAt(t);
    near(F.dist(q.P, q.U), 4); near(F.dist(q.U, q.M), 3); near(F.dist(q.M, q.A), 3.5, 1e-8); near(F.dist(q.A, q.P), 2.5, 1e-8);
    near(F.angleAt(q.U, q.P, q.M), t, 1e-6);
    return q;
  });
  assert.ok(F.dist(shapes[0].A, shapes[1].A) > 0.5 && F.dist(shapes[0].A, shapes[2].A) > 1);
  for (const s of F.PUMA_SEGS) near(F.dist(s.p, s.q), F.PUMA[s.id]);
  // it comes to rest far from its first shape, so the two read as different
  assert.equal(F.PUMA.bends[F.PUMA.bends.length - 1], 70);
  assert.ok(F.dist(shapes[0].A, shapes[2].A) > 1.5);
});

test('the live triangle copy: wherever C goes in its box, DF = AC, EF = BC, ∡F = ∡C, and F stays above ℓ', () => {
  // the layout the lesson used before triAt: wide as drawn; narrow with △ABC moved by (5, 4.2) and the copy by (−2.5, 0)
  const w = F.triAt(false), n = F.triAt(true);
  assert.deepEqual([w.A, w.B, w.C, w.D, w.E, w.F], [F.ABC.A, F.ABC.B, F.ABC.C, F.DEF.D, F.DEF.E, F.TRI_F]);
  assert.deepEqual([n.A, n.B, n.C, n.D, n.E, n.F], [[-2, 4.7], [2, 4.7], [-0.5, 7.5], [-2, -1.5], [2, -1.5], [-0.5, 1.3]]);
  near(F.angleAt(w.C, w.A, w.B), 69.9, 0.1);
  for (const narrow of [false, true]) {
    const b = F.TRI_C_BOX(narrow), base = F.triAt(narrow);
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) {
      const q = F.triAt(narrow, [b[0] + (b[2] - b[0]) * i / 4, b[1] + (b[3] - b[1]) * j / 4]);
      assert.deepEqual([q.D, q.E], [base.D, base.E]);
      near(F.dist(q.D, q.F), F.dist(q.A, q.C), 1e-8); near(F.dist(q.E, q.F), F.dist(q.B, q.C), 1e-8);
      near(F.angleAt(q.F, q.D, q.E), F.angleAt(q.C, q.A, q.B), 1e-6);
      assert.ok(q.C[1] - q.A[1] >= 1.2 - 1e-9 && q.F[1] > q.D[1] + 1.1, 'a real triangle, and F clear of ℓ');
    }
  }
});
