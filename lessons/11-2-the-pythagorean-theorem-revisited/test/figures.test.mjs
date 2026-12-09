import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');

const r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const rightAt = (V, P, Q) => Math.abs((P[0] - V[0]) * (Q[0] - V[0]) + (P[1] - V[1]) * (Q[1] - V[1])) < 1e-9;

test('the 3-4-5 triangle: legs 3 and 4, hypotenuse 5, projections 1.8 and 3.2, squares 9, 16 and 25', () => {
  const T = F.T345;
  assert.deepEqual([r(len(T.B, T.C)), r(len(T.A, T.C)), r(len(T.A, T.B))], [3, 4, 5]);
  assert.ok(rightAt(T.C, T.A, T.B), 'right angle at C');
  const c = F.cut(T.A, T.B, T.C);
  assert.deepEqual([r(c.x), r(c.y), r(c.h)], [1.8, 3.2, 2.4]);
  assert.deepEqual(c.D.map((v) => r(v)), T.D);
  // the numbers of the proof: 3² = 5 · 1.8, 4² = 5 · 3.2, and the pieces fill the hypotenuse
  assert.equal(r(5 * 1.8), 9); assert.equal(r(5 * 3.2), 16); assert.equal(r(1.8 + 3.2), 5); assert.equal(9 + 16, 25);
  assert.deepEqual(['a', 'b', 'c'].map((k) => r(F.area(T.sq[k]))), [9, 16, 25]);
  // each square stands outward, away from the triangle
  const G = F.center([T.A, T.B, T.C]);
  for (const k of ['a', 'b', 'c']) assert.ok(len(F.center(T.sq[k]), G) > 1.5, `square ${k} faces out`);
});

test('the page: the small copy is the same triangle at 0.4 scale, inside the page; the triangle grows to full size', () => {
  const T = F.T345, P = F.PAGE;
  assert.equal(r(len(F.pageMap(T.A), F.pageMap(T.B))), 2);
  for (const k of ['a', 'b', 'c']) for (const p of T.sq[k].map(F.pageMap)) assert.ok(Math.abs(p[0]) < 6 && Math.abs(p[1]) < 4, `${k} square on the page`);
  for (const c of P.cols) assert.ok(c[0][0] > 1.9 && c[0][0] < 5.5, 'columns down the right third');
  assert.deepEqual(F.grow(1), { A: T.A, B: T.B, C: T.C });
  for (const g of [0, 0.3, 0.7]) { const q = F.grow(g); assert.ok(rightAt(q.C, q.A, q.B), `right angle while growing ${g}`); }
});

test('the area proof ghost: four copies around a hole c², then slid into two rectangles leaving a² and b²', () => {
  const G = F.GHOST;
  const tri = (k, t) => F.ghostTri(k, t);
  for (let k = 0; k < 4; k++) assert.equal(r(F.area(tri(k, 0))), 6);
  assert.equal(r(F.area(G.hole)), 25);
  assert.equal(r(F.area(G.gapA)), 9); assert.equal(r(F.area(G.gapB)), 16);
  // 4T + c² = 4T + a² + b² = (a + b)²
  assert.equal(4 * 6 + 25, 49); assert.equal(4 * 6 + 9 + 16, 49);
  // each copy only slides: its sides keep their lengths (3, 4, 5)
  for (let k = 0; k < 4; k++) {
    const a = tri(k, 0), b = tri(k, 1);
    for (let i = 0; i < 3; i++) assert.equal(r(len(a[i], a[(i + 1) % 3])), r(len(b[i], b[(i + 1) % 3])));
  }
});

test('the general triangle: C on the half circle over AB, so every shape has its right angle at C; a² = cx, b² = cy', () => {
  const g = F.gen();
  assert.deepEqual(g.A, [-4, -1.5]); assert.deepEqual(g.B, [4, -1.5]);
  assert.equal(r(F.angle(g.A, g.B, g.C), 6), 35);
  for (const th of [30, 50, 70, 90, 110, 150]) {
    const p = F.gen(th), c = F.cut(p.A, p.B, p.C);
    assert.ok(rightAt(p.C, p.A, p.B), `theta ${th}`);
    assert.equal(r(c.a ** 2, 9), r(c.c * c.x, 9)); assert.equal(r(c.b ** 2, 9), r(c.c * c.y, 9));
    assert.equal(r(c.x + c.y, 9), r(c.c, 9)); assert.equal(r(c.a ** 2 + c.b ** 2, 9), r(c.c ** 2, 9));
  }
  // the 3-4-5 triangle reshapes into it, right-angled all the way
  for (const s of [0, 0.25, 0.5, 0.75, 1]) { const q = F.morph(s); assert.ok(rightAt(q.C, q.A, q.B), `morph ${s}`); }
  const m0 = F.morph(0); assert.deepEqual([m0.A, m0.B].map((p) => p.map((v) => r(v))), [F.T345.A, F.T345.B]);
  assert.deepEqual(m0.C.map((v) => r(v)), F.T345.C);
});

test('your turn and the multiples: the rectangle 8 by 6 has diagonal 10 (not 14); the small triangle is the big one halved', () => {
  const Y = F.YT, u = Y.unit;
  assert.deepEqual([r(len(Y.B, Y.C) * u), r(len(Y.A, Y.C) * u), r(len(Y.A, Y.B) * u)], [6, 8, 10]);
  // A, C, B, R is a rectangle: opposite sides equal, a right angle at every corner, AB its diagonal
  assert.equal(r(len(Y.A, Y.R)), r(len(Y.C, Y.B))); assert.equal(r(len(Y.B, Y.R)), r(len(Y.C, Y.A)));
  for (const [v, p, q] of [[Y.C, Y.A, Y.B], [Y.R, Y.A, Y.B], [Y.A, Y.C, Y.R], [Y.B, Y.C, Y.R]]) assert.ok(rightAt(v, p, q));
  for (const p of [Y.R, Y.C]) assert.ok(p[0] >= Y.rectBox[0] && p[0] <= Y.rectBox[2] && p[1] >= Y.rectBox[1] && p[1] <= Y.rectBox[3]);
  assert.equal(6 ** 2 + 8 ** 2, 100); assert.equal(Math.sqrt(100), 10);
  // the legs laid end to end are 14, longer than the hypotenuse
  assert.equal(r((len(...Y.legs.a) + len(...Y.legs.b)) * u), 14);
  assert.ok(14 > 10);
  for (const P of [F.SMALL.wide, F.SMALL.narrow]) {
    assert.deepEqual([r(len(P.B, P.C) * u), r(len(P.A, P.C) * u), r(len(P.A, P.B) * u)], [3, 4, 5]);
    assert.ok(rightAt(P.C, P.A, P.B));
  }
  // (ka)² + (kb)² = (kc)² for whole k
  for (const k of [2, 3, 10]) assert.equal((3 * k) ** 2 + (4 * k) ** 2, (5 * k) ** 2);
});
