// The lesson's own numbers, checked in Node: every graph's crossings and meeting points (to the two decimals the lesson reads),
// the hook's four solutions and its hidden dip, the three quadratics, every inequality's solution set (by sampling its graph),
// the your turn's answer and hints as typed intervals, and the world boxes (each holds what the lesson draws in it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('../../shared/src/ap-expr.js');
require('../../shared/src/ap-plot.js');
const AP = require('../../shared/src/ap-line.js');
const FIG = require('../src/figures.js');
const W = FIG.W, X = FIG.ex;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const inside = (p, b) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];
const r2 = (v) => Math.round(v * 100) / 100;
// the set where keep(f(x)) holds, sampled on [lo, hi] at the given step, as a list of [a, b] stretches
function stretches(f, keep, lo = -20, hi = 20, step = 1e-3) {
  const out = [];
  let start = null;
  for (let x = lo; x <= hi + 1e-12; x += step) {
    const ok = keep(f(x));
    if (ok && start === null) start = x;
    if (!ok && start !== null) { out.push([start, x - step]); start = null; }
  }
  if (start !== null) out.push([start, hi]);
  return out;
}

test('the hook: x³ − 8x² + 16x = 3√x has four solutions, 0, ≈ 0.04, ≈ 2.64, ≈ 5.15; the dip near 0 bottoms at (0.009, −0.14)', () => {
  const s = FIG.roots(FIG.hookD, 0.001, 8);
  assert.equal(s.length, 3);
  assert.equal(FIG.hookD(0), 0);
  assert.deepEqual([0, ...s].map(r2), [0, 0.04, 2.64, 5.15]);
  assert.ok(near(s[0], X.hook.sols[1], 1e-4) && near(s[1], X.hook.sols[2], 1e-4) && near(s[2], X.hook.sols[3], 1e-4));
  for (const x of s) assert.ok(near(FIG.hook(x), FIG.root3(x), 1e-6), `the two sides agree at ${x}`);
  const [dx, dy] = X.hook.dip;
  assert.ok(near(dx, 0.0089, 2e-4) && near(dy, -0.141, 1e-3));
  for (let x = 0.0001; x < 0.0364; x += 0.0003) assert.ok(FIG.hookD(x) < 0, `below the axis at ${x}`);
  // the window 1 ≤ x ≤ 6 holds exactly two of them
  assert.deepEqual(s.filter((x) => x >= 1 && x <= 6).map(r2), [2.64, 5.15]);
  // the two zooms of zoom-in hold their crossing; hidden's box holds the start, the dip and the crossing
  for (const [x, b] of [[s[1], W.zoom1], [s[1], W.zoom2], [s[2], W.zoom3]]) assert.ok(inside([x, 0], b), `${x} in ${b}`);
  for (const p of [[0, 0], X.hook.dip, [s[0], 0]]) assert.ok(inside(p, W.hidden), `${p} in hidden's box`);
  assert.ok((W.zoom2[2] - W.zoom2[0]) * 50 < 3, 'the second zoom is about ×100 on the window');
  // in the first view (hundreds of px to a unit at most) the two near 0 are under a few px apart
  assert.ok(s[0] * 60 < 3);
});

test('2x − 5 = 2: x = 7/2 = 3.5, where y = 2x − 7 crosses the x-axis; 2x − 5 ≥ 2 is [3.5, ∞)', () => {
  const f = FIG.at(FIG.lin, X.two.params);
  assert.equal(f(3.5), 0);
  assert.equal(2 * 3.5 - 5, 2);
  assert.deepEqual(stretches(f, (y) => y >= 0, -20, 20, 0.5), [[3.5, 20]]);
  assert.ok(inside([3.5, 0], W.two));
});

test('x² − 6x + c = 0 for c = 7, 9, 11: two (3 ± √2 ≈ 1.59, 4.41), one (3), none; the explore track gives c from 5 to 12', () => {
  assert.deepEqual(X.quads.cs, [7, 9, 11]);
  assert.deepEqual(X.quads.cs.map(FIG.crossings), [2, 1, 0]);
  const xs = FIG.quadXs(7);
  assert.ok(near(xs[0], 3 - Math.SQRT2) && near(xs[1], 3 + Math.SQRT2));
  assert.deepEqual(xs.map(r2), [1.59, 4.41]);
  assert.deepEqual(FIG.quadXs(9), [3]);
  assert.deepEqual(FIG.quadXs(11), []);
  const q = (c) => FIG.at(FIG.sq, FIG.quadParams(c));
  for (const c of [5, 7, 9, 11, 12]) for (const x of [-1, 0, 2.5, 3, 6]) assert.ok(near(q(c)(x), x * x - 6 * x + c));
  const { lo, hi, snap, start } = X.cExp;
  assert.equal(start, lo);
  assert.equal(lo + 9, 5);
  assert.equal(hi + 9, 12);
  assert.equal(snap, 0.5);
  for (const c of [7, 9, 11]) assert.ok(c - 9 >= lo && c - 9 <= hi, `c = ${c} on the track`);
  // 36 − 4c, the discriminant: 8, 0, −8
  assert.deepEqual(X.quads.cs.map((c) => 36 - 4 * c), [8, 0, -8]);
  for (const c of [5, 7, 9, 11, 12]) assert.ok(inside([3, c - 9], W.quads));
});

