import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../src/polygons.js');
const G = createRequire(import.meta.url)('../../shared/src/geom.js');

test('the rabbit-duck is a simple, concave 33-gon', () => {
  assert.equal(P.RABBIT_DUCK.length, 33);
  assert.ok(P.isSimple(P.RABBIT_DUCK), 'no two sides cross');
  assert.ok(!P.isConvex(P.RABBIT_DUCK));
  const xs = P.RABBIT_DUCK.map((p) => p[0]), ys = P.RABBIT_DUCK.map((p) => p[1]);
  assert.ok(Math.min(...xs) >= -9.1 && Math.max(...xs) <= 9 && Math.min(...ys) >= -5.1 && Math.max(...ys) <= 5.6, 'inside the designed box');
  // the sides join consecutive points and the last closes back to the first
  const S = P.sidesOf(P.RABBIT_DUCK);
  assert.equal(S.length, 33);
  assert.deepEqual(S[32], [P.RABBIT_DUCK[32], P.RABBIT_DUCK[0]]);
  // the eye is inside the figure, not a vertex
  assert.ok(!P.RABBIT_DUCK.some((p) => p[0] === P.EYE[0] && p[1] === P.EYE[1]));
});

test('the hexagon ABCDEF is convex with perimeter 23.96, six vertices, six sides and nine diagonals', () => {
  const hex = Object.values(P.HEX);
  assert.equal(hex.length, 6);
  assert.ok(P.isConvex(hex) && P.isSimple(hex));
  assert.ok(Math.abs(P.perimeter(hex) - 23.96) < 0.01);
  assert.equal(P.diagonalsTotal(6), 9);
  // count the pairs of non-neighbors directly
  let d = 0;
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (j - i !== 1 && !(i === 0 && j === 5)) d++;
  assert.equal(d, 9);
  for (const [p, q] of P.sidesOf(hex)) assert.ok(!P.lineCuts(hex, p, q), 'a convex polygon stays on one side of each side line');
});

test('diagonals and triangles from one vertex: pentagon 2 and 3, hexagon 3 and 4, octagon 5 and 6, n-gon n-3 and n-2', () => {
  assert.deepEqual([5, 6, 8].map(P.diagonalsFrom), [2, 3, 5]);
  assert.deepEqual([5, 6, 8].map(P.trianglesFrom), [3, 4, 6]);
  assert.equal(P.diagonalsFrom(33), 30);
  assert.equal(P.trianglesFrom(33), 31);
  // the tempting n - 1 counts the two neighbors and the vertex's own side
  for (const n of [5, 6, 8, 33]) assert.equal(P.diagonalsFrom(n), (n - 1) - 2);
});

test('four points with K inside the triangle MON make exactly three different quadrilaterals, each dented at K', () => {
  const { M, O, N, K } = P.FOUR;
  // K is strictly inside triangle MON
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const signs = [cr(M, O, K), cr(O, N, K), cr(N, M, K)];
  assert.ok(signs.every((x) => x > 0) || signs.every((x) => x < 0));
  // every cyclic order of the four points, up to rotation and reflection
  const perms = [];
  const letters = ['M', 'O', 'N', 'K'];
  const go = (rest, acc) => { if (!rest.length) { perms.push(acc.join('')); return; } rest.forEach((c, i) => go(rest.filter((_, j) => j !== i), [...acc, c])); };
  go(letters, []);
  const key = (w) => { const sides = [...w].map((c, i) => [c, w[(i + 1) % 4]].sort().join('')); return sides.sort().join('-'); };
  const distinct = new Map();
  for (const w of perms) distinct.set(key(w), w);
  assert.equal(distinct.size, 3, 'three different sets of four sides');
  for (const w of distinct.values()) assert.ok(P.isSimple(P.quad(w)), `${w} is a polygon`);
  assert.deepEqual([...P.QUADS].map(key).sort(), [...distinct.keys()].sort(), 'the three drawn are exactly those');
  for (const w of P.QUADS) assert.ok(!P.isConvex(P.quad(w)), `${w} is dented`);
  // K sits between a different pair of outer points in each
  const between = P.QUADS.map((w) => { const i = w.indexOf('K'); return [w[(i + 3) % 4], w[(i + 1) % 4]].sort().join(''); }).sort();
  assert.deepEqual(between, ['MN', 'MO', 'NO']);
});

test('the pentagon is a polygon and the star on the same five points is not: its sides cross at five points', () => {
  const ring = P.regular(5, 3.5);
  assert.deepEqual(ring[0].map((v) => Math.round(v * 1000) / 1000), [0, 3.5], 'first vertex straight up');
  assert.ok(P.isSimple(ring) && P.isConvex(ring));
  assert.equal(P.crossings(ring).length, 0);
  const star = P.STAR_ORDER.map((i) => ring[i]);
  assert.deepEqual(P.STAR_ORDER, [0, 2, 4, 1, 3], 'joined 1, 3, 5, 2, 4');
  assert.ok(!P.isSimple(star));
  const xs = P.crossings(star);
  assert.equal(xs.length, 5);
  // none of the crossings is one of the five points
  for (const x of xs) for (const p of ring) assert.ok(Math.hypot(x[0] - p[0], x[1] - p[1]) > 0.5);
});

test('convex and concave: the dented quadrilateral has side lines that cut through it', () => {
  const m = P.quad('MONK');
  const cuts = P.sidesOf(m).map(([p, q]) => P.lineCuts(m, p, q));
  assert.deepEqual(cuts, [false, false, true, true]); // NK and KM
  // the rabbit-duck side that the lesson extends cuts the figure
  assert.ok(P.lineCuts(P.RABBIT_DUCK, P.RABBIT_DUCK[6], P.RABBIT_DUCK[7]));
});

test('perimeter is the sum of the sides: a square of side a has 4a', () => {
  for (const a of [1, 3, 3.6]) assert.ok(Math.abs(P.perimeter([[0, 0], [a, 0], [a, a], [0, a]]) - 4 * a) < 1e-9);
  const hex = Object.values(P.HEX);
  const sum = P.sidesOf(hex).reduce((s, [p, q]) => s + Math.hypot(p[0] - q[0], p[1] - q[1]), 0);
  assert.ok(Math.abs(sum - P.perimeter(hex)) < 1e-9);
});

test('names by number of sides', () => {
  assert.deepEqual(P.NAMES, { 3: 'triangle', 4: 'quadrilateral', 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 10: 'decagon', 12: 'dodecagon' });
});

test('G.segmentsCross sees the star but not the pentagon (the shared helper this lesson leans on)', () => {
  const ring = P.regular(5, 1);
  assert.ok(G.segmentsCross(ring[0], ring[2], ring[1], ring[3]));
  assert.ok(!G.segmentsCross(ring[0], ring[1], ring[1], ring[2]));
});
