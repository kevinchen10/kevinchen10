import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const T = createRequire(import.meta.url)('../src/tile.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the tile: a simple polygon with 50 vertices, offsets within ±0.3', () => {
  assert.equal(T.PTS.length, 50);
  assert.ok(T.simple(T.PTS));
  assert.ok(T.area(T.PTS) > 0, 'counterclockwise');
  for (const list of T.OFFSETS) for (const o of list) assert.ok(Math.abs(o) <= 0.3);
  assert.deepEqual(T.OFFSETS.map((l) => l.length), [7, 7, 8]);
  for (const k of T.CORNER) assert.ok(T.HEX.some((h) => T.dist(h, T.PTS[k]) < 1e-9));
});

test('the tile covers the plane by sliding: area of one lattice cell, and every point lies in exactly one tile', () => {
  near(T.area(T.PTS), Math.abs(T.LA[0] * T.LB[1] - T.LA[1] * T.LB[0]), 1e-6);
  const tiles = T.lattice([-6, -6, 6, 6]).map((c) => T.place(c));
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let k = 0; k < 400; k++) {
    const p = [-3 + 6 * rnd(), -3 + 6 * rnd()];
    assert.equal(tiles.filter((t) => T.inside(t, p)).length, 1, `point ${p}`);
  }
});

test('the odd tile is a mirror image: no slide and turn fits it, while the six others fit', () => {
  const center = T.flowerPts(0);
  for (let k = 1; k < 7; k++) {
    const P = T.flowerPts(k);
    const fits = T.fitsBySlideAndTurn(center, P) || T.fitsBySlideAndTurn(center, P.slice().reverse());
    assert.equal(fits, k !== T.ODD, `tile ${k}`);
  }
  assert.ok(T.fitsBySlideAndTurn(T.PTS, T.place([0, 0], 0, true).reverse()) === false);
});

test('△ABC and △FED: equal parts under ABC ↔ FED, and a mirror image', () => {
  const s1 = T.sides(T.ABC), s2 = T.sides(T.FED), a1 = T.angles(T.ABC), a2 = T.angles(T.FED);
  near(s1.AB, s2.FE); near(s1.BC, s2.ED); near(s1.CA, s2.DF);
  near(a1.A, a2.F); near(a1.B, a2.E); near(a1.C, a2.D);
  near(a1.A, 77.8, 0.05); near(a1.B, 47.4, 0.05); near(a1.C, 54.8, 0.05);
  assert.ok(Math.abs(a1.A - a2.D) > 20, '∡A is not ∡D');
  // a slide and a turn always leave one corner off its partner
  for (const t of T.tries()) assert.ok(T.dist(t.verts[t.miss], t.target) > 1, `${t.miss} misses`);
});

test('the hinge, the two rays and the your-turn figures', () => {
  near(T.third(90), 5);
  assert.ok(T.newTry(100, [], 50)); assert.ok(!T.newTry(55, [], 50)); assert.ok(!T.newTry(95, [100], 50));
  const C = T.asaC(120);
  near(T.angleAt(T.ASA.A, T.ASA.B, C), 40); near(T.angleAt(T.ASA.B, T.ASA.A, C), 60);
  near(T.dist(T.CAS.A, T.CAS.S), T.dist(T.HEW.E, T.HEW.W));
  near(T.angleAt(T.CAS.S, T.CAS.C, T.CAS.A), T.angleAt(T.HEW.W, T.HEW.H, T.HEW.E));
  const K = T.KITE;
  near(T.dist(K.P, K.I), T.dist(K.P, K.E));
  near(T.angleAt(K.P, K.I, K.N), T.angleAt(K.P, K.E, K.N));
});
