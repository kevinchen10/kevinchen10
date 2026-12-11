import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const FIG = createRequire(import.meta.url)('../src/figures.js');
const close = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test('prisms and pyramids with more sides close in on the cylinder and the cone (r = 2, h = 5)', () => {
  assert.deepEqual(FIG.SIDES.values, [4, 6, 8, 12, 24, 48]);
  const B = FIG.SIDES.values.map((n) => FIG.round(FIG.ngonArea(n, FIG.SIDES.r), 2));
  assert.deepEqual(B, [8, 10.39, 11.31, 12, 12.42, 12.53]);
  close(Math.PI * 4, 12.57);
  close(FIG.ngonArea(48, 2) * 5, 62.65);
  close(Math.PI * 4 * 5, 62.83);
  close(FIG.ngonArea(48, 2) * 5 / 3, 20.88);
  close(Math.PI * 4 * 5 / 3, 20.94);
  for (let i = 1; i < B.length; i++) assert.ok(B[i] > B[i - 1] && B[i] < Math.PI * 4);
});

test('the leaning cylinder: radius 3, altitude 7, V = 63π; the tempting cone answer 21π', () => {
  assert.equal(FIG.PAIR.r, 3);
  assert.equal(FIG.PAIR.h, 7);
  assert.equal(FIG.PAIR.V, 63);
  assert.equal(FIG.PAIR.wrongCone, 21);
});

test('doubling a cone: 2.25π at the start; the height ×2, the radius ×4, both ×8', () => {
  assert.equal(FIG.DBL.V0, 2.25);
  assert.equal(FIG.DBL.V(FIG.DBL.r0, FIG.DBL.h0), 2.25);
  assert.equal(FIG.DBL.V(2 * FIG.DBL.r0, FIG.DBL.h0) / FIG.DBL.V0, 4);
  assert.equal(FIG.DBL.V(FIG.DBL.r0, 2 * FIG.DBL.h0) / FIG.DBL.V0, 2);
  assert.equal(FIG.DBL.V(2 * FIG.DBL.r0, 2 * FIG.DBL.h0) / FIG.DBL.V0, 8);
});

test('the flattened cylinder (r = 1.5, h = 4): a rectangle 2πr long, the sheet unrolls flat', () => {
  close(FIG.UNR.width, 2 * Math.PI * 1.5);
  close(FIG.UNR.lateral, 2 * Math.PI * 1.5 * 4);
  close(FIG.UNR.total, 2 * Math.PI * 1.5 * 4 + 2 * Math.PI * 1.5 ** 2);
  const p = FIG.UNR.pt(2, 1, 1);
  close(p[0], 2, 1e-9); close(p[1], FIG.UNR.r, 1e-9); close(p[2], 1, 1e-9);
  // rolled up, every point of the sheet is on the cylinder
  for (const s of [-4, -1, 0, 2.5, 4.5]) { const q = FIG.UNR.pt(s, 0, 0); close(Math.hypot(q[0], q[1]), FIG.UNR.r, 1e-9); }
});

test('your turn: the hourglass holds 24π, each cone 4π, the space between 16π; the tempting 8π uses the full height', () => {
  assert.equal(FIG.YT.cyl, 24);
  assert.equal(FIG.YT.coneH, 3);
  assert.equal(FIG.YT.cone, 4);
  assert.equal(FIG.YT.space, 16);
  assert.equal(FIG.YT.wrongCone, 8);
  assert.equal(FIG.YT.wrong, 8);
  assert.equal(FIG.YT.oneCone, 20);
});

test('the stand-in: the street\'s triangle has the roof\'s shape, about twice the size', () => {
  assert.equal(FIG.PAINT.sameShape, true);
  close(FIG.PAINT.scale, 2, 0.05);
});
