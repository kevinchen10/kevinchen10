import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');

const r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const rightAt = (V, P, Q) => Math.abs((P[0] - V[0]) * (Q[0] - V[0]) + (P[1] - V[1]) * (Q[1] - V[1])) < 1e-9;

test('the hook: an 8-ft post, the near mark 2 ft away, the far mark 32 ft away, a right angle at the square’s corner', () => {
  const H = F.HOOK;
  assert.equal(len(H.D, H.C), 8); assert.equal(len(H.D, H.B), 2); assert.equal(len(H.D, H.A), 32);
  assert.ok(rightAt(H.C, H.A, H.B), 'right angle at the corner');
  assert.ok(rightAt(H.D, H.C, H.B), 'the post stands straight up');
  assert.equal(8 * 8, 2 * 32);
  const c = F.cut(H.A, H.B, H.C);
  assert.deepEqual([r(c.h), r(c.x), r(c.y)], [8, 2, 32]);
  // the two arms: the short one points at the near mark, the long one at the far mark, the long one twice as long
  assert.equal(H.long, 2 * H.short);
  assert.ok(Math.abs(r(H.turn, 2) + 75.96) < 0.01, `turn ${H.turn}`);
});

test('the general triangle: C on the half circle over AB, so every shape has its right angle at C', () => {
  const g = F.gen();
  assert.deepEqual(g.A, [-4, -1.5]); assert.deepEqual(g.B, [4, -1.5]);
  for (const th of [30, 50, 70, 90, 130, 150]) { const p = F.gen(th); assert.ok(rightAt(p.C, p.A, p.B), `theta ${th}`); }
  const c = F.cut(g.A, g.B, g.C);
  assert.deepEqual([r(c.x), r(c.y), r(c.h), r(c.a), r(c.b), r(c.c)], [2.632, 5.368, 3.759, 4.589, 6.553, 8]);
  // h² = xy, a² = cx, b² = cy, at home and on other shapes
  for (const th of [40, 70, 120]) {
    const p = F.gen(th), q = F.cut(p.A, p.B, p.C);
    assert.equal(r(q.h ** 2, 9), r(q.x * q.y, 9)); assert.equal(r(q.a ** 2, 9), r(q.c * q.x, 9)); assert.equal(r(q.b ** 2, 9), r(q.c * q.y, 9));
  }
  // ∡A = 35° at home: the inscribed angle is half the central one
  assert.equal(r(F.angle(g.A, g.B, g.C), 6), 35);
});

test('the morph keeps a right triangle on every frame and ends at the general triangle', () => {
  for (let i = 0; i <= 20; i++) { const p = F.morph(i / 20); assert.ok(Math.abs(F.angle(p.C, p.A, p.B) - 90) < 1e-6, `frame ${i}`); }
  const end = F.morph(1), g = F.gen();
  for (const k of ['A', 'B', 'C']) assert.deepEqual(end[k].map((v) => r(v, 9)), g[k].map((v) => r(v, 9)));
});

test('the pulled-apart copies land as scaled copies of △ABC in a row, with room between them', () => {
  const g = F.gen();
  const d1 = F.dest(g, 1, false), d2 = F.dest(g, 2, false);
  assert.deepEqual([d1.A, d1.B, d1.C].map((p) => p.map((v) => r(v))), [[6.6, -1.5], [13.153, -1.5], [10.997, 1.579]]);
  assert.deepEqual([d2.A, d2.B, d2.C].map((p) => p.map((v) => r(v))), [[15.2, -1.5], [19.789, -1.5], [18.279, 0.656]]);
  for (const narrow of [false, true]) {
    for (const k of [1, 2]) {
      const keys = F.pullKeys(g, k, narrow), P = F.pieces(g)[k], D = F.dest(g, k, narrow);
      // the piece's own sides match the copy's: a pure turn and slide after the fold
      assert.equal(r(len(P.A, P.B)), r(len(D.A, D.B))); assert.equal(r(len(P.B, P.C)), r(len(D.B, D.C))); assert.equal(r(len(P.A, P.C)), r(len(D.A, D.C)));
      const end = F.pullAt(keys, 3);
      for (const c of ['A', 'B', 'C']) assert.deepEqual(end[c].map((v) => r(v)), D[c].map((v) => r(v)));
      const mid = F.pullAt(keys, 2.5);
      assert.equal(r(len(mid.A, mid.B)), r(len(P.A, P.B)), 'rigid while it turns');
    }
  }
  assert.deepEqual(F.pullKeys(g, 1, false).turn.toFixed(0), '-35');
  assert.deepEqual(F.pullKeys(g, 2, false).turn.toFixed(0), '55');
});

test('your turn: legs 3 and 4 cm, hypotenuse 5 cm; x = 1.8, y = 3.2, h = 2.4', () => {
  const Y = F.YT, cm = (p, q) => r(len(p, q) / Y.cm, 3);
  assert.equal(cm(Y.A, Y.B), 5); assert.equal(cm(Y.B, Y.C), 3); assert.equal(cm(Y.A, Y.C), 4);
  assert.ok(Math.abs(F.angle(Y.C, Y.A, Y.B) - 90) < 1e-6);
  assert.equal(cm(Y.B, Y.D), 1.8); assert.equal(cm(Y.D, Y.A), 3.2); assert.equal(cm(Y.C, Y.D), 2.4);
  assert.equal(r(9 / 5), 1.8); assert.equal(r(1.8 * 3.2), 5.76); assert.equal(r(Math.sqrt(5.76)), 2.4);
});
