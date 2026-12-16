// The lesson's own numbers, checked in Node: the city of the hook (the café, the two homes, the twelve corners 5 blocks away),
// distances and midpoints, the points and tables of the graphs, the circles and their completed squares, the symmetry tests,
// the teaser's pool, and the world boxes (each holds what the lesson draws in it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const W = FIG.W, C = FIG.city;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const inside = (p, b, m = 0) => p[0] >= b[0] + m && p[0] <= b[2] - m && p[1] >= b[1] + m && p[1] <= b[3] - m;
const key = (p) => p.join(',');

test('the city: the café at 6th & 6th; Mia (2, 3) and Leo (10, 9) are each 5 blocks away in a straight line, 7 walking; the café is their midpoint', () => {
  assert.deepEqual([C.cafe, C.mia, C.leo], [[6, 6], [2, 3], [10, 9]]);
  assert.equal(FIG.dist(C.mia, C.cafe), 5);
  assert.equal(FIG.dist(C.leo, C.cafe), 5);
  assert.equal(FIG.walk(C.mia, C.cafe), 7);
  assert.deepEqual(FIG.mid(C.mia, C.leo), C.cafe);
  assert.equal(FIG.dist(C.mia, C.leo), 10, 'the café sits on the segment, halfway');
});

test('exactly twelve street corners are 5 blocks from the café: 4 straight along the streets, 8 with gaps 3 and 4', () => {
  const all = FIG.corners5();
  assert.equal(all.length, 12);
  assert.equal(new Set(all.map(key)).size, 12);
  for (const p of all) {
    assert.ok(Number.isInteger(p[0]) && Number.isInteger(p[1]));
    assert.ok(p[0] >= C.lo && p[0] <= C.hi && p[1] >= C.lo && p[1] <= C.hi, `${p} is in the city`);
    assert.equal(FIG.dist2(p, C.cafe), 25);
  }
  // no other corner of the city is 5 away
  let n = 0;
  for (let x = C.lo; x <= C.hi; x++) for (let y = C.lo; y <= C.hi; y++) if (FIG.dist2([x, y], C.cafe) === 25) n++;
  assert.equal(n, 12);
  assert.equal(FIG.straight().length, 4);
  assert.ok(FIG.straight().every((p) => p[0] === 6 || p[1] === 6));
  assert.deepEqual(all.slice(0, 4).map(key), FIG.straight().map(key), 'the four straight corners come first');
  assert.ok(all.some((p) => key(p) === key(C.mia)) && all.some((p) => key(p) === key(C.leo)));
  // the sums that make 25: 0 + 25, 25 + 0, 9 + 16, 16 + 9
  const sums = new Set(all.map((p) => `${(p[0] - 6) ** 2}+${(p[1] - 6) ** 2}`));
  assert.deepEqual([...sums].sort(), ['0+25', '16+9', '25+0', '9+16']);
  // the explore's checker path: (8, 7) is not 5 away; (11, 6), (6, 11) and (9, 10) are
  assert.notEqual(FIG.dist2([8, 7], C.cafe), 25);
  for (const p of [[11, 6], [6, 11], [9, 10]]) assert.equal(FIG.dist2(p, C.cafe), 25);
});

test('the readout\'s distance: exact when a² + b² is a perfect square, else a root and its decimal', () => {
  assert.equal(FIG.distTex(3, 4), '\\sqrt{25} = 5');
  assert.equal(FIG.distTex(5, 0), '\\sqrt{25} = 5');
  assert.equal(FIG.distTex(2, 1), '\\sqrt{5} \\approx 2.24');
  assert.equal(FIG.distTex(0, 0), '0');
  assert.equal(FIG.distTex(1, 1), '\\sqrt{2} \\approx 1.41');
});

test('which is closer to A(4, 3): P(−1, 1) at √29 or Q(7, 8) at √34', () => {
  const { A, P, Q } = FIG.closer;
  assert.equal(FIG.dist2(P, A), 29);
  assert.equal(FIG.dist2(Q, A), 34);
  assert.deepEqual([Math.abs(A[0] - P[0]), Math.abs(A[1] - P[1])], [5, 2]);
  assert.deepEqual([Math.abs(A[0] - Q[0]), Math.abs(A[1] - Q[1])], [3, 5]);
  assert.ok(near(Math.round(Math.sqrt(29) * 100) / 100, 5.39) && near(Math.round(Math.sqrt(34) * 100) / 100, 5.83));
});

