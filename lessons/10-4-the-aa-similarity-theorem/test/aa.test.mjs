// The lesson's own numbers: the redwood and the mirror (6, 2, 115: 345 ft), △ABC and △DEF (50°, 70°, 60°; 1.6 times), the two
// copies of △ABC in the proof, the corollary's triangles, and the tree measured by shadows (6, 20, 10: 18 ft).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const AA = createRequire(import.meta.url)('../src/aa.js');
const near = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const nearP = (p, q, eps = 1e-3) => { near(p[0], q[0], eps); near(p[1], q[1], eps); };

test('the redwood: eyes 6 ft up, mirror 2 ft and 115 ft away, so the tree is 345 ft; the wrong heights add or forget to divide', () => {
  assert.deepEqual([AA.TREE.cd, AA.TREE.md, AA.TREE.mb], [6, 2, 115]);
  assert.equal(AA.TREE.ab, 345);
  assert.equal(AA.TREE.ab / AA.TREE.cd, AA.TREE.mb / AA.TREE.md); // 57.5
  assert.deepEqual(AA.HEIGHTS, { h123: 123, h345: 345, h690: 690 });
});

test('the mirror drawing: the ray A → M → C makes equal angles with the ground, and B and D are right angles', () => {
  const M = AA.MIRROR;
  near(AA.angleAt(M.M, M.A, M.B), AA.angleAt(M.M, M.C, M.D), 1e-6);
  near(AA.angleAt(M.B, M.A, M.M), 90); near(AA.angleAt(M.D, M.C, M.M), 90);
  near(AA.dist(M.M, M.B), 7); near(AA.dist(M.M, M.D), 2);
  // the drawing is not to scale (the gray note says so): on screen the tree is 3.5 times the eye height, not 57.5
  near(AA.dist(M.A, M.B) / AA.dist(M.C, M.D), 3.5, 1e-6);
});

test('△ABC has angles 50°, 70°, 60° and BC = 3; △DEF keeps 50° at D and 70° at E at every size, so every side ratio is 3/EF', () => {
  for (const narrow of [false, true]) {
    const A = AA.abc(narrow);
    near(AA.angleAt(A.A, A.B, A.C), 50); near(AA.angleAt(A.B, A.A, A.C), 70); near(AA.angleAt(A.C, A.A, A.B), 60);
    near(AA.dist(A.B, A.C), 3); near(AA.dist(A.A, A.B), 3.392); near(AA.dist(A.A, A.C), 3.680);
  }
  nearP(AA.abc(false).A, [-6.34, 1.687]); nearP(AA.abc(true).B, [-2.4, 5.4]);
  for (let ef = AA.EF_RANGE[0]; ef <= AA.EF_RANGE[1] + 1e-9; ef += AA.EF_SNAP) {
    const P = AA.def(ef), A = AA.abc(false);
    near(AA.angleAt(P.D, P.E, P.F), 50); near(AA.angleAt(P.E, P.D, P.F), 70);
    near(AA.dist(A.B, A.A) / AA.dist(P.E, P.D), 3 / ef, 1e-9);
    near(AA.dist(A.B, A.C) / AA.dist(P.E, P.F), 3 / ef, 1e-9);
    near(AA.dist(A.A, A.C) / AA.dist(P.D, P.F), 3 / ef, 1e-9);
  }
  const full = AA.def(AA.EF_START);
  nearP(full.D, [-0.544, 3.599]); nearP(full.F, [2.4, -1.5]);
  near(AA.EF_START / AA.BC, 1.6);
  nearP(AA.def(3).D, [-1.24, 1.687]);
});

test('the copies: G and H with EG = BA and EH = BC, GH ∥ DF; G₂ and H₂ with DG₂ = AB and DH₂ = AC, G₂H₂ ∥ EF', () => {
  const P = AA.def(AA.EF_START), c = AA.copyE(), c2 = AA.copyD();
  nearP(c.G, [-1.24, 1.687]); nearP(c.H, [0.6, -1.5]);
  near(AA.dist(P.E, c.G), AA.AB); near(AA.dist(P.E, c.H), AA.BC);
  const cross = (p, q, r, s) => (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
  near(cross(c.G, c.H, P.D, P.F), 0, 1e-6);
  near(AA.dist(P.E, c.G) / AA.dist(P.E, P.D), AA.dist(P.E, c.H) / AA.dist(P.E, P.F), 1e-9);
  nearP(c2.G2, [-1.704, 0.412]); nearP(c2.H2, [1.296, 0.412]);
  near(cross(c2.G2, c2.H2, P.E, P.F), 0, 1e-6);
  near(AA.dist(P.D, c2.G2), AA.AB); near(AA.dist(P.D, c2.H2), AA.AC);
});

test('the corollary: three triangles with the same angles at scales 0.6, 0.9 and 1.2; the largest is the same on a phone', () => {
  assert.deepEqual(AA.CORO_SCALES, [0.6, 0.9, 1.2]);
  for (const narrow of [false, true]) {
    AA.coro(narrow).forEach((t, k) => {
      near(AA.angleAt(t.A, t.B, t.C), 50); near(AA.angleAt(t.B, t.A, t.C), 70);
      near(AA.dist(t.B, t.C), 3 * AA.CORO_SCALES[k]);
    });
  }
  assert.deepEqual(AA.coro(true)[2], AA.coro(false)[2]);
});

test('the shadows: 6 ft tall, 20 ft from the tree, 10 ft from the tip; the whole shadow is 30 ft and the tree 18 ft; 12 uses BD', () => {
  const S = AA.SHADOW, ft = AA.SHADOW_FT;
  near(AA.dist(S.C, S.D) * ft, 6); near(AA.dist(S.B, S.D) * ft, 20); near(AA.dist(S.D, S.E) * ft, 10); near(AA.dist(S.A, S.B) * ft, 18);
  // A, C and E lie on one ray of sunlight
  near((S.A[1] - S.E[1]) * (S.C[0] - S.E[0]) - (S.C[1] - S.E[1]) * (S.A[0] - S.E[0]), 0, 1e-9);
  assert.equal(AA.SHADE.be, 30); assert.equal(AA.SHADE.ab, 18);
  assert.deepEqual(AA.SHADE_OPTS, { t12: 12, t18: 18, t30: 30 });
});
