import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const r = (v, d = 6) => Math.round(v * 10 ** d) / 10 ** d;
const W = F.W;

test('the hook: a 60° angle cuts off 60° + 60° at the center, 120° + 0° on the circle, 89° + 31° halfway', () => {
  const at = (t) => F.arcs([0, 0], W.HOOK.R, F.hookV(t), W.HOOK.H2, W.HOOK.H1);
  assert.deepEqual([r(at(0).own), r(at(0).other)], [60, 60]);
  assert.deepEqual([r(at(1).own), r(at(1).other)], [120, 0]);
  const h = at(W.HOOK.HALF);
  assert.deepEqual([Math.round(h.own), Math.round(h.other)], [89, 31]);
  assert.equal(r(h.own + h.other), 120);
});

test('inside: arcs about 69.8° and 50.2° at the start, and half their sum is 60° wherever P is in the drag disk', () => {
  const a = F.arcs([0, 0], 3, W.IN.P, W.IN.H1, W.IN.H2);
  assert.equal(a.inside, true);
  assert.deepEqual([r(a.own, 1), r(a.other, 1)], [69.8, 50.2]);
  for (const p of [[-1.2, 0.6], [1, 1.2], [0.3, -1.6], [0, 0], [2.4, 0.5], [-1.7, -1.7]]) {
    const b = F.arcs([0, 0], 3, p, W.IN.H1, W.IN.H2);
    assert.equal(r(b.own + b.other), 120, `P at ${p}`);
  }
  assert.equal(r(F.angleAt(W.IN.P, F.exit([0, 0], 3, W.IN.P, 120), F.exit([0, 0], 3, W.IN.P, 60))), 60);
});

test('outside: far arc about 148.9°, near about 28.9°; half their difference is 60° all over the drag box', () => {
  const a = F.arcs([0, 0], 3, W.OUT.P, W.IN.H1, W.IN.H2);
  assert.equal(a.inside, false);
  assert.deepEqual([r(a.own, 1), r(a.other, 1)], [148.9, 28.9]);
  const [x0, y0, x1, y1] = W.OUT.DRAG;
  for (let x = x0; x <= x1 + 1e-9; x += 0.3) for (let y = y0; y <= y1 + 1e-9; y += 0.25) {
    if (Math.hypot(x, y) < 3 + W.OUT.MARGIN) continue;
    for (const h of [W.IN.H1, W.IN.H2]) assert.equal(F.hits([0, 0], 3, [x, y], h).length, 2, `both lines are secants at ${x}, ${y}`);
    const b = F.arcs([0, 0], 3, [x, y], W.IN.H1, W.IN.H2);
    assert.equal(r(b.own - b.other), 120, `P at ${x}, ${y}`);
  }
});

test('your turn: arcs FL and SA add to 180° and the chords meet at 90°', () => {
  const p = F.yt();
  assert.equal(r(F.ccw(p.L, p.F) + F.ccw(p.S, p.A)), 180);
  assert.equal(r(F.angleAt(W.YT.X, p.F, p.L)), 90);
  assert.equal(Math.round(F.ccw(p.L, p.F)), 100);
});