test('graphs: (2, 1) is on y = x² − 3 and (1, 2), (−2, −7) are not; the tables; the intercepts ±√3 and −3', () => {
  const on = (p) => near(FIG.par(p[0]), p[1]);
  assert.ok(on([2, 1]) && on([-2, 1]));
  assert.ok(!on([1, 2]) && !on([-2, -7]));
  assert.deepEqual(FIG.parRows, [[-3, 6], [-2, 1], [-1, -2], [0, -3], [1, -2], [2, 1], [3, 6]]);
  for (const [x, y] of FIG.parRows) assert.equal(FIG.par(x), y);
  assert.deepEqual(FIG.lineRows, [[-1, -5], [0, -2], [1, 1], [2, 4], [3, 7]]);
  for (const [x, y] of FIG.lineRows) assert.equal(3 * x - y, 2, 'on 3x − y = 2');
  assert.ok(near(FIG.par(Math.sqrt(3)), 0) && near(FIG.par(-Math.sqrt(3)), 0));
  assert.equal(FIG.par(0), -3);
  assert.equal(3 ** 2 - 3, 6, 'x = 3 gives 6, not 0');
});

test('circles: (x − 3)² + (y + 2)² = 16 expands to x² + y² − 6x + 4y − 3 = 0; completing the squares finds each hidden center', () => {
  assert.deepEqual(FIG.expand(3, -2, 16), { a: -6, b: 4, c: -3 });
  assert.deepEqual(FIG.complete(-6, 4, -3), { h: 3, k: -2, r2: 16 });
  assert.deepEqual(FIG.complete(8, -2, 8), { h: -4, k: 1, r2: 9 });
  assert.deepEqual(FIG.complete(4, -10, -7), { h: -2, k: 5, r2: 36 }, 'the your turn: x² + y² + 4x − 10y = 7');
  assert.equal(7 + 4 + 25, 36);
  assert.equal((8 / 2) ** 2, 16, 'half of 8, squared');
  assert.equal(4 * 4, 16, 'the missing corner of the area picture');
  // the four points 4 from (3, −2)
  for (const p of [[7, -2], [-1, -2], [3, 2], [3, -6]]) assert.equal(FIG.dist2(p, [3, -2]), 16);
  // the diameter from P(1, 7) to Q(5, −1): center (3, 3), r² = 20, and both ends on the circle
  const { P, Q } = FIG.diam;
  assert.deepEqual(FIG.mid(P, Q), [3, 3]);
  assert.equal(FIG.dist2([3, 3], P), 20);
  assert.equal(FIG.dist2([3, 3], Q), 20);
  assert.deepEqual([Math.abs(3 - P[0]), Math.abs(3 - P[1])], [2, 4]);
  // the city's circle holds the twelve corners
  for (const p of FIG.corners5()) assert.equal((p[0] - 6) ** 2 + (p[1] - 6) ** 2, 25);
});

test('symmetry: x² − 3 is even, x = y² − 2 is symmetric about the x-axis, x³ − 4x is odd', () => {
  for (const x of [-2.5, -1, 0.3, 1.7, 3]) {
    assert.ok(near(FIG.par(-x), FIG.par(x)));
    assert.ok(near(FIG.cubic(-x), -FIG.cubic(x)));
  }
  for (const [x, y] of FIG.symPts) { assert.equal(x, y * y - 2); assert.equal(x, (-y) * (-y) - 2); }
  assert.deepEqual(FIG.symPts, [[-2, 0], [-1, 1], [2, 2], [7, 3]]);
  assert.equal(FIG.rt(FIG.symPts[3][0] + 2), 3, 'the upper half y = √(x + 2)');
  assert.equal(FIG.cubic(1), -3);
  assert.equal(FIG.cubic(-1), 3);
  assert.equal(FIG.cubic(2), 0);
  assert.equal(FIG.cubic(-2), 0);
});

test('the teaser\'s pool fills steadily: 3 ft at 2 h, 6 ft at 6 h (1.5 ft at the start)', () => {
  assert.equal(FIG.depth(2), 3);
  assert.equal(FIG.depth(6), 6);
  assert.equal(FIG.depth(0), 1.5);
  assert.ok(FIG.depth(6) < FIG.pool.h);
});

