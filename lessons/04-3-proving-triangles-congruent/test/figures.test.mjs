import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the names: four languages, side-angle-side each; French C.A.C. and A.C.A.', () => {
  assert.deepEqual(F.NAMES.map((n) => F.abbr(n.letters)), ['S.W.S.', 'L.A.L.', 'K.A.K.', 'Π.Γ.Π.']);
  for (const n of F.NAMES) {
    assert.equal(n.words[0], n.words[2]);
    assert.equal(n.letters[0], n.letters[2]);
  }
  assert.equal(F.abbr(F.FRENCH.right), 'C.A.C.');
  assert.equal(F.abbr(F.FRENCH.other), 'A.C.A.');
});

test('the first figure: AB bisects ∠CAD and AC = AD', () => {
  const { A, B, C, D } = F.EX1;
  near(F.angleAt(A, C, B), F.angleAt(A, D, B));
  near(F.dist(A, C), F.dist(A, D));
});

test('the second figure: G is the midpoint of HF, on IE; the triangles are congruent', () => {
  const { G, H, F: Fp, I, E } = F.EX2;
  near(F.dist(G, H), F.dist(G, Fp));
  near((H[0] + Fp[0]) / 2, G[0]); near((H[1] + Fp[1]) / 2, G[1]);
  near((I[0] + E[0]) / 2, G[0]); near((I[1] + E[1]) / 2, G[1]);
  near(F.angleAt(H, G, I), F.angleAt(Fp, G, E));
  near(F.angleAt(G, H, I), F.angleAt(G, Fp, E));
});

test('△HON and △RNO: right angles at N and O, HN = OR', () => {
  const { H, O, N, R } = F.HON;
  near(F.angleAt(N, H, O), 90); near(F.angleAt(O, N, R), 90);
  near(F.dist(H, N), F.dist(O, R));
});

test('your turn: x = 9, CI = MS = 21; y = -14, both angles 106°', () => {
  const x = F.solve(F.CI, F.MS);
  assert.equal(x, 9);
  assert.equal(F.at(F.CI, x), 21);
  assert.equal(F.at(F.MS, x), 21);
  const y = F.solve(F.ANG_H, F.ANG_E);
  assert.equal(y, -14);
  assert.equal(F.at(F.ANG_H, y), 106);
  assert.equal(F.at(F.ANG_E, y), 106);
});

test('your turn figure: CI : CH = 21 : 11, ∡H ≈ 106°, and MES is CHI turned half a turn', () => {
  for (const narrow of [false, true]) {
    const { chi, mes } = F.YT(narrow);
    near(F.dist(chi.C, chi.I) / F.dist(chi.C, chi.H), 21 / 11, 0.01);
    near(F.angleAt(chi.H, chi.C, chi.I), 106, 0.3);
    near(F.dist(chi.C, chi.I), F.dist(mes.M, mes.S));
    near(F.dist(chi.C, chi.H), F.dist(mes.M, mes.E));
    near(F.dist(chi.H, chi.I), F.dist(mes.E, mes.S));
  }
});
