// The lesson's own numbers, checked in Node: the arrow's flight (lands at 10 s, 256 ft at 2 s and 8 s, never 500 ft, top
// 400 ft at 5 s), the arrow's drawing, the box formula solved for h, every equation the lesson solves, and the world boxes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const W = FIG.W;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const inside = (p, b) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];

test('the arrow: h = −16t² + 160t lands at 10 s, is 256 ft up at 2 s and 8 s, tops out at 400 ft at 5 s', () => {
  assert.equal(FIG.h(0), 0);
  assert.equal(FIG.h(10), 0);
  assert.equal(FIG.tLand(), 10);
  assert.equal(FIG.h(2), 256);
  assert.equal(FIG.h(8), 256);
  assert.equal(FIG.h(5), 400);
  assert.equal(FIG.top(), 400);
  assert.equal(FIG.tTop(), 5);
  for (let t = 0; t <= 10; t += 0.01) assert.ok(FIG.h(t) <= 400 + 1e-9);
  assert.deepEqual(FIG.times(256), [2, 8]);
  assert.deepEqual(FIG.times(400), [5]);
  assert.deepEqual(FIG.times(500), []);
  assert.equal(FIG.D(500), -6400);
  assert.equal(FIG.D(400), 0);
  assert.equal(FIG.D(256), 160 * 160 - 4 * 16 * 256);
  assert.equal(25600 / 64, 400);
  // the tempting answers: 160 ft/s for the whole 10 s, and for 5 s
  assert.equal(160 * 10, 1600);
  assert.equal(160 * 5, 800);
});

test('the readout\'s times: two to 0.1 s, one, or none', () => {
  assert.equal(FIG.timesTex(250), '1.9\\text{ s or }8.1\\text{ s}');
  assert.equal(FIG.timesTex(400), '5\\text{ s}');
  assert.match(FIG.timesTex(450), /none/);
  assert.equal(FIG.timesTex(100), '0.7\\text{ s or }9.3\\text{ s}');
});

test('the flight: the arrow rests on the bow, rises, turns over at the top and lands tip first', () => {
  const f0 = FIG.flight(0);
  assert.deepEqual(f0.tip, [-1, 1]);
  assert.deepEqual(f0.d, [0, 1]);
  const top = FIG.flight(5);
  assert.ok(near(top.tip[1], 8));
  assert.ok(near(top.d[0], -1) && near(top.d[1], 0), 'it lies flat at the top, on the right of the ruler');
  const up = FIG.flight(2), down = FIG.flight(8);
  assert.ok(near(up.tip[1], 256 / 50) && near(down.tip[1], 256 / 50));
  assert.deepEqual(up.d, [0, 1]);
  assert.deepEqual(down.d, [0, -1]);
  const end = FIG.flight(10);
  assert.ok(near(end.tip[1], 0));
  const a = FIG.arrow(end.tip, end.d);
  assert.ok(near(a.tail[1], 1), 'it stands on the ground, tail up');
  for (let t = 0; t <= 10; t += 0.1) {
    const { tip, d } = FIG.flight(t);
    assert.ok(near(Math.hypot(d[0], d[1]), 1));
    const s = FIG.arrow(tip, d);
    assert.ok(near(Math.hypot(s.tail[0] - tip[0], s.tail[1] - tip[1]), 1), 'one unit long');
    assert.ok(s.tail[1] >= -1e-9 && tip[1] >= -1e-9, `above the ground at t = ${t}`);
    assert.ok(inside(tip, W.sky) && inside(s.tail, W.sky));
  }
  assert.equal(FIG.arrow([0, 0], [0, 1]).head.length, 3);
});

test('the sky: the ruler runs 0–500 ft, the bow sits at its foot, and the boxes hold what they frame', () => {
  const { ruler, sky } = FIG;
  assert.deepEqual([ruler.y0, ruler.y1], [0, 10]);
  assert.deepEqual(sky.labels.map((l) => l.ft), [100, 200, 300, 400, 500]);
  assert.equal(sky.ticks.length, 11);
  for (const p of [...sky.bow.limb, ...sky.bow.string, ...sky.ground]) assert.ok(inside(p, W.arrow), 'the bow and ground show in the hook');
  assert.ok(FIG.h(1) / 50 > W.arrow[3], 'the arrow leaves the hook\'s frame within a second');
  assert.ok(W.arrow[3] * 50 < 400, 'the hook does not show the top');
  for (const b of [W.land, W.sky]) assert.ok(inside([0, sky.timeY], b) && inside([10, sky.timeY], b), 'the time line fits');
  assert.ok(inside([-1, 10], W.sky) && inside([-1, 0], W.sky));
  assert.ok(sky.ghosts.up > ruler.x && sky.ghosts.down > sky.ghosts.up, 'the ghosts stand right of the ruler');
});

