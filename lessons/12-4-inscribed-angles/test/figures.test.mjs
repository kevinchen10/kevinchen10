import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const r = (v, d = 6) => Math.round(v * 10 ** d) / 10 ** d;

test('angleAt and inscribed: an inscribed angle is half its arc, wherever the vertex sits on the other arc', () => {
  assert.equal(r(F.angleAt([0, 0], [1, 0], [0, 1])), 90);
  for (const v of [70, 130, 190, 250, 310]) assert.equal(r(F.inscribed([0, 0], 3, v, 320, 60)), 50, `vertex at ${v}`);
  for (const v of [70, 150, 230]) assert.equal(r(F.inscribed([0, 0], 3, v, 240, 60)), 90, `semicircle, vertex at ${v}`);
  for (const v of [165, 215, 270, 330, 375]) assert.equal(r(F.inscribed([0, 0], 3.6, v, 50, 130)), 40, `seat at ${v}`);
});

test('inside: the center against the first case and the two others', () => {
  const P = (d) => F.polar([0, 0], 3, d);
  assert.equal(F.inside(P(140), P(280), P(0), [0, 0]), true);
  assert.equal(F.inside(P(220), P(280), P(0), [0, 0]), false);
});

test('exit: a 60° angle at the center cuts off 60°; with its vertex on the circle, 120°', () => {
  const arc = (V) => F.ccw(F.degOf(F.exit([0, 0], 3, V, 60)), F.degOf(F.exit([0, 0], 3, V, 120)));
  assert.equal(r(arc([0, 0])), 60);
  assert.equal(r(arc([0, -3])), 120);
});
