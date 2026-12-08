// The lesson's own numbers: the dam, the general triangle of the proof, the two triangles of the area idea and △WNE.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const SP = createRequire(import.meta.url)('../src/split.js');
const near = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const nearP = (p, q, eps = 1e-3) => { near(p[0], q[0], eps); near(p[1], q[1], eps); };

test('the dam: DA 240 m and DM 300 m; X and Y a third of the way down; YM = 200 m; the wrong guesses 128 and 180', () => {
  const d = SP.DAM;
  near(SP.dist(d.D, d.A) * d.unit, 240, 0.01); near(SP.dist(d.D, d.M) * d.unit, 300, 0.01);
  nearP(d.X, [1.936, 7]); nearP(d.Y, [-3.571, 7]);
  near(SP.dist(d.D, d.X) * d.unit, 80, 0.01); near(SP.dist(d.X, d.A) * d.unit, 160, 0.01);
  near(SP.dist(d.D, d.Y) * d.unit, 100, 0.01); near(SP.dist(d.Y, d.M) * d.unit, 200, 0.01);
  assert.equal(d.X[1], d.water); assert.equal(d.Y[1], d.water);
  assert.equal(SP.YM, 200);
  assert.deepEqual(SP.WRONG_YM, { flip: 128, diff: 180 });
});

test('the midsegment triangle: T and I are the midpoints, so both ratios are 1 and TI is parallel to SW', () => {
  const s = SP.SWF;
  nearP(s.T, [-1.8, 2.2]); nearP(s.I, [1.2, 2.2]);
  near(SP.dist(s.F, s.T) / SP.dist(s.T, s.S), 1); near(SP.dist(s.F, s.I) / SP.dist(s.I, s.W), 1);
  near(s.T[1], s.I[1]);
});

test('the general triangle: D and E at t = 0.4, the altitudes, BH = CI = 3.6, equal areas and equal ratios', () => {
  const a = SP.ABC;
  nearP(a.D, [-2.08, 2]); nearP(a.E, [1.2, 2]);
  nearP(a.F, [-1.354, 3.362]); nearP(a.G, [-0.144, 3.613]); nearP(a.H, [-4, 2]); nearP(a.I, [4.2, 2]);
  near(a.EF, 2.894); near(a.DG, 2.52); near(a.BH, 3.6); near(a.CI, 3.6);
  near(a.ADE, 3.936); near(a.DEB, 5.904); near(a.DEC, 5.904);
  near(a.ADE / a.DEB, a.AD / a.DB); near(a.ADE / a.DEC, a.AE / a.EC);
  near(a.AD / a.DB, a.AE / a.EC); near(a.AD / a.AB, 0.4); near(a.AE / a.AC, 0.4);
  // any other top corner and any cut fraction keep the ratios equal
  for (const [A, t] of [[[1.6, 4.4], 0.2], [[-3, 3], 0.8], [[2.5, 5], 0.55]]) {
    const p = SP.parts(A, t);
    near(p.AD / p.DB, p.AE / p.EC, 1e-9); near(p.AD / p.AB, p.AE / p.AC, 1e-9); near(p.DEB, p.DEC, 1e-9);
  }
});

test('the area idea: bases 2 and 3 under one apex give areas in the ratio 2/3', () => {
  const I = SP.IDEA;
  near(SP.area(I.b0, I.b1, I.apex) / SP.area(I.b1, I.b2, I.apex), 2 / 3, 1e-9);
});

test('△WNE: WN 28, WE 42, WI 12, IN 16, WD 18, DE 24; IN = 16, and the wrong answers 9 and 18', () => {
  const w = SP.WNE, L = (p, q) => SP.dist(p, q) * w.unit;
  near(L(w.W, w.N), 28, 0.01); near(L(w.W, w.E), 42, 0.01); near(L(w.N, w.E), 21, 0.01);
  near(L(w.W, w.I), 12, 0.01); near(L(w.I, w.N), 16, 0.01); near(L(w.W, w.D), 18, 0.01); near(L(w.D, w.E), 24, 0.01);
  near(w.I[1], w.D[1]);
  assert.equal(w.IN, 16);
  assert.deepEqual(w.WRONG, { flip: 9, diff: 18 });
});
