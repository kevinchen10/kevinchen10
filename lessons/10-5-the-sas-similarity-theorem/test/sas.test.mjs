// The lesson's own numbers: the box camera (the image twice the flame), the candle 6 inches from the wall (CD/AB = PY/PX at every
// card position: 1 at 3 inches, 1/3 at 4.5, 2 at 2), the explore's △ABC (70°, 2, 3) and △DEF, the proof's triangles (G, H, BC = EH)
// with their altitudes, the obtuse pair whose altitudes fall outside, and the your-turn's crossing segments (ratio 1.5).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const SAS = createRequire(import.meta.url)('../src/sas.js');
const near = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const nearP = (p, q, eps = 1e-3) => { near(p[0], q[0], eps); near(p[1], q[1], eps); };

test('the box camera: the flame lands upside down on the back wall, twice as tall', () => {
  assert.equal(SAS.boxLand(SAS.BOX.flame[1]), 0); // the top of the flame lands low
  assert.equal(SAS.boxLand(SAS.BOX.flame[0]), 2); // the bottom lands high
});

test('the candle 6 inches from the wall: CD/AB = PY/PX for every card position', () => {
  assert.equal(SAS.WALL, 6);
  near(SAS.dist(SAS.FLAME.A, SAS.FLAME.B), 1);
  for (let p = SAS.P_RANGE[0]; p <= SAS.P_RANGE[1] + 1e-9; p += SAS.P_SNAP) {
    const c = SAS.cam(p);
    near(c.px + c.py, 6);
    near(SAS.dist(c.C, c.D) / SAS.dist(c.A, c.B), c.py / c.px, 1e-6);
    // A, P, C in line and B, P, D in line: the rays cross at the pinhole
    near(SAS.angleAt(c.P, c.A, c.C), 180, 1e-5); near(SAS.angleAt(c.P, c.B, c.D), 180, 1e-5);
    // C (the image of the top A) is low, D high: upside down
    assert.ok(c.C[1] < c.D[1]);
    // ∡APB = ∡CPD and ∡A = ∡C
    near(SAS.angleAt(c.P, c.A, c.B), SAS.angleAt(c.P, c.C, c.D), 1e-6);
    near(SAS.angleAt(c.A, c.B, c.P), SAS.angleAt(c.C, c.D, c.P), 1e-6);
  }
  near(SAS.cam(3).ratio, 1); near(SAS.cam(4.5).ratio, 1 / 3); near(SAS.cam(2).ratio, 2); near(SAS.cam(1.5).ratio, 3);
  assert.deepEqual([SAS.cam(4.5).px, SAS.cam(4.5).py], [4.5, 1.5]);
});

test('the explore: △ABC has ∡B = 70°, BA = 2, BC = 3; ∡D = ∡A exactly when ED/BA = EF/BC', () => {
  for (const narrow of [false, true]) {
    const A = SAS.exABC(narrow);
    near(SAS.angleAt(A.B, A.A, A.C), 70); near(SAS.dist(A.B, A.A), 2); near(SAS.dist(A.B, A.C), 3);
  }
  const s0 = SAS.exState(3, 4.5);
  near(s0.rBA, 1.5); near(s0.rBC, 1.5); near(s0.A, 70.94, 0.01); near(s0.C, 39.06, 0.01); near(s0.D, s0.A, 1e-6); near(s0.F, s0.C, 1e-6);
  const s1 = SAS.exState(SAS.ED_START, SAS.EF_START);
  near(s1.rBA, 2); near(s1.rBC, 1.5); near(s1.D, 59.8, 0.05);
  let pairs = 0;
  for (let ed = SAS.ED_RANGE[0]; ed <= SAS.ED_RANGE[1] + 1e-9; ed += SAS.ED_SNAP) {
    for (let ef = SAS.EF_RANGE[0]; ef <= SAS.EF_RANGE[1] + 1e-9; ef += SAS.EF_SNAP) {
      const s = SAS.exState(ed, ef);
      if (SAS.equalRatios(ed, ef)) { pairs++; near(s.D, s.A, 1e-6); near(s.F, s.C, 1e-6); } else assert.ok(Math.abs(s.D - s.A) > 1, `${ed}, ${ef}`);
    }
  }
  assert.ok(pairs >= 8);
});

