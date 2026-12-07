import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the looking glass: the isosceles triangle\'s image reads F, E, D from left to right and fits a copy slid across', () => {
  const img = F.mirrorAll(F.ISO);
  assert.equal(F.leftToRight(F.ISO), 'DEF');
  assert.equal(F.leftToRight(img), 'FED');
  near(F.dist(F.ISO.D, F.ISO.E), F.dist(F.ISO.E, F.ISO.F));
  // the slid copy lands on the image corner for corner (D on the image's F, F on the image's D)
  const slid = F.shift(F.ISO, [F.ISO_SLIDE, 0]);
  near(slid.D[0], img.F[0]); near(slid.F[0], img.D[0]); near(slid.E[0], img.E[0]);
  // a scalene triangle's slid copy does not land on its image
  const s = F.SCALENE, si = F.mirrorAll(s), ss = F.shift(s, [8.5, 0]);
  const pts = (o) => Object.values(o).map((p) => p.join(',')).sort();
  assert.notDeepEqual(pts(ss), pts(si));
});

test('the proof figure: ED = EF, and △FED is △DEF\'s mirror image seven units to the right (its letters kept apart from △DEF\'s)', () => {
  const { D, E, F: Fv } = F.PROOF;
  near(F.dist(E, D), F.dist(E, Fv));
  assert.deepEqual(Object.keys(F.FED), ['F', 'E', 'D']);
  assert.deepEqual(F.FED.F, [5, -1.5]); assert.deepEqual(F.FED.E, [7, 2.5]); assert.deepEqual(F.FED.D, [9, -1.5]);
  // corresponding parts match: ED ↔ EF, ∠E ↔ ∠E, EF ↔ ED, ∠D ↔ ∠F
  near(F.dist(E, D), F.dist(F.FED.E, F.FED.F));
  near(F.angleAt(D, E, Fv), F.angleAt(F.FED.F, F.FED.E, F.FED.D));
  near(F.angleAt(D, E, Fv), F.angleAt(Fv, E, D));
});

test('△GHI is equilateral and equiangular; △LAH has ∡A = ∡H and LH = LA', () => {
  const { G, H, I } = F.GHI;
  near(F.dist(G, H), 4); near(F.dist(H, I), 4); near(F.dist(I, G), 4);
  for (const [v, p, q] of [[G, H, I], [H, I, G], [I, G, H]]) near(F.angleAt(v, p, q), 60);
  const { L, A, H: Hh } = F.LAH;
  near(F.angleAt(A, L, Hh), F.angleAt(Hh, L, A));
  near(F.dist(L, Hh), F.dist(L, A));
});

test('the scalene triangle: sides 3.5, 4.2 and 3.2; angles 79°, 47° and 54°', () => {
  const { A, B, C } = F.SCAL2;
  assert.deepEqual([F.dist(A, B), F.dist(B, C), F.dist(C, A)].map((v) => v.toFixed(1)), ['3.5', '4.2', '3.2']);
  assert.deepEqual([F.angleAt(A, B, C), F.angleAt(B, A, C), F.angleAt(C, A, B)].map((v) => Math.round(v)), [79, 47, 54]);
});

test('△PLM: the facts about the triangle hold wherever U is; the facts about U only at the middle', () => {
  for (const ux of [F.U_RANGE[0], -0.5, 0, 0.7, F.U_RANGE[1]]) {
    const f = F.plmFacts(ux);
    near(f.LM, f.PM, 1e-6); near(f.PL, f.LM, 1e-6); near(f.LPM, f.M, 1e-6);
    near(f.LU + f.UM, 3);
    if (ux === 0) { near(f.LU, f.UM); near(f.PUL, f.PUM); } else { assert.ok(Math.abs(f.LU - f.UM) > 0.5); assert.ok(Math.abs(f.PUL - f.PUM) > 10); }
  }
});

test('△PEA: PE = EA, ∡P = ∡A, ∡1 ≈ 96.5° and ∡2 ≈ 83.5°; equal only when R is at the middle', () => {
  const { P, E, A, R } = F.PEA;
  near(F.dist(P, E), F.dist(E, A));
  near(F.angleAt(P, E, A), F.angleAt(A, E, P));
  const a = F.angles12(R[0]);
  assert.equal(a.one.toFixed(1), '96.5'); assert.equal(a.two.toFixed(1), '83.5');
  near(a.one + a.two, 180);
  const fix = F.angles12(F.R_FIX[0]);
  near(fix.one, fix.two);
  near(F.angleAt(E, P, F.R_FIX), F.angleAt(E, A, F.R_FIX)); // ∡PER = ∡AER at the fixed R
  for (const x of [F.R_RANGE[0], 1, F.R_RANGE[1]]) { const b = F.angles12(x); assert.ok(Math.abs(b.one - b.two) > 5); }
});

test('the teaser kite: ten upright cells in four rows', () => {
  const k = F.kite();
  assert.equal(k.cells.length, 10);
  assert.equal(new Set(k.cells.map((c) => c.row)).size, 4);
});
