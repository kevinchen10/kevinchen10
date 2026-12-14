// The lesson's own numbers, checked in Node: the base functions and the boxes the beats frame.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const W = FIG.W;

test('the bases: x², √x and g(x) = x(x − 2)(x + 2)/2, which crosses the x-axis at −2, 0 and 2', () => {
  assert.equal(FIG.sq(-3), 9);
  assert.equal(FIG.rt(9), 3);
  assert.ok(Number.isNaN(FIG.rt(-1)), '√x is undefined left of 0');
  assert.equal(FIG.cub(-2), 0);
  assert.ok(FIG.cub(0) === 0); // −0 counts
  assert.equal(FIG.cub(2), 0);
  assert.equal(FIG.cub(1), -1.5);
});

test('the even/odd trio: g is even, f is odd, h is neither', () => {
  for (const x of [0.5, 1, 1.7, 2.3]) {
    assert.equal(FIG.even(-x), FIG.even(x));
    assert.equal(FIG.odd(-x), -FIG.odd(x));
    assert.notEqual(FIG.neither(-x), FIG.neither(x));
    assert.notEqual(FIG.neither(-x), -FIG.neither(x));
  }
});

test('the boxes hold what each beat draws', () => {
  const inside = (b, p) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];
  // the mystery curve's vertex (1, 3) and its x-intercepts are in the home box
  const m = W.mystery, f = (x) => m.a * (x - m.h) ** 2 + m.k;
  assert.ok(inside(W.home, [m.h, m.k]));
  for (const x of [m.h - Math.sqrt(1.5), m.h + Math.sqrt(1.5)]) assert.ok(Math.abs(f(x)) < 1e-12 && inside(W.home, [x, 0]));
  // the move up 2 and down 1 stays in the home box
  assert.ok(inside(W.home, [0, 2]) && inside(W.home, [0, -1]));
  // (x − 2)²'s vertex and the three table points (2, 0), (3, 1), (4, 4)
  for (const p of [[2, 0], [3, 1], [4, 4], [0, 0], [1, 1], [2, 4]]) assert.ok(inside(W.rightBox, p));
  // the drag guess's target and start
  assert.ok(inside(W.rtBox, W.start) && inside(W.rtBox, W.startFrom));
  assert.ok(Math.hypot(W.startFrom[0] - W.start[0], W.startFrom[1] - W.start[1]) > W.startTol, 'the point does not start on the answer');
  // the your-turn curve starts at (−3, 2), inside the box that must stay in view
  assert.ok(inside(W.ytBox, [-3, 2]));
});
