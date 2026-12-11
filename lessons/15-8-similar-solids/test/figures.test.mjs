import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const FIG = createRequire(import.meta.url)('../src/figures.js');
const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test('Gulliver is 12 times as tall: food 12³ = 1,728, cloth 12² = 144; the Lilliputian is his figure shrunk 12 times', () => {
  assert.equal(FIG.GUL.k, 12);
  assert.equal(FIG.GUL.food, 1728);
  assert.equal(FIG.GUL.cloth, 144);
  assert.deepEqual(Object.values(FIG.GUL.choices), [12, 144, 1728]);
  const big = FIG.GUL.blocks(0, 6), small = FIG.GUL.blocks(0, 0.5);
  big.forEach(([c, d], i) => { d.forEach((x, j) => close(x / small[i][1][j], 12)); });
  // the figure is 6 tall: the head's top
  const head = big[5];
  close(head[0][2] + head[1][2], 6);
});

test('boxes A (2, 1, 1.5) and B (4, 2, 3): k = 2, volumes 3 and 24 (8 times), surface areas 13 and 52 (4 times)', () => {
  assert.deepEqual(FIG.BOX.B, [4, 2, 3]);
  assert.deepEqual(FIG.BOX.ratios, [2, 2, 2]);
  assert.equal(FIG.BOX.volA, 3); assert.equal(FIG.BOX.volB, 24); assert.equal(FIG.BOX.volB / FIG.BOX.volA, 8);
  assert.equal(FIG.BOX.areaA, 13); assert.equal(FIG.BOX.areaB, 52); assert.equal(FIG.BOX.areaB / FIG.BOX.areaA, 4);
  assert.equal(FIG.BOX.copies, 8);
  // B grown k times holds k³ copies and k² of A's faces on each face; its volume and area agree
  for (const k of FIG.GROW.values) {
    close(FIG.boxVol(FIG.GROW.dims(k)) / FIG.BOX.volA, FIG.GROW.copies(k));
    close(FIG.boxArea(FIG.GROW.dims(k)) / FIG.BOX.areaA, FIG.GROW.faces(k));
  }
  assert.deepEqual(FIG.GROW.values.map(FIG.GROW.copies), [1, 8, 27, 64]);
});

test('spheres, cylinders and cones: the wide cylinder shrunk to radius 0.8 is 0.6 tall; cones (1, 2) and (1.5, 3) are similar, (1.5, 2) is not', () => {
  close(FIG.CYL.shrunkH, 0.6);
  assert.ok(FIG.CYL.shrunkH < FIG.CYL.thin.h);
  assert.ok(FIG.CONE.similar(0, 1));
  assert.ok(!FIG.CONE.similar(0, 2));
  assert.ok(!FIG.CONE.similar(1, 2));
  close(FIG.CONE.ratio(0, 1).r, 1.5);
});

test('the bones: 3 times as long, 9 times as strong, 27 times as heavy; a third as much strength per pound; the outline closes', () => {
  assert.equal(FIG.BONE.strength, 9);
  assert.equal(FIG.BONE.weight, 27);
  close(FIG.BONE.perPound, 1 / 3);
  const P = FIG.BONE.outline([0, 0], 1);
  let A = 0;
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }
  assert.ok(A > 0, 'counterclockwise');
  const P3 = FIG.BONE.outline([0, 0], 3);
  let A3 = 0;
  for (let i = 0; i < P3.length; i++) { const p = P3[i], q = P3[(i + 1) % P3.length]; A3 += p[0] * q[1] - q[0] * p[1]; }
  close(A3 / A, 9, 1e-6);
  // all four knobs bulge outward: the outline is symmetric about both axes and fills the box BONE.size gives
  const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), sz = FIG.BONE.size(1);
  close(Math.max(...xs), -Math.min(...xs), 1e-6);
  close(Math.max(...ys), -Math.min(...ys), 1e-6);
  close(Math.max(...xs) - Math.min(...xs), sz.w, 0.01);
  close(Math.max(...ys) - Math.min(...ys), sz.h, 0.01);
});

test('the cans: k = 1.5, 3.375 times the food for 3 times the price, so the colossal can is the better buy', () => {
  close(FIG.CAN.k, 1.5);
  close(FIG.CAN.food, 3.375);
  assert.equal(FIG.CAN.priceRatio, 3);
  assert.equal(FIG.CAN.better, 'colossal');
  close(FIG.CAN.colossal.r / FIG.CAN.large.r, FIG.CAN.k);
  assert.ok(FIG.CAN.centsPerLargeCan < FIG.CAN.large.price);
});
