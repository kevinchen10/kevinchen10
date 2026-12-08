import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('the hook triangle: legs 3 and 4, hypotenuse 5, squares 9 + 16 = 25; its mirror image makes the 5, 5, 6 triangle', () => {
  const { A, B, C } = F.hookPts();
  assert.equal(F.hyp(C, B), 3); assert.equal(F.hyp(C, A), 4); assert.equal(F.hyp(A, B), 5);
  const sq = F.hookSquares(3, 4);
  assert.ok(near(F.area(sq.a), 9) && near(F.area(sq.b), 16) && near(F.area(sq.c), 25));
  // the squares stand outward: the square on a lies below the triangle, the square on b to its left
  assert.ok(sq.a.every((p) => p[1] <= C[1]) && sq.b.every((p) => p[0] <= C[0]));
  assert.deepEqual(sq.c[2], [5.5, 2]); assert.deepEqual(sq.c[3], [2.5, 6]);
  const M = F.HOOK.mirrorB;
  assert.equal(F.hyp(M, A), 5); assert.equal(F.hyp(M, B), 6);
  // the whole figure fits its box, and the drag's largest figure fits the drag box
  const inBox = (pts, b) => pts.every((p) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3]);
  assert.ok(inBox([...sq.a, ...sq.b, ...sq.c], F.HOOK.box));
  for (const [a, b] of [[4, 4], [2, 4], [4, 2], [2, 2]]) { const s = F.hookSquares(a, b); assert.ok(inBox([...s.a, ...s.b, ...s.c], F.HOOK.dragBox), `${a}, ${b}`); }
});

test('every dragged shape keeps a² + b² = c² exactly (half-unit legs from 2 to 4)', () => {
  for (let a = 2; a <= 4; a += 0.5) for (let b = 2; b <= 4; b += 0.5) {
    const { A, B } = F.hookPts(a, b);
    assert.ok(near(F.hyp(A, B) ** 2, a * a + b * b, 1e-9));
  }
});

test('the proof: both squares have side a + b = 5.5; the first holds 4T + c², the second 4T + a² + b²', () => {
  const { a, b, s, T } = F.PR;
  assert.equal(s, 5.5); assert.equal(T, 3.5);
  for (const narrow of [false, true]) {
    const at = F.proofAt(narrow);
    const one = F.pinwheel().map((t) => F.shift(t, at.o1)), two = F.rects().map((t) => F.shift(t, at.o2));
    for (const t of [...one, ...two]) {
      assert.ok(near(F.hyp(t[0], t[1]), a) && near(F.hyp(t[0], t[2]), b), 'legs a and b');
      assert.ok(near(F.area(t), T));
    }
    // each copy only slides from square 1 to square 2 (no turn): the three corners move by the same vector
    for (let k = 0; k < 4; k++) {
      const d = F.sub(two[k][0], one[k][0]);
      for (let i = 1; i < 3; i++) assert.ok(near(two[k][i][0] - one[k][i][0], d[0]) && near(two[k][i][1] - one[k][i][1], d[1]));
    }
    const hole = F.hole();
    for (let k = 0; k < 4; k++) {
      assert.ok(near(F.hyp(hole[k], hole[(k + 1) % 4]), F.PR.c), 'every side of the hole is c');
      assert.ok(near(F.angleAt(hole[k], hole[(k + 1) % 4], hole[(k + 3) % 4]), 90), 'every angle of the hole is right');
    }
    assert.ok(near(4 * T + F.area(hole), s * s));
    const left = F.leftovers();
    assert.ok(near(F.area(left.a), a * a) && near(F.area(left.b), b * b));
    assert.ok(near(4 * T + a * a + b * b, s * s));
    assert.ok(near(F.area(hole), a * a + b * b));
  }
});