test('6 − 2x = 3x − 8: the lines meet at (2.8, 0.4); 14 − 5x = 0 at the same x', () => {
  const f = FIG.at(FIG.lin, X.lines.left), g = FIG.at(FIG.lin, X.lines.right), d = FIG.at(FIG.lin, X.lines.diff);
  const [x, y] = X.lines.meet;
  assert.ok(near(f(x), y) && near(g(x), y));
  assert.deepEqual([x, y], [2.8, 0.4]);
  assert.ok(near(d(2.8), 0));
  for (const t of [-1, 0, 5]) assert.ok(near(d(t), f(t) - g(t)), 'the difference of the two sides');
  assert.ok(near(6 - 2 * 2.8, 0.4) && near(3 * 2.8 - 8, 0.4));
  assert.ok(inside(X.lines.meet, W.lines));
});

test('x² − 2x − 3 ≤ 0 is [−1, 3]; > 0 is (−∞, −1) ∪ (3, ∞)', () => {
  const f = FIG.quad;
  assert.equal(f(-1), 0); assert.equal(f(3), 0);
  for (const x of [-2, 0, 1, 4]) assert.ok(near(f(x), (x + 1) * (x - 3)));
  assert.deepEqual(stretches(f, (y) => y <= 0, -10, 10, 0.5), [[-1, 3]]);
  assert.deepEqual(stretches(f, (y) => y > 0, -10, 10, 0.5), [[-10, -1.5], [3.5, 10]]);
  assert.equal(f(1), -4, 'the vertex (1, −4)');
  for (const p of [[-1, 0], [3, 0], [1, -4]]) assert.ok(inside(p, W.below));
});

test('2.5x² + 0.5x − 2 ≤ 1 − 1.5x: the graphs meet at (−1.57, 3.35) and (0.77, −0.15); one side: 2.5x² + 2x − 3 ≤ 0', () => {
  const [A, B] = X.twoGraph.meets;
  const xs = FIG.roots(FIG.parOne, -5, 5);
  assert.deepEqual(xs.map(r2), [A[0], B[0]]);
  assert.deepEqual(xs.map((x) => r2(FIG.line2(x))), [A[1], B[1]]);
  for (const x of [-3, 0, 1.5]) assert.ok(near(FIG.parOne(x), FIG.par(x) - FIG.line2(x)));
  const s = stretches(FIG.parOne, (y) => y <= 0, -5, 5, 1e-3);
  assert.equal(s.length, 1);
  assert.deepEqual(s[0].map(r2), [A[0], B[0]]);
  for (const p of [A, B]) assert.ok(inside(p, W.twoGraph));
});

test('x³ − 4x² ≥ −2: crossings ≈ −0.66, 0.79, 3.87; the solution is [−0.66, 0.79] ∪ [3.87, ∞)', () => {
  const xs = FIG.roots(FIG.cubic, -5, 8);
  assert.deepEqual(xs.map(r2), X.cubic.roots);
  const s = stretches(FIG.cubic, (y) => y >= 0, -5, 8, 1e-3);
  assert.equal(s.length, 2);
  assert.ok(near(s[0][0], xs[0], 2e-3) && near(s[0][1], xs[1], 2e-3) && near(s[1][0], xs[2], 2e-3) && s[1][1] === 8, JSON.stringify(s));
  for (const x of xs) assert.ok(inside([x, 0], W.cubic));
});

test('the your turn: x³ − 2x² − x ≤ −2 is (−∞, −1] ∪ [1, 2]; the hints are three wrong sets; y = 2 at x = 0', () => {
  const f = FIG.yt;
  for (const x of [-2, -1, 0, 0.5, 1.5, 3]) assert.ok(near(f(x), x ** 3 - 2 * x ** 2 - x + 2));
  assert.deepEqual(FIG.roots(f, -5, 5).map(r2), X.yt.roots);
  const s = stretches((x) => x ** 3 - 2 * x ** 2 - x, (y) => y <= -2 + 1e-12, -10, 10, 0.25);
  assert.deepEqual(s, [[-10, -1], [1, 2]]);
  assert.equal(f(0), 2);
  const ans = AP.ivset.parse(X.yt.answer);
  assert.ok(ans.ok);
  assert.ok(AP.ivset.same(ans.set, AP.ivset.parse('(-∞,-1]∪[1,2]').set));
  for (const [h] of X.yt.hints) {
    const p = AP.ivset.parse(h);
    assert.ok(p.ok, h);
    assert.ok(!AP.ivset.same(p.set, ans.set), `${h} is wrong`);
  }
  assert.ok(AP.ivset.endsOnly(AP.ivset.parse('(-∞,-1)∪(1,2)').set, ans.set), 'the open-ended version gets the ends message');
  // the high and low points the plan names
  const [hi, lo] = X.yt.turns;
  assert.ok(near(hi[0], (4 - Math.sqrt(28)) / 6, 1e-3) && near(f(hi[0]), hi[1], 1e-2));
  assert.ok(near(lo[0], (4 + Math.sqrt(28)) / 6, 1e-3) && near(f(lo[0]), lo[1], 1e-2));
  for (const p of [[-1, 0], [1, 0], [2, 0], [0, 2], hi, lo, [-1, X.yt.barY], [2, X.yt.barY]]) assert.ok(inside(p, W.yt), `${p} in the box`);
});

test('the opening graphs: both sides of the hook in its box; the teaser: 900 lux at 1 m is 100 at 3 m', () => {
  for (const x of [0, 0.5, 1, 2, 4]) assert.ok(inside([x, FIG.hook(x)], W.hook) && inside([x, FIG.root3(x)], W.hook));
  assert.ok(FIG.hook(4 / 3) < W.hook[3], 'the hump fits under the top');
  assert.equal(X.teaser.lux * (X.teaser.x[0] / X.teaser.x[1]) ** 2, 100);
  for (const x of X.teaser.x) assert.ok(inside([x, X.teaser.lamp[1]], W.teaser));
});
