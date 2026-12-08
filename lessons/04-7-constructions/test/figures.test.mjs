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