test('the proof: G on ED with EG = BA; the parallel to DF meets EF at H with EH = BC; altitudes BK and EL keep the ratio', () => {
  for (const narrow of [false, true]) {
    const A = SAS.abc(narrow), D = SAS.def(), g = SAS.gh(), al = SAS.alt(narrow);
    near(SAS.angleAt(A.B, A.A, A.C), 70); near(SAS.angleAt(D.E, D.D, D.F), 70);
    near(SAS.dist(D.E, D.D) / SAS.dist(A.B, A.A), 1.6); near(SAS.dist(D.E, D.F) / SAS.dist(A.B, A.C), 1.6);
    near(SAS.dist(D.E, g.G), SAS.dist(A.B, A.A)); near(SAS.dist(D.E, g.H), 3);
    // GH ∥ DF
    const v = [g.H[0] - g.G[0], g.H[1] - g.G[1]], w = [D.F[0] - D.D[0], D.F[1] - D.D[1]];
    near(v[0] * w[1] - v[1] * w[0], 0, 1e-6);
    near(SAS.angleAt(g.G, D.E, g.H), SAS.angleAt(D.D, D.E, D.F), 1e-6);
    near(SAS.angleAt(al.K, A.A, A.B), 90); near(SAS.angleAt(al.L, D.D, D.E), 90);
    near(SAS.dist(A.B, al.K), 2.598); near(SAS.dist(D.E, al.L), 4.157);
    near(SAS.dist(D.E, al.L) / SAS.dist(A.B, al.K), 1.6, 1e-6);
  }
  nearP(SAS.gh().G, [-1.24, 1.687]); nearP(SAS.gh().H, [0.6, -1.5]);
});

test('the confession: ∡A is obtuse and the altitudes from B and E land outside, beyond A and D', () => {
  for (const narrow of [false, true]) {
    const o = SAS.obtuse(narrow);
    assert.ok(SAS.angleAt(o.A, o.B, o.C) > 90);
    near(SAS.angleAt(o.D, o.E, o.F), SAS.angleAt(o.A, o.B, o.C), 1e-6);
    // K lies on line AC beyond A (not between A and C)
    near(SAS.dist(o.K, o.C), SAS.dist(o.K, o.A) + SAS.dist(o.A, o.C));
    near(SAS.dist(o.L, o.F), SAS.dist(o.L, o.D) + SAS.dist(o.D, o.F));
    near(SAS.dist(o.E, o.L) / SAS.dist(o.B, o.K), 1.6);
  }
});

test('your turn: T, R, N in line and U, R, I in line; RT/RI = RU/RN = 1.5, so ∡T = ∡I (not ∡N)', () => {
  const Y = SAS.YT;
  near(SAS.angleAt(Y.R, Y.T, Y.N), 180, 1e-5); near(SAS.angleAt(Y.R, Y.U, Y.I), 180, 1e-5);
  near(SAS.dist(Y.R, Y.T) / SAS.dist(Y.R, Y.I), 1.5, 1e-6); near(SAS.dist(Y.R, Y.U) / SAS.dist(Y.R, Y.N), 1.5, 1e-6);
  near(SAS.angleAt(Y.T, Y.R, Y.U), SAS.angleAt(Y.I, Y.R, Y.N), 1e-6);
  assert.ok(Math.abs(SAS.angleAt(Y.T, Y.R, Y.U) - SAS.angleAt(Y.N, Y.R, Y.I)) > 5);
  nearP(Y.I, [2.263, 1.131]); nearP(Y.N, [2.263, -0.754]);
});