test('the hinge: sides 3 and 4, opening at 120°; c² is 25 only at 90°, more when wider, less when narrower', () => {
  assert.ok(near(F.angC2(90), 25));
  for (let d = F.ANG.min; d <= F.ANG.max; d++) {
    if (d < 90) assert.ok(F.angC2(d) < 25 - 0.4, `${d}°`);
    if (d > 90) assert.ok(F.angC2(d) > 25 + 0.4, `${d}°`);
  }
  assert.equal(F.ANG.start, 120);
  assert.ok(near(F.angC2(120), 37, 1e-9) && near(F.angC2(60), 13, 1e-9));
  assert.ok(near(F.hyp(F.ANG.C, F.ANG.B), 3) && near(F.hyp(F.ANG.C, F.angA(120)), 4));
  assert.ok(near(F.angA(120)[0], -3.5) && Math.abs(F.angA(120)[1] - 1.964) < 0.001, 'the checker starts at (-3.5, 1.964)');
  assert.ok(near(F.angA(60)[0], 0.5) && Math.abs(F.angA(60)[1] - 1.964) < 0.001, 'and drags to (0.5, 1.964)');
  assert.ok(near(F.angA(90)[0], -1.5) && near(F.angA(90)[1], 2.5), 'then to (-1.5, 2.5)');
  const inBox = (p, b) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];
  for (let d = F.ANG.min; d <= F.ANG.max; d++) assert.ok(inBox(F.angA(d), F.ANG.box), `${d}°`);
});

test('the converse: the given and built triangles have the same three sides', () => {
  for (const narrow of [false, true]) {
    const v = F.cvPts(narrow);
    for (const k of ['given', 'built']) {
      const t = v[k];
      assert.ok(near(F.hyp(t.G, t.P), 3) && near(F.hyp(t.G, t.Q), 4) && near(F.hyp(t.P, t.Q), 5));
      const b = F.cvBox(narrow);
      assert.ok([t.G, t.P, t.Q].every((p) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3]), `${k} fits its box`);
    }
  }
});

test('your turn: one leg three times the other, hypotenuse 10: a² = 10, area 15; inside its box', () => {
  const Y = F.Y3;
  assert.ok(near(F.angleAt(Y.C, Y.A, Y.B), 90));
  assert.ok(near(F.hyp(Y.C, Y.A), 3 * F.hyp(Y.C, Y.B)));
  assert.ok(near(F.hyp(Y.A, Y.B) / Y.k, 10));
  assert.ok(near((F.hyp(Y.C, Y.B) / Y.k) ** 2, 10));
  assert.ok(near(F.area([Y.C, Y.A, Y.B]) / Y.k ** 2, 15));
  assert.ok([Y.C, Y.A, Y.B].every((p) => p[0] > Y.box[0] + 0.5 && p[0] < Y.box[2] - 0.5 && p[1] > Y.box[1] + 0.5 && p[1] < Y.box[3] - 0.5));
});

test('the worked example: squares 225 and 289 (on the hypotenuse) give x = 8; adding them gives about 22.7', () => {
  assert.ok(near(F.YT.x, 8) && near(F.YT.side15, 15) && near(F.YT.side17, 17));
  assert.ok(near(F.area(F.YT.sq.b) / F.YT.k ** 2, 225) && near(F.area(F.YT.sq.c) / F.YT.k ** 2, 289) && near(F.area(F.YT.sq.x) / F.YT.k ** 2, 64));
  assert.equal(Math.round(F.YT.wrong * 10) / 10, 22.7);
  assert.deepEqual(F.YT.sq.c[2].map((v) => Math.round(v * 100) / 100), [4.75, 1]);
  assert.deepEqual(F.YT.sq.c[3].map((v) => Math.round(v * 100) / 100), [2.75, 4.75]);
});

test('the teaser triangle (Florida, Bermuda, Puerto Rico) has no right angle', () => {
  const { miami, bermuda, sanJuan } = F.TEASE;
  for (const [v, p, q] of [[miami, bermuda, sanJuan], [bermuda, sanJuan, miami], [sanJuan, miami, bermuda]]) assert.ok(Math.abs(F.angleAt(v, p, q) - 90) > 10);
});
