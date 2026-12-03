import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const G = require('../src/geom.js');

const { A, C, B, D } = G.LAWN;
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} ≈ ${b}`);
const nearPt = (p, q, eps = 1e-6) => { near(p[0], q[0], eps); near(p[1], q[1], eps); };

test('lawn constants match the spec', () => {
  assert.deepEqual(A, [0, 0]); assert.deepEqual(C, [40, 0]);
  assert.deepEqual(B, [40, 30]); assert.deepEqual(D, [70, 0]);
});

test('rope as long as the shortcut runs out 10 m up the second leg', () => {
  near(G.dist(A, B), 50);
  nearPt(G.alongPath([A, C, B], 50), [40, 10]);
  near(G.pathLength([A, C, B]), 70);
});

test('swinging B about C by -90 degrees lands on D', () => {
  nearPt(G.rotate(B, C, -90), D);
});

test('the swung triangle CBD has 45 degree base angles', () => {
  near(G.angleAt(B, C, D), 45);
  near(G.angleAt(D, C, B), 45);
});

test('triangle ABD angles', () => {
  near(G.angleAt(B, A, D), 98.13, 0.01);
  near(G.angleAt(D, A, B), 45, 1e-9);
  near(G.angleAt(A, B, D), 36.87, 0.01);
});

test('street-grid lengths in blocks', () => {
  near(G.taxi(A, B) / 10, 7);
  near(G.taxi(A, D) / 10, 7);
  near(G.taxi(B, D) / 10, 6);
});

test('Heron best point is 30 m from the house foot', () => {
  nearPt(G.heronPoint([120, 20], [210, 40], 0), [150, 0]);
  nearPt(G.reflectAcrossY([210, 40], 0), [210, -40]);
});

test('AB turned down onto the street: block length falls steadily from 7 to 5', () => {
  const start = Math.atan2(30, 40) * 180 / Math.PI;
  let prev = Infinity;
  for (let k = 0; k <= 20; k++) {
    const deg = start * (1 - k / 20);
    const p = G.rotate(B, A, deg - start);
    const blocks = G.taxi(A, p) / 10;
    assert.ok(blocks <= prev + 1e-9, 'non-increasing');
    prev = blocks;
    if (k === 0) near(blocks, 7);
    if (k === 20) near(blocks, 5);
  }
});

test('projectToPath clamps to the ends and finds arc length', () => {
  const pts = [A, C, B];
  assert.equal(G.projectToPath(pts, [-20, -5]).s, 0);
  near(G.projectToPath(pts, [60, 80]).s, 70);
  near(G.projectToPath(pts, [20, -3]).s, 20);
  near(G.projectToPath(pts, [45, 12]).s, 52);
});

test('mulberry32 is deterministic', () => {
  const r1 = G.mulberry32(7), r2 = G.mulberry32(7);
  for (let i = 0; i < 5; i++) assert.equal(r1(), r2());
});