test('the glyphs: a cup and a house sit on their corner, inside a block', () => {
  const cup = FIG.cup(C.cafe), house = FIG.house(C.mia);
  assert.ok(cup.body.length >= 4 && house.length === 5);
  for (const p of cup.body) assert.ok(Math.abs(p[0] - 6) <= 0.4 && Math.abs(p[1] - 6) <= 0.4);
  for (const p of house) assert.ok(Math.abs(p[0] - 2) <= 0.4 && Math.abs(p[1] - 3) <= 0.45);
});

test('every world box holds what the lesson draws in it', () => {
  for (const p of [C.cafe, C.mia, C.leo, [C.lo, C.lo], [C.hi, C.hi], [0.1, -0.1]]) assert.ok(inside(p, W.city), `city ${p}`);
  for (const p of [[2, 3], [4, 5], [-4, 5], [-4, -4], [4, -4]]) assert.ok(inside(p, W.plane, 0.5), `plane ${p}`);
  assert.ok(inside([-3, 2], W.addr, 1));
  assert.ok(inside([3.5, 3], W.regions) && inside([-4.5, -0.5], W.regions));
  for (const p of [C.mia, C.cafe]) assert.ok(inside(p, W.dist, 0.5));
  for (const p of Object.values(FIG.closer)) assert.ok(inside(p, W.closer, 0.5));
  for (const p of [C.mia, C.leo, C.cafe]) assert.ok(inside(p, W.mid, 0) && inside(p, [0.5, 0.5, 11.5, 10.5]));
  for (const p of [[2, 1], [1, 2], [0, -3], [Math.sqrt(3), 0], ...FIG.parRows.filter((r) => Math.abs(r[0]) <= 3 && r[1] <= 6)]) assert.ok(inside(p, W.par), `par ${p}`);
  for (const p of FIG.lineRows) assert.ok(inside(p, W.line, 0.5), `line ${p}`);
  for (const p of [[7, -2], [-1, -2], [3, 2], [3, -6]]) assert.ok(inside(p, W.circ, 0.4), `circle ${p}`);
  const r20 = Math.sqrt(20);
  for (const p of [[3 - r20, 3], [3 + r20, 3], [3, 3 - r20], [3, 3 + r20], FIG.diam.P, FIG.diam.Q]) assert.ok(inside(p, W.diam, 0.3), `diameter ${p}`);
  for (const p of [[-7, 1], [-1, 1], [-4, 4], [-4, -2]]) assert.ok(inside(p, W.comp, 0.3), `complete ${p}`);
  for (const p of [...FIG.symPts, ...FIG.symPts.map(([x, y]) => [x, -y])]) assert.ok(inside(p, W.sym, 0.3), `sym ${p}`);
  for (const p of [[1, -3], [-1, 3], [2, 0], [-2, 0]]) assert.ok(inside(p, W.origin, 1));
  for (const p of [[-8, 5], [4, 5], [-2, 11], [-2, -1]]) assert.ok(inside(p, W.yt, 0.3), `your-turn-why ${p}`);
  assert.ok(inside([0, 0], W.area) && inside([9, 9], W.area));
  assert.ok(inside([0, 0], W.pool) && inside([16, 8], W.pool));
});

test('the phone boxes (FIG.WN) are narrower, keep the height, and still hold what the lesson draws', () => {
  const N = FIG.WN;
  for (const [k, b] of Object.entries(N)) {
    assert.ok(b[2] - b[0] <= W[k][2] - W[k][0], `${k} is no wider`);
    assert.ok(b[1] <= W[k][1] && b[3] >= W[k][3], `${k} keeps the height`);
    assert.ok((b[2] - b[0]) * 16 <= 212, `${k}: 16 px per unit in about 212 px`);
  }
  for (const p of [[2, 3], [4, 5], [-4, 5], [-4, -4], [4, -4]]) assert.ok(inside(p, N.plane, 0.5), `plane ${p}`);
  assert.ok(inside([-3, 2], N.addr, 1));
  for (const p of Object.values(FIG.closer)) assert.ok(inside(p, N.closer, 0.5));
  for (const p of [[-8, 5], [4, 5], [-2, 11], [-2, -1]]) assert.ok(inside(p, N.yt, 0.3), `your-turn-why ${p}`);
  assert.ok(FIG.pool.wNarrow < FIG.pool.w && FIG.depth(6) < FIG.pool.h);
  assert.ok(inside([-1.6, 9.4], N.pool) && inside([FIG.pool.wNarrow + 1.5, FIG.pool.h], N.pool));
});
