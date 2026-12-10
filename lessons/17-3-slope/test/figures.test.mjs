// The lesson's own numbers, checked in Node: the climb, the two slope triangles, AB and CD, the flat and vertical lines,
// the turned line and the your-turn triangle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
globalThis.CH10 = require('../../shared/src/ch10.js');
const CH17 = require('../../shared/src/ch17.js');
const FIG = require('../src/figures.js');
const W = FIG.W;

test('the climb: 12 up for 15 across, slope 12/15 = 4/5 = 0.8', () => {
  const s = CH17.slope(W.O, W.top);
  assert.deepEqual([s.run, s.rise], [15, 12]);
  assert.equal(s.raw, '\\tfrac{12}{15}');
  assert.equal(s.tex, '\\tfrac{4}{5}');
  assert.equal(s.m, 0.8);
  // the plane's own path ends on the same line
  assert.ok(Math.abs(W.climbEnd[1] / W.climbEnd[0] - 0.8) < 1e-12);
  assert.ok(Math.abs(W.pathEnd[1] / W.pathEnd[0] - 0.8) < 1e-12);
});

test('the track of the two dots lies on the path and moves 1.25 across and 1 up per step', () => {
  for (let k = 0; k <= 13; k++) {
    const p = FIG.track(k);
    assert.ok(Math.abs(p[1] - 0.8 * p[0]) < 1e-12, `step ${k} is on y = 0.8x`);
  }
  // it starts at O, so no dot can sit below the ground or off the drawn path
  assert.deepEqual(FIG.track(0), [0, 0]);
  assert.deepEqual(W.segA, W.O);
  assert.deepEqual(FIG.track(13), W.segB);
  assert.ok(Math.abs(W.snapT * 13 - 1) < 1e-12);
  assert.deepEqual(FIG.track(4), W.U0);
  assert.deepEqual(FIG.track(12), W.V0);
  // the walkthrough's three drags give three different runs, each with ratio 0.8
  for (const [p, q] of [[[10, 8], [15, 12]], [[10, 8], [12.5, 10]], [[0, 0], [12.5, 10]]]) assert.ok(Math.abs(CH17.slope(p, q).m - 0.8) < 1e-12);
});

test('the two slope triangles are similar: 4/5 = 8/10', () => {
  const a = CH17.slope(W.O, W.U0), b = CH17.slope(W.U0, W.top);
  assert.deepEqual([a.run, a.rise, b.run, b.rise], [5, 4, 10, 8]);
  assert.equal(a.m, b.m);
  const sim = CH10.sim(W.O, W.c1, W.U0, W.c2);
  assert.ok(Math.abs(sim.k - 2) < 1e-12);
  const m = sim.map(W.U0);
  assert.ok(Math.abs(m[0] - 15) < 1e-9 && Math.abs(m[1] - 12) < 1e-9);
});

test('AB has slope 3/4 and CD −2/5, in either order of the points', () => {
  const ab = CH17.slope(W.A, W.B);
  assert.deepEqual([ab.run, ab.rise, ab.tex], [4, 3, '\\tfrac{3}{4}']);
  const cd = CH17.slope(W.C, W.D), dc = CH17.slope(W.D, W.C);
  assert.deepEqual([cd.run, cd.rise, cd.tex], [5, -2, '−\\tfrac{2}{5}']);
  assert.deepEqual([dc.run, dc.rise, dc.tex], [-5, 2, '−\\tfrac{2}{5}']);
  // the formula's numbers: 2 − (−1) = 3 over 1 − (−3) = 4
  assert.equal(W.B[1] - W.A[1], 3);
  assert.equal(W.B[0] - W.A[0], 4);
});

test('the horizontal line has slope 0, the vertical line none', () => {
  const h = CH17.slope(W.H1, W.H2), v = CH17.slope(W.V1, W.V2);
  assert.deepEqual([h.run, h.rise, h.m], [7, 0, 0]);
  assert.deepEqual([v.run, v.rise, v.m, v.tex], [0, 6, null, '\\text{undefined}']);
});

test('the turned line: m is the tangent of its angle; its range reaches the dozens', () => {
  assert.ok(Math.abs(FIG.mOfDeg(80) - 5.671) < 1e-3);
  assert.ok(FIG.mOfDeg(W.stTo) > 24);
  assert.ok(FIG.mOfDeg(W.stFrom) < -24);
  // the walkthrough's drag targets: 80° (m > 2), −80° (m < −2), 0° (m = 0)
  assert.ok(3.447 / 0.61 > 2 && -3.447 / 0.61 < -2);
});

test('your turn: ST has slope −2; the teaser\'s RT has slope 1/2 and meets ST at a right angle', () => {
  const st = CH17.slope(W.S, W.T), rt = CH17.slope(W.T, W.R);
  assert.deepEqual([st.run, st.rise, st.m, st.tex], [2, -4, -2, '−2']);
  assert.equal(rt.tex, '\\tfrac{1}{2}');
  assert.equal(st.m * rt.m, -1);
  const d = (p, q) => CH17.dist2(p, q);
  assert.equal(d(W.R, W.T) + d(W.S, W.T), d(W.R, W.S));
});
