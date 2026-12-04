import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const C = require('../src/cube.js');
const G = require('../../shared/src/geom.js');

test('the cube: corners of the oblique picture', () => {
  assert.deepEqual(C.V.D, [-2, -2]);
  assert.deepEqual(C.V.K, [2, -2]);
  assert.deepEqual(C.V.T, [2, 2]);
  assert.deepEqual(C.V.L, [-2, 2]);
  assert.deepEqual(C.V.B, [-0.4, -0.8]);
  assert.deepEqual(C.V.R, [3.6, -0.8]);
  assert.deepEqual(C.V.S, [3.6, 3.2]);
  assert.deepEqual(C.V.E, [-0.4, 3.2]);
  assert.equal(C.EDGES.length, 12);
});

test('edges against DL: 3 parallel, 4 perpendicular, 4 neither', () => {
  assert.deepEqual(C.edgesOf('parallel').sort(), ['EB', 'KT', 'RS']);
  assert.deepEqual(C.edgesOf('perpendicular').sort(), ['DB', 'DK', 'LE', 'TL']);
  assert.deepEqual(C.edgesOf('neither').sort(), ['BR', 'KR', 'SE', 'TS']);
  assert.equal(C.classOf('DL'), 'self');
});

test('the neither edges never touch DL, the perpendicular ones meet it at a corner', () => {
  for (const e of C.edgesOf('neither')) assert.ok(!C.ends(e).some((v) => v === 'D' || v === 'L'), `${e} has no corner on DL`);
  for (const e of C.edgesOf('perpendicular')) assert.ok(C.ends(e).some((v) => v === 'D' || v === 'L'), `${e} meets DL`);
});

test('the picture has exactly two crossings, at (-0.4, 2) and (2, -0.8)', () => {
  const found = C.crossings(G).map((p) => p.slice().sort().join('-')).sort();
  assert.deepEqual(found, ['BR-KT', 'EB-TL']);
  for (const cr of C.CROSSINGS) {
    const [a, b] = C.ends(cr.back), [c, d] = C.ends(cr.front);
    assert.ok(G.segmentsCross(C.V[a], C.V[b], C.V[c], C.V[d]));
  }
  assert.deepEqual(C.CROSSINGS.map((c) => c.at), [[-0.4, 2], [2, -0.8]]);
});

test('the three views: front edges in front, back edges in front, and the impossible mix', () => {
  assert.deepEqual(C.cutEdges(C.MODES.front).sort(), ['BR', 'EB']);
  assert.deepEqual(C.cutEdges(C.MODES.back).sort(), ['KT', 'TL']);
  assert.deepEqual(C.cutEdges(C.MODES.impossible).sort(), ['EB', 'KT']); // TL passes in front at one crossing, BR at the other
  assert.equal(C.pieces('DL', C.MODES.impossible).length, 1);
  const eb = C.pieces('EB', C.MODES.impossible);
  assert.equal(eb.length, 2, 'EB is cut in two');
  assert.ok(Math.abs(eb[0][1][1] - 2.2) < 1e-9 && Math.abs(eb[1][0][1] - 1.8) < 1e-9, 'with a gap on each side of y = 2');
  assert.equal(C.pieces('KT', C.MODES.impossible).length, 2);
  assert.equal(C.pieces('BR', C.MODES.impossible).length, 1);
});

test('right-angle marks sit inside the angle at their corner', () => {
  assert.deepEqual(C.square3('D', 0, 1).map((p) => p.map((x) => Math.round(x * 1e6) / 1e6)), [[-1.6, -2], [-1.6, -1.6], [-2, -1.6]]);
  const q = C.square3('L', 1, 2); // at L, between LD (down) and LE (back)
  assert.ok(q[0][1] < 2 && q[2][0] > -2, 'the mark lies on the cube side of L');
});
