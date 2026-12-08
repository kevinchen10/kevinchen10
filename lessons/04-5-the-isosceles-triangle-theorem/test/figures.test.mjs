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

test('△GHI is equilateral and equiangular', () => {
  const { G, H, I } = F.GHI;
  near(F.dist(G, H), 4); near(F.dist(H, I), 4); near(F.dist(I, G), 4);
  for (const [v, p, q] of [[G, H, I], [H, I, G], [I, G, H]]) near(F.angleAt(v, p, q), 60);
});

test('every isosceles △DEF: wherever E is, ED = EF and ∡D = ∡F (4.5 and 63° at the start, 2.8 and 45° with E at 0.5)', () => {
  const [lo, hi] = F.E_RANGE;
  for (const ey of [lo, 0.5, 1.3, F.PROOF.E[1], 3.6, hi]) {
    const m = F.isoMeasures(ey);
    near(m.ED, m.EF); near(m.D, m.F);
  }
  const a = F.isoMeasures(F.PROOF.E[1]);
  assert.equal(a.ED.toFixed(1), '4.5'); assert.equal(Math.round(a.D), 63);
  const b = F.isoMeasures(0.5);
  assert.equal(b.ED.toFixed(1), '2.8'); assert.equal(Math.round(b.D), 45);
  // the drag keeps the triangle a real one, from about 41° to about 71° at the base
  assert.ok(F.isoMeasures(lo).D > 40 && F.isoMeasures(hi).D < 72);
});

test('the converse: base angles turned together to any size meet at a point E with ED = EF', () => {
  for (const deg of [F.CONV_SWEEP[0], 50, 63, F.CONV_SWEEP[1]]) {
    const E = F.convE(deg), { D, F: Fv } = F.PROOF;
    near(F.angleAt(D, E, Fv), deg); near(F.angleAt(Fv, D, E), deg);
    near(F.dist(E, D), F.dist(E, Fv));
  }
  // turned back to where they started, E is back on the proof figure's corner
  const E0 = F.convE(F.angleAt(F.PROOF.D, F.PROOF.E, F.PROOF.F));
  near(E0[0], F.PROOF.E[0]); near(E0[1], F.PROOF.E[1]);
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
