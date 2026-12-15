// The lesson's own numbers, checked in Node: the mowed field and its four strips, the polynomials the lesson adds, subtracts,
// multiplies and factors, the area pictures and the tiles (each fits its rectangle exactly), the corner cut, and the world boxes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const W = FIG.W, P = FIG.poly;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const XS = [-3.1, -1, 0, 0.5, 1.7, 2.5, 4];
const same = (f, g) => XS.every((x) => near(f(x), g(x), 1e-7));
const inside = (b, box) => b[0] >= box[0] && b[1] >= box[1] && b[2] <= box[2] && b[3] <= box[3];

test('the field: 50² − 40² = (50 − 40)(50 + 40) = 900 = four 5 × 45 strips; four 5 × 50 strips would be 1000', () => {
  const { side: s, strip: w } = FIG.field;
  assert.deepEqual([s, w], [50, 5]);
  assert.equal(FIG.mowed(), 900);
  assert.equal(s * s - (s - 2 * w) ** 2, (s - (s - 2 * w)) * (s + (s - 2 * w)));
  assert.equal(10 * 90, 900);
  assert.equal(4 * w * (s - w), 900);
  assert.equal(FIG.tempting(), 1000);
  assert.equal(FIG.tempting() - 4 * w * w, 900, 'the four corners counted twice');
  const pins = FIG.pinwheel();
  assert.equal(pins.length, 4);
  for (const b of pins) assert.equal(FIG.area(b), 225);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!FIG.overlap(pins[i], pins[j]), `pieces ${i} and ${j} overlap`);
  for (const b of pins) assert.ok(!FIG.overlap(b, FIG.inner()), 'a piece runs into the inner square');
  assert.equal(pins.reduce((a, b) => a + FIG.area(b), 0) + FIG.area(FIG.inner()), s * s);
  for (const c of FIG.corners()) assert.equal(FIG.area(c), 25);
  for (let i = 0; i < 4; i++) assert.ok(inside(FIG.shift(pins[i], ...FIG.pinOut[i]), W.field));
  for (const l of FIG.pinLabel()) assert.ok(l[0] > w && l[0] < s - w && l[1] > w && l[1] < s - w, 'a label sits in the inner square');
});

test('the mower runs once round the strip and stays inside it; the strip fills behind it', () => {
  const { side: s, strip: w } = FIG.field;
  for (let p = 0; p <= 4; p += 0.05) {
    const { p: c } = FIG.mowerAt(p);
    const inStrip = c[0] <= w || c[0] >= s - w || c[1] <= w || c[1] >= s - w;
    assert.ok(inStrip && c[0] >= 0 && c[0] <= s && c[1] >= 0 && c[1] <= s, `p = ${p}`);
  }
  const full = FIG.strip(4);
  assert.equal(full.reduce((a, b) => a + FIG.area(b), 0), 900, 'the mowed pieces cover the strip once');
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!FIG.overlap(full[i], full[j]));
  assert.equal(FIG.strip(0).length, 0);
  assert.equal(FIG.mower(1.5).box.length, 4);
});

test('the polynomials: the sum, the difference and the degree', () => {
  const { first, second } = FIG.P;
  assert.deepEqual(P.add(first, second), [1, 2, 3, 3], 'x³ + 4x² − 3x + 1 + 2x³ − x² + 5x = 3x³ + 3x² + 2x + 1');
  assert.deepEqual(P.add(first, P.neg(second)), [1, -8, 5, -1], 'the difference is −x³ + 5x² − 8x + 1');
  assert.notDeepEqual(P.add(first, P.neg(second)), [1, 2, 3, -1], 'flipping only the first sign gives the wrong −x³ + 3x² + 2x + 1');
  const q = [9, 2, 3, 0, 0, -1]; // 9 + 2x + 3x² − x⁵
  assert.equal(P.trim(q).length - 1, 5);
  assert.equal(q.filter((c) => c !== 0).length, 4, 'four terms, not the degree');
});

test('the products: (2x + 3)(x + 4), (2x + 5)², (x + 3)(x − 3), and the wrong boxes', () => {
  assert.deepEqual(P.mul([3, 2], [4, 1]), [12, 11, 2]);
  assert.ok(same(FIG.prod, FIG.expd));
  assert.ok(!same(FIG.prod, (x) => 2 * x * x + 12));
  assert.ok(!same(FIG.prod, (x) => 2 * x * x + 7 * x + 12));
  assert.deepEqual(P.mul([5, 2], [5, 2]), [25, 20, 4]);
  assert.deepEqual(P.mul([-5, 2], [-5, 2]), [25, -20, 4]);
  assert.deepEqual(P.mul([3, 1], [-3, 1]), [-9, 0, 1]);
  // the picture of (2x + 3)(x + 4) at x = 2.5: the tiles are the four products
  const { x, across, up, tiles } = FIG.product;
  assert.deepEqual([across[0].len, across[1].len, up[0].len, up[1].len], [2 * x, 3, x, 4]);
  assert.deepEqual(tiles, [['2x^2', '8x'], ['3x', '12']]);
  assert.equal(across[0].len * up[0].len + across[0].len * up[1].len + across[1].len * up[0].len + across[1].len * up[1].len, FIG.expd(x));
  const sq = FIG.square;
  assert.equal((sq.across[0].len + sq.across[1].len) ** 2, 4 * sq.x ** 2 + 20 * sq.x + 25);
  assert.equal(sq.across[0].len, 2 * sq.x);
});

