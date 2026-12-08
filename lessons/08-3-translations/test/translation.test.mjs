// The lesson's own numbers, from figures.js and the chapter's pure helpers (no browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const CH8 = require('../../shared/src/ch8.js');

const r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const R = (line) => CH8.reflector(line);

test('barber shop: mirrors 4 apart; images 1 to 4 are x → 4 − x, x − 8, 12 − x, x − 16; even ones face right', () => {
  const S = FIG.SHOP, l1 = S.l1, l2 = S.l2;
  assert.equal(l1[0][0] - l2[0][0], 4);
  const chain = [R(l1), R(l2), R(l1), R(l2)];
  const want = [[-1, 4], [1, -8], [-1, 12], [1, -16]];
  for (let n = 1; n <= 4; n++) {
    assert.deepEqual(FIG.imageX(n), { a: want[n - 1][0], b: want[n - 1][1] });
    const T = CH8.then(...chain.slice(0, n));
    for (const p of [[0, 0], [1.25, -1.6], [-0.75, 1]]) assert.deepEqual(T(p).map((v) => r(v)), [r(want[n - 1][0] * p[0] + want[n - 1][1]), p[1]]);
    assert.equal(FIG.facing(n), n % 2 ? -1 : 1);
  }
  // image 2 is the man slid 8 left, image 4 slid 16: twice the gap per pair of reflections
  assert.equal(FIG.imageX(2).b, -2 * 4);
  // image 3 is one reflection, through x = 6
  for (const p of [[0, 0], [1.2, 1.5]]) assert.deepEqual(CH8.then(...chain.slice(0, 3))(p).map((v) => r(v)), CH8.reflect(p, [[6, 0], [6, 1]]).map((v) => r(v)));
});

test('triangles: D, E, F and G, H, I; AG = BH = CI = 12 = 2d; the pieces s = 4.5 and d − s = 1.5', () => {
  const T = FIG.triPts();
  assert.deepEqual(T, { A: [-4.5, 1.6], B: [-2.2, 0.4], C: [-3.8, -1.4] });
  const T1 = R(FIG.l1()), T2 = R(FIG.l2());
  assert.deepEqual(T1([T.A, T.B, T.C]), [[4.5, 1.6], [2.2, 0.4], [3.8, -1.4]]);
  const both = CH8.then(T1, T2);
  assert.deepEqual(both([T.A, T.B, T.C]).map((p) => p.map((v) => r(v))), [[7.5, 1.6], [9.8, 0.4], [8.2, -1.4]]);
  for (const k of ['A', 'B', 'C']) assert.equal(r(FIG.dist(T[k], both(T[k]))), 12);
  const P = FIG.pieces();
  assert.deepEqual(P, { D: [4.5, 1.6], G: [7.5, 1.6], s: 4.5, ds: 1.5, AG: 12, d: 6 });
  assert.equal(2 * P.s + 2 * (P.d - P.s), P.AG);
  assert.equal(CH8.dist(T.A, FIG.l1()), 4.5);
  assert.equal(CH8.side(T.A, FIG.l1()), 1);
});

test('the drag: AG is twice d wherever the triangle and ℓ₂ are, and everything stays in the drag box', () => {
  const b = FIG.TRI.dragBox;
  for (const ax of [-4.6, -4.5, -3]) for (const ay of [0.8, 2.2]) for (const x2 of [5, 6, 7]) {
    const T = FIG.triPts([ax, ay]);
    const both = CH8.then(R(FIG.l1()), R(FIG.l2(x2)));
    for (const k of ['A', 'B', 'C']) {
      const g = both(T[k]);
      assert.equal(r(g[0] - T[k][0]), r(2 * x2), `${k} slides 2d`);
      assert.equal(r(g[1]), r(T[k][1]));
      // D stays inside the strip, before ℓ₂, as in the count
      if (k === 'A') assert.ok(CH8.reflect(T[k], FIG.l1())[0] < x2);
      for (const p of [T[k], g, CH8.reflect(T[k], FIG.l1())]) assert.ok(p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3], `${p} in the drag box`);
    }
  }
});

test('your turn: ℓ₂ first, then ℓ₁, takes A to (16.5, 1.6) and then to (−16.5, 1.6): 2d to the left', () => {
  const A = FIG.TRI.A;
  const j = CH8.reflect(A, FIG.l2());
  assert.deepEqual(j, [16.5, 1.6]);
  const m = CH8.reflect(j, FIG.l1());
  assert.deepEqual(m, [-16.5, 1.6]);
  assert.equal(A[0] - m[0], 12);
  const o = FIG.TRI.orderBox;
  for (const p of [A, j, m]) assert.ok(p[0] > o[0] && p[0] < o[2]);
});

test('the dog: a slide of (5.2, −2.4); two mirrors across it, half its length apart, carry the dog onto its copy', () => {
  const D = FIG.DOG;
  assert.deepEqual(D.v, [5.2, -2.4]);
  assert.equal(r(D.len, 2), 5.73);
  assert.equal(r(D.gap, 2), 2.86);
  assert.equal(r(2 * D.gap, 6), r(D.len, 6));
  // each mirror is perpendicular to the slide
  for (const l of [D.l1, D.l2]) { const u = [l[1][0] - l[0][0], l[1][1] - l[0][1]]; assert.ok(Math.abs(u[0] * D.v[0] + u[1] * D.v[1]) < 1e-2); }
  const T = CH8.then(R(D.l1), R(D.l2));
  for (const p of FIG.dogSpec().paths.flatMap((pa) => pa.pts)) {
    const q = T(p), want = [p[0] + D.v[0], p[1] + D.v[1]];
    assert.ok(FIG.dist(q, want) < 0.02, `${p} lands on its copy`);
    assert.ok(q[0] > D.box[0] && q[0] < D.box[2] && q[1] > D.box[1] && q[1] < D.box[3]);
    const mid = CH8.reflect(p, D.l1);
    assert.ok(mid[0] > D.box[0] && mid[0] < D.box[2] && mid[1] > D.box[1] && mid[1] < D.box[3], 'the first image stays on the stage');
  }
});
