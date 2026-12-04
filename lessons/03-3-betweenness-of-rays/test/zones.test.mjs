import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const ZN = createRequire(import.meta.url)('../src/zones.js');
const FIG = createRequire(import.meta.url)('../src/figures.js');
const h = ZN.hourHeading;

test('hours point round the pole: midnight at the top, 15 degrees an hour', () => {
  assert.deepEqual([0, 5, 6, 8, 12, 15, 18, 22].map(h), [90, 165, 180, 210, 270, 315, 0, 60]);
});

test('the date line at 8 a.m. is between 5 a.m. and noon, but not between 3 p.m. and 10 p.m.', () => {
  const easy = ZN.between({ a5: h(5), dl: h(8), noon: h(12) });
  assert.equal(easy.who, 'dl');
  assert.deepEqual(easy.coords, { a5: 0, dl: 45, noon: 105 });
  assert.equal(ZN.between({ dl: h(8), p3: h(15), p10: h(22) }).who, null);
});

test('the date line at noon puts the 3 p.m. ray in the middle; at 6 p.m. the date line is in the middle', () => {
  assert.equal(ZN.between({ dl: h(12), p3: h(15), p10: h(22) }).who, 'p3');
  const r = ZN.between({ dl: h(18), p3: h(15), p10: h(22) });
  assert.equal(r.who, 'dl');
  assert.deepEqual(r.coords, { dl: 45, p3: 0, p10: 105 });
});

test('a half-turn holds a heading when it lies within 180 degrees of its start', () => {
  assert.ok(ZN.holds(180, 210) && ZN.holds(180, 315) && !ZN.holds(180, 60));
  assert.ok(ZN.holds(270, 315) && ZN.holds(270, 60) && !ZN.holds(270, 210));
  assert.ok(ZN.holds(45, 60) && ZN.holds(45, 210) && !ZN.holds(45, 315));
  assert.ok(ZN.holds(300, 315) && ZN.holds(300, 0) && ZN.holds(300, 60));
});

test('the car stays on the ramp: its wheels touch the tilted line', () => {
  const c = FIG.car({ p: [1, 0.4], ang: 23, roll: 0 }, 1);
  const lowest = Math.min(...c.wheels[0].ring.map((p) => p[1]), ...c.wheels[1].ring.map((p) => p[1]));
  assert.ok(lowest < 0.4 + 0.5 && c.body.length === 6);
  assert.equal(FIG.land().length, 3);
});