test('the explore: every slider value gives the same area both ways, and the rectangle fits its box at x = 4', () => {
  const { x0, x1, snap, start, y, need } = FIG.slider;
  assert.deepEqual([x0, x1, start, need], [0.5, 4, 2.5, 3]);
  for (let v = x0; v <= x1 + 1e-9; v += snap) assert.ok(near(FIG.prod(v), FIG.expd(v), 1e-9), `x = ${v}`);
  assert.ok(near(FIG.prod(2.5), 52) && near(FIG.prod(2), 42) && near(FIG.prod(1), 25) && near(FIG.prod(3.5), 75));
  assert.ok(inside([0, y, 2 * x1 + 3, x1 + 4], W.anyx));
});

test('the corner cut: x² − 9 is the L-shape, which turns into an (x + 3)-by-(x − 3) rectangle', () => {
  const c = FIG.cut, { x } = c;
  assert.equal(FIG.area(c.square) - FIG.area(c.corner), x * x - 9);
  assert.equal(FIG.area(c.low) + FIG.area(c.high), x * x - 9);
  assert.deepEqual(c.rect, [0, 0, x + 3, x - 3]);
  assert.equal(FIG.area(c.rect), (x + 3) * (x - 3));
  assert.ok(!FIG.overlap(c.low, c.highTo));
  const end = FIG.slide(c.high, c.highTo, 90, 1);
  const xs = end.map((p) => p[0]), ys = end.map((p) => p[1]);
  assert.ok(near(Math.min(...xs), 7) && near(Math.max(...xs), 10) && near(Math.min(...ys), 0) && near(Math.max(...ys), 4), 'the quarter turn lands on (7, 0)–(10, 4)');
  assert.ok(inside(c.rect, W.cut) && inside(c.square, W.cut));
});

test('the factorings: 5x(x + 3), (x + 3)(x + 5), (2x + 1)(x + 3), (3x − 4)(3x + 4), 3x²(x − 2)(x + 2), (x² + 3)(x + 2), (3x − 4)(2x + 3)', () => {
  assert.deepEqual(P.mul([0, 5], [3, 1]), [0, 15, 5]);
  assert.deepEqual(P.mul([3, 1], [5, 1]), [15, 8, 1]);
  assert.ok(3 * 5 === 15 && 3 + 5 === 8 && 1 + 15 !== 8 && 4 * 4 !== 15);
  assert.deepEqual(P.mul([1, 2], [3, 1]), [3, 7, 2]);
  assert.deepEqual(P.mul([3, 2], [1, 1]), [3, 5, 2], 'the struck candidate gives 5x');
  assert.deepEqual(P.mul([-4, 3], [4, 3]), [-16, 0, 9]);
  assert.deepEqual(P.mul([-4, 3], [-4, 3]), [16, -24, 9]);
  assert.deepEqual(P.mul([-16, 9], [1, 1]), [-16, -7, 9]);
  assert.deepEqual(P.mul(P.mul([0, 0, 3], [-2, 1]), [2, 1]), [0, 0, -12, 0, 3]);
  assert.deepEqual(P.mul([3, 0, 1], [2, 1]), [6, 3, 2, 1]);
  assert.deepEqual(P.mul([-4, 3], [3, 2]), [-12, 1, 6], 'the your turn');
  assert.deepEqual(P.mul([4, 3], [-3, 2]), [-12, -1, 6], 'the tempting answer has middle −x');
  assert.deepEqual(P.mul([-9, 1], [1]), [-9, 1]);
});

test('the tiles: one x², eight strips and fifteen units fill the rectangle (0, 0)–(8, 6) exactly, with no overlaps', () => {
  const T = FIG.tiles, all = [T.big, ...T.strips, ...T.units];
  assert.equal(T.strips.length, 8); assert.equal(T.units.length, 15);
  assert.equal(all.reduce((a, t) => a + FIG.area(t.to), 0), FIG.area(T.rect));
  assert.equal(FIG.area(T.rect), T.x ** 2 + 8 * T.x + 15);
  for (let i = 0; i < all.length; i++) {
    assert.ok(inside(all[i].to, T.rect), `tile ${i} outside`);
    assert.ok(inside(all[i].from, W.tiles), `tile ${i} starts outside the box`);
    assert.ok(near(FIG.area(all[i].from), FIG.area(all[i].to)), `tile ${i} changes size`);
    for (let j = i + 1; j < all.length; j++) {
      assert.ok(!FIG.overlap(all[i].to, all[j].to), `tiles ${i} and ${j} overlap at the end`);
      assert.ok(!FIG.overlap(all[i].from, all[j].from), `tiles ${i} and ${j} overlap at the start`);
    }
  }
  assert.equal(T.strips.filter((s) => s.turn === 90).length, 3, 'three strips lie down (3x)');
  assert.deepEqual(T.across.map((a) => a[1] - a[0]), [T.x, 5]);
  assert.deepEqual(T.up.map((a) => a[1] - a[0]), [3, T.x]);
  assert.ok(inside(T.rect, W.tilesEnd));
});

test('the common factor: two tiles 5x tall, x and 3 across', () => {
  const c = FIG.common;
  assert.equal(c.up[0].len, 5 * c.x);
  assert.equal(c.up[0].len * c.across[0].len + c.up[0].len * c.across[1].len, 5 * c.x ** 2 + 15 * c.x);
  assert.ok(inside([0, 0, c.across[0].len + c.across[1].len, c.up[0].len], W.common));
});
