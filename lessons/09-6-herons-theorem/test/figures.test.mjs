import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('the Bermuda map: sides 1,000, 1,000 and 1,100 miles (to within a mile); s = 1,550 and about 460,000 square miles', () => {
  const s = F.MAP.sides;
  assert.ok(Math.abs(s.a - 10) < 0.01 && Math.abs(s.b - 10) < 0.01 && Math.abs(s.c - 11) < 0.01, JSON.stringify(s));
  const h = F.BERMUDA.h;
  assert.equal(h.s, 1550);
  assert.deepEqual(h.gaps, [550, 550, 450]);
  assert.equal(Math.round(h.area), 459341);
  assert.equal(Math.round(h.area / 10000) * 10000, 460000);
  // the coast is carried exactly onto the three corners
  assert.deepEqual(F.ll(-80.2, 25.8), F.MAP.F);
  assert.deepEqual(F.ll(-64.8, 32.3), F.MAP.B);
  assert.deepEqual(F.ll(-66.1, 18.47), F.MAP.P);
});

test('the example triangle: sides 17, 10, 9 at 0.4 a unit; s = 18, gaps 1, 8, 9, area 36 = ½ · 17 · its altitude', () => {
  const { L, R, T, k } = F.EX;
  assert.ok(near(F.hyp(L, R), 17 * k) && near(F.hyp(R, T), 10 * k) && near(F.hyp(T, L), 9 * k));
  assert.equal(F.EX.h.s, 18);
  assert.deepEqual(F.EX.h.gaps, [1, 8, 9]);
  assert.equal(F.EX.h.prod, 1296);
  assert.equal(F.EX.h.area, 36);
  assert.ok(near(F.area([L, R, T]) / (k * k), 36, 1e-9));
  // the bars: 36 in all, s is half of it
  const e = F.BAR.ends;
  assert.ok(near(e.c[1] - e.a[0], 36 * k) && near(e.s[1] - e.s[0], 18 * k));
});

test('the right triangle 9, 12, 15: Heron gives 54, and so do its legs', () => {
  const { A, B, C, k } = F.RT;
  assert.ok(near(F.hyp(C, B), 9 * k) && near(F.hyp(C, A), 12 * k) && near(F.hyp(A, B), 15 * k));
  assert.deepEqual(F.RT.h.gaps, [9, 6, 3]);
  assert.equal(F.RT.h.prod, 2916);
  assert.equal(F.RT.h.area, 54);
  assert.equal(0.5 * 9 * 12, 54);
});

test('the live triangle: Heron\'s value equals ½ · c · h wherever C goes in its box; the proof has x = 2.2, h = 4.2', () => {
  const [x0, y0, x1, y1] = F.LIVE.bounds;
  for (let x = x0; x <= x1; x += 0.5) for (let y = y0; y <= y1; y += 0.4) {
    const v = F.liveVals([x, y]);
    assert.ok(near(v.heron, v.half, 1e-6), `${x}, ${y}`);
    assert.ok(v.gaps.every((g) => g > 0), 'every gap of a real triangle is positive');
  }
  assert.ok(near(F.PROOF.x, 2.2) && near(F.PROOF.h, 4.2));
  // squashed onto the base: s − c = 0 and no area
  const flat = F.liveVals(F.PROOF.D);
  assert.ok(near(flat.gaps[2], 0, 1e-12) && near(flat.heron, 0, 1e-6));
});

test('the difference of squares: the L-shape and the rectangle have the same area, (a − x)(a + x)', () => {
  const o = [0, 0], P = F.diffPieces(o), { a, x } = F.DIFF;
  assert.ok(near(F.area(P.bottom) + F.area(P.top), a * a - x * x));
  const piv = F.diffPivot(o);
  const turned = P.top.map((p) => F.rot(p, piv, -90));
  turned.forEach((p, i) => assert.ok(near(p[0], P.moved[i][0]) && near(p[1], P.moved[i][1]), `corner ${i}`));
  assert.ok(near(F.area([[0, 0], [a + x, 0], [a + x, a - x], [0, a - x]]), (a - x) * (a + x)));
});

test('your turn and the equilateral triangle: 4, 4, 10 asks for √(−225); 4, 10, 10 is √384; perimeter 36 gives 36√3', () => {
  assert.equal(F.YT.fail.s, 9);
  assert.equal(F.YT.fail.prod, -225);
  assert.ok(Number.isNaN(F.YT.fail.area));
  assert.equal(F.YT.good.prod, 384);
  assert.equal(Math.round(F.YT.good.area * 10) / 10, 19.6);
  const e = F.heron(12, 12, 12);
  assert.ok(near(e.area, 36 * Math.sqrt(3), 1e-9) && near(F.EQ.area(12), e.area, 1e-9));
  assert.equal(Math.round(e.area * 10) / 10, 62.4);
  const [P, Q, R] = F.EQ.pts;
  assert.ok(near(F.hyp(P, Q), 12 * F.EQ.k) && near(F.hyp(Q, R), 12 * F.EQ.k) && near(F.hyp(R, P), 12 * F.EQ.k));
});

test('the hinged frame keeps its sides while its area falls from 24 to 12', () => {
  assert.ok(near(F.frameArea(90), 24) && near(F.frameArea(30), 12));
  for (const phi of [90, 60, 30]) { const p = F.framePts(phi); assert.ok(near(F.hyp(p.A, p.B), 4) && near(F.hyp(p.B, p.C), 6)); }
});
