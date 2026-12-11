import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const FIG = createRequire(import.meta.url)('../src/figures.js');
const close = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} ≈ ${b}`);

test('the ball of string: 3 feet across holds 4.5π ≈ 14.14 cubic feet, about 24,429 cubic inches, about 733 pounds', () => {
  assert.equal(FIG.BALL.r * 2, 3);
  close(FIG.BALL.Vpi, 4.5, 1e-12);
  close(FIG.BALL.V, 14.14);
  assert.equal(FIG.BALL.in3PerFt3, 1728);
  assert.equal(Math.round(FIG.BALL.in3), 24429);
  assert.equal(Math.round(FIG.BALL.lb), 733);
  // the right choice is the nearest; the others are ten times off
  const near = Object.entries(FIG.BALL.choices).sort((a, b) => Math.abs(a[1] - FIG.BALL.lb) - Math.abs(b[1] - FIG.BALL.lb))[0][0];
  assert.equal(near, 'l730');
});

test('the slice of the sphere of radius 2 at d = 1.2: x = 1.6, area π(4 − 1.44) ≈ 8.04; 60 points all at distance 2', () => {
  close(FIG.SPH.x, 1.6, 1e-12);
  close(FIG.SPH.area, 8.04);
  close(FIG.SPH.x ** 2 + FIG.SPH.d ** 2, FIG.SPH.r ** 2, 1e-12);
  assert.equal(FIG.SPH.pts.length, 60);
  for (const p of FIG.SPH.pts) close(Math.hypot(...p), 2, 1e-12);
  close(Math.hypot(...FIG.SPH.rim), 2, 1e-12);
});

test('the twin: at every height the sphere\'s slice and the carved cylinder\'s ring have equal areas, π(4 − d²)', () => {
  for (let c = FIG.TWIN.lo; c <= FIG.TWIN.hi + 1e-9; c += 0.1) close(FIG.TWIN.sphereArea(c), FIG.TWIN.carvedArea(c), 1e-9);
  close(FIG.TWIN.sphereArea(3), 9.42);
  close(FIG.TWIN.sphereArea(2), 12.57);
  close(FIG.TWIN.d(0.6), 1.4, 1e-12);
  // the carved solid: 2πr³ − 2 · ⅓πr³ = ⁴⁄₃πr³
  close(FIG.TWIN.carved, 4 / 3, 1e-12);
});

test('the tiny cells: each cell\'s corners lie in one plane; 72 cells cover the whole surface, polar caps included', () => {
  assert.equal(FIG.TINY.all.length, 72);
  // the cells' true areas on the sphere add up to the whole surface, 4πr²
  const RAD = Math.PI / 180, r = FIG.TINY.r;
  const total = FIG.TINY.all.reduce((t, c) => t + r * r * (c[1] - c[0]) * RAD * (Math.sin(c[3] * RAD) - Math.sin(c[2] * RAD)), 0);
  close(total, 4 * Math.PI * r * r, 1e-9);
  for (const c of [FIG.TINY.main, ...FIG.TINY.more]) assert.ok(FIG.TINY.flat(c) < 1e-9, `cell ${c} is flat`);
  assert.ok(FIG.TINY.sagitta(30) > 0.05, 'a 30° arc bulges past its chord');
});

test('radius 5: surface area 100π, volume ⁵⁰⁰⁄₃π; the cone as tall as the sphere holds half; 3 : 2 : 1', () => {
  assert.equal(FIG.R5.area, 100);
  close(FIG.R5.vol, 500 / 3, 1e-12);
  assert.equal(FIG.R5.wrong.a20, 20);
  close(FIG.YT.ratio, 0.5, 1e-12);
  assert.deepEqual(FIG.YT.ratios.map((x) => Math.round(x * 1e9) / 1e9), [3, 2, 1]);
  assert.equal(FIG.YT.h, 2 * FIG.YT.r);
  assert.equal(FIG.GUL.k, 12);
});