test('the box: solving A = 2lw + 2wh + 2lh for h gives h = (A − 2lw)/(2w + 2l)', () => {
  for (const [l, w, h] of [[5, 2, 3], [1.5, 4, 0.7], [10, 10, 10]]) assert.ok(near(FIG.solveH(FIG.surface(l, w, h), l, w), h, 1e-9));
  const pts = [...FIG.box.front, ...FIG.box.seen.flat(), ...FIG.box.hidden.flat()];
  for (const p of pts) assert.ok(inside(p, W.box));
});

test('the completing-the-square picture: x² + 10x + 25 = (x + 5)², the corner 5 by 5', () => {
  const S = FIG.square, x = S.x;
  const side = S.across.reduce((a, p) => a + p.len, 0);
  assert.equal(side, x + 5);
  assert.equal(x * x + 10 * x + 25, side * side);
  assert.deepEqual(S.tiles, [['x^2', '5x'], ['5x', '25']]);
  assert.equal((S.corner[2] - S.corner[0]) * (S.corner[3] - S.corner[1]), 25);
  assert.ok(inside([0, 0], W.area) && inside([side, side], W.area));
});

test('every equation the lesson solves has the solutions it shows', () => {
  assert.equal(3 * 5 + 5, 20);
  assert.equal(5 * 5 - 7, 18); assert.equal(2 * 5 + 8, 18);
  assert.ok(near((15) / 3, 5));
  assert.deepEqual(FIG.solve(1, 2, -15), [-5, 3]);
  assert.deepEqual(FIG.solve(-16, 160, 0), [0, 10]);
  const sq = FIG.solve(1, -4, 1); // (x − 2)² = 3
  assert.ok(near(sq[0], 2 - Math.sqrt(3)) && near(sq[1], 2 + Math.sqrt(3)));
  const c = FIG.solve(1, 10, 18);
  assert.ok(near(c[0], -5 - Math.sqrt(7)) && near(c[1], -5 + Math.sqrt(7)));
  assert.equal(Math.round(c[1] * 100) / 100, -2.35); assert.equal(Math.round(c[0] * 100) / 100, -7.65);
  const f = FIG.solve(2, -3, -4);
  assert.ok(near(f[1], (3 + Math.sqrt(41)) / 4) && near(f[0], (3 - Math.sqrt(41)) / 4));
  assert.equal(Math.round(f[1] * 100) / 100, 2.35); assert.equal(Math.round(f[0] * 100) / 100, -0.85);
  assert.equal((-3) ** 2 - 4 * 2 * -4, 41);
  assert.equal(FIG.disc(9, 12, 4), 0); assert.deepEqual(FIG.solve(9, 12, 4).map((v) => Math.round(v * 1e9) / 1e9), [-2 / 3].map((v) => Math.round(v * 1e9) / 1e9));
  assert.equal(FIG.disc(1, -3, 1), 5); assert.equal(FIG.solve(1, -3, 1).length, 2);
  assert.equal(FIG.disc(1, 2, 5), -16); assert.equal(FIG.solve(1, 2, 5).length, 0);
  assert.equal(FIG.disc(1, -6, 13), -16); assert.equal(36 - 52, -16);
  assert.deepEqual(FIG.solve(1, -10, 16), [2, 8]);
  assert.deepEqual(FIG.solve(1, 10, 25), [-5]);
});

test('the false solutions: −3 for the fractions, −2 and −1 for the roots; the true ones check', () => {
  assert.deepEqual(FIG.solve(1, 2, -3), [-3, 1]);
  assert.ok(near(FIG.fracL(1), -0.75) && near(FIG.fracR(1), -0.75));
  assert.ok(Number.isNaN(FIG.fracL(-3)) && Number.isNaN(FIG.fracR(-3)));
  assert.equal(6 / (1 - 9), -0.75);
  assert.deepEqual(FIG.solve(1, -1, -6), [-2, 3]);
  assert.ok(FIG.radical(3)); assert.ok(!FIG.radical(-2)); assert.equal((-2) ** 2, -2 + 6);
  assert.deepEqual(FIG.solve(1, -3, -4), [-1, 4]);
  assert.ok(FIG.yourTurn(4)); assert.ok(!FIG.yourTurn(-1));
  assert.equal((-1 - 1) ** 2, -1 + 5);
  // quadratic type: W² − 13W + 36 = 0 gives W = 4 or 9, so x = ±2 or ±3
  assert.deepEqual(FIG.solve(1, -13, 36), [4, 9]);
  for (const x of [-3, -2, 2, 3]) assert.equal(x ** 4 - 13 * x ** 2 + 36, 0);
  // |2x − 3| = 5
  for (const x of [4, -1]) assert.equal(Math.abs(2 * x - 3), 5);
});
