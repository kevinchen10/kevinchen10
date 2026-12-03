import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const LG = require('../src/logic.js');

const nearPt = (p, q) => { assert.ok(Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9, `${p} ~ ${q}`); };

test('LG.layout: the four named geometries, in units of R', () => {
  const n = LG.layout('nested');
  assert.deepEqual(n.outer, { c: [0, 0], r: 1 }); assert.deepEqual(n.inner, { c: [-0.28, -0.18], r: 0.48 });
  const n3 = LG.layout('nested3');
  assert.deepEqual(n3.c, { c: [0, 0], r: 1 }); assert.deepEqual(n3.b, { c: [-0.2, -0.14], r: 0.7 }); assert.deepEqual(n3.a, { c: [-0.36, -0.26], r: 0.36 });
  const s = LG.layout('side');
  assert.deepEqual(s.outer, { c: [0, 0], r: 1 }); assert.deepEqual(s.inner1, { c: [-0.42, -0.12], r: 0.36 }); assert.deepEqual(s.inner2, { c: [0.42, -0.12], r: 0.36 });
  const same = LG.layout('same');
  assert.deepEqual(same.first, { c: [0, 0], r: 1 }); assert.deepEqual(same.second, { c: [0, 0], r: 1 });
  // the caller's own circle ids replace the default names, outermost first
  const u = LG.layout('nested', ['usa', 'ozarks']);
  assert.deepEqual(Object.keys(u), ['usa', 'ozarks']); assert.equal(u.ozarks.r, 0.48);
  assert.throws(() => LG.layout('triple'));
});

test('LG.anchors: where tags and tokens sit', () => {
  const a = LG.anchors('nested', ['usa', 'ozarks']);
  nearPt(a.ozarks, [-0.28, -0.18]); nearPt(a.usa, [0.55, 0.35]); nearPt(a.out, [1.15, -0.85]);
  const b = LG.anchors('nested3');
  nearPt(b.a, [-0.36, -0.26]); nearPt(b.b, [0.2, 0.25]); nearPt(b.c, [0.62, 0.55]); nearPt(b.out, [1.15, -0.85]);
  const c = LG.anchors('side');
  nearPt(c.inner1, [-0.42, -0.12]); nearPt(c.inner2, [0.42, -0.12]); nearPt(c.outer, [0, 0.62]);
  const d = LG.anchors('same');
  nearPt(d.first, [0, 0]); nearPt(d.out, [1.15, -0.85]);
  // every anchor lies in the region it names
  for (const name of ['nested', 'nested3', 'side', 'same']) {
    const g = LG.layout(name), an = LG.anchors(name);
    for (const id of Object.keys(an)) assert.equal(LG.regionAt(g, an[id]), name === 'same' && id === 'second' ? 'first' : id, `${name}: anchor ${id}`);
  }
  // 'same': the second circle shares the first one's anchor, so D.anchor('second') never reads an undefined point
  nearPt(d.second, [0, 0]);
});

test('LG.regionAt: the smallest circle containing the point, else out inside the box, else null', () => {
  const g = LG.layout('nested');
  assert.equal(LG.regionAt(g, [-0.28, -0.18]), 'inner');
  assert.equal(LG.regionAt(g, [0.55, 0.35]), 'outer');
  assert.equal(LG.regionAt(g, [0, 0]), 'inner', '(0, 0) is inside the inner circle: distance 0.33 < 0.48');
  assert.equal(LG.regionAt(g, [0.9, 0.5]), 'out', 'distance 1.03 from the center');
  assert.equal(LG.regionAt(g, [1.4, 1.1]), 'out');
  assert.equal(LG.regionAt(g, [1.5, 0]), null, 'right of the box');
  assert.equal(LG.regionAt(g, [0, -1.25]), null, 'below the box');
  assert.equal(LG.regionAt(g, [1, 0]), 'outer', 'on the outer circle counts as inside');
  const n3 = LG.layout('nested3');
  assert.equal(LG.regionAt(n3, [-0.36, -0.26]), 'a'); assert.equal(LG.regionAt(n3, [0.2, 0.25]), 'b'); assert.equal(LG.regionAt(n3, [0.62, 0.55]), 'c');
  const side = LG.layout('side');
  assert.equal(LG.regionAt(side, [-0.42, -0.12]), 'inner1'); assert.equal(LG.regionAt(side, [0.42, -0.12]), 'inner2'); assert.equal(LG.regionAt(side, [0, -0.12]), 'outer');
  assert.equal(LG.regionAt(LG.layout('same'), [0.1, 0.1]), 'first', 'a tie goes to the earlier circle');
  // overlapping inner circles (an explicit geom): the overlap belongs to the earlier of two equal circles
  const geom = { outer: { c: [0, 0], r: 1 }, p: { c: [-0.2, 0], r: 0.4 }, q: { c: [0.2, 0], r: 0.4 } };
  assert.equal(LG.regionAt(geom, [0, 0]), 'p'); assert.equal(LG.regionAt(geom, [0.5, 0]), 'q'); assert.equal(LG.regionAt(geom, [0, 0.8]), 'outer');
});

test('LG.autoAnchors: each anchor of an explicit geometry is inside its own region', () => {
  const geom = { outer: { c: [0, 0], r: 1 }, p: { c: [-0.3, 0], r: 0.4 }, q: { c: [0.3, 0], r: 0.35 } };
  const a = LG.autoAnchors(geom);
  for (const id of ['outer', 'p', 'q', 'out']) assert.equal(LG.regionAt(geom, a[id]), id, id);
});

test('LG.score: right, total and the wrong cards', () => {
  const key = { c1: 'true', c2: 'false', c3: 'unsure', c4: 'true' };
  assert.deepEqual(LG.score(key, key), { right: 4, total: 4, wrong: [] });
  assert.deepEqual(LG.score({ c1: 'true', c2: 'true', c3: 'unsure', c4: 'false' }, key), { right: 2, total: 4, wrong: ['c2', 'c4'] });
  assert.deepEqual(LG.score({ c1: 'true' }, key), { right: 1, total: 4, wrong: ['c2', 'c3', 'c4'] }, 'cards not placed count as wrong');
  assert.deepEqual(LG.score(undefined, key).right, 0);
});
