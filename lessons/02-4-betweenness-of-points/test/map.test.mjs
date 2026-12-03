// The map and the net: pure maths, no browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MP = require('../src/map.js');
const NET = require('../src/net.js');
const near = (a, b, tol) => Math.abs(a - b) <= tol;

test('the six mileages the lesson prints, from latitudes and longitudes (great circle, radius 3,958.8 miles, within one mile)', () => {
  const want = { 'sf lv': 417, 'lv sfe': 516, 'sf sfe': 923, 'stl min': 466, 'min den': 698, 'stl den': 795 };
  for (const k in want) {
    const [a, b] = k.split(' ');
    const d = MP.greatCircle(MP.cities[a], MP.cities[b]);
    assert.ok(near(d, want[k], 1), `${k}: ${d.toFixed(2)} not ${want[k]}`);
  }
  assert.deepEqual(MP.MILES, { sfLv: 417, lvSfe: 516, sfSfe: 923, stlMin: 466, minDen: 698, stlDen: 795 });
});

test('the sums of the lesson: 417 + 516 = 933 against 923 (10 more), 466 + 698 = 1164 against 795 (369 more)', () => {
  const m = MP.MILES;
  assert.equal(m.sfLv + m.lvSfe, 933);
  assert.equal(m.sfLv + m.lvSfe - m.sfSfe, 10);
  assert.equal(m.stlMin + m.minDen, 1164);
  assert.equal(m.stlMin + m.minDen - m.stlDen, 369);
});

test('world positions: one unit is 100 miles, south is up and east is left', () => {
  const c = MP.cities;
  assert.ok(near(c.sf.p[0], 14.2, 0.01) && near(c.sf.p[1], 0.85, 0.01));
  assert.ok(near(c.den.p[0], 4.83, 0.01) && near(c.den.p[1], -0.51, 0.01));
  assert.ok(c.sf.p[0] > c.stl.p[0], 'west (San Francisco) is to the right of the east (St. Louis)');
  assert.ok(c.min.p[1] < c.stl.p[1], 'north (Minneapolis) is lower than St. Louis');
  // 417 miles is about 4.2 units on the map
  const d = Math.hypot(c.sf.p[0] - c.lv.p[0], c.sf.p[1] - c.lv.p[1]);
  assert.ok(near(d, 4.17, 0.15), `San Francisco to Las Vegas is ${d.toFixed(2)} units`);
});

test('Las Vegas is nearly on the line from San Francisco to Santa Fe; Minneapolis is far from the line through the other two', () => {
  const gap = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return Math.abs(dx * (p[1] - a[1]) - dy * (p[0] - a[0])) / Math.hypot(dx, dy); };
  const c = MP.cities;
  assert.ok(gap(c.lv.p, c.sf.p, c.sfe.p) < 0.6, 'Las Vegas');
  assert.ok(gap(c.min.p, c.stl.p, c.den.p) > 3.5, 'Minneapolis');
  assert.ok(gap(c.stl.p, c.min.p, c.den.p) > 3.5, 'St. Louis');
  assert.ok(gap(c.den.p, c.stl.p, c.min.p) > 3.5, 'Denver');
});

test('the outline has 66 vertices and every city lies inside its bounding box', () => {
  assert.equal(MP.outline.length, 66);
  const xs = MP.outline.map((p) => p[0]), ys = MP.outline.map((p) => p[1]);
  for (const id in MP.cities) {
    const [x, y] = MP.cities[id].p;
    assert.ok(x > Math.min(...xs) && x < Math.max(...xs) && y > Math.min(...ys) && y < Math.max(...ys), id);
  }
  assert.equal(MP.context.length, 14);
});

test('the net: rows of straight pieces, bent only where the bird is', () => {
  const rows = NET.rows();
  assert.equal(rows.length, 36);
  for (const r of rows) assert.ok(r.length > 100, 'every stroke has many straight pieces');
  const spread = (r) => Math.max(...r.map((p) => p[1])) - Math.min(...r.map((p) => p[1]));
  assert.ok(spread(rows[0]) < 1e-9, 'the top row is straight: nothing is drawn up there');
  assert.ok(Math.max(...rows.map(spread)) > 0.1, 'some row bends');
  assert.ok(NET.ink(4.7, 4.4) > 0.95 && NET.ink(9, 1) < 0.05, 'ink inside the body, none far outside');
  assert.ok(rows[0][0][1] > rows[35][0][1], 'the top row comes first');
});
