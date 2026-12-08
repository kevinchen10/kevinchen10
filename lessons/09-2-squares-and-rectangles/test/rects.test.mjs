import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../src/rects.js');
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

test('the court: 28 by 15 yards, 420 square yards, perimeter 86; in feet 84 by 45, 3,780 square feet = 420 · 9', () => {
  const c = R.court();
  assert.equal(R.COURT.W, 28); assert.equal(R.COURT.H, 15);
  const b = R.box(c.outline);
  assert.deepEqual(b, [-14, -7.5, 14, 7.5]);
  assert.equal(R.COURT_AREA, 420);
  assert.equal(R.COURT_PERIM, 86);
  assert.equal(28 + 15, 43);
  assert.deepEqual(R.FEET, { W: 84, H: 45 });
  assert.equal(R.SQFT, 3780);
  assert.equal(R.COURT_AREA * 9, R.SQFT);
  assert.notEqual(R.COURT_AREA * 3, R.SQFT); // the tempting 1,260
  assert.equal(R.COURT_AREA * 3, 1260);
  // the square yard sits in the court's corner, 1 by 1
  assert.deepEqual(R.YARD[0], c.outline[0]);
  assert.ok(near(R.YARD[2][0] - R.YARD[0][0], 1) && near(R.YARD[2][1] - R.YARD[0][1], 1));
});

test('counting: 3 · 3 = 9, the 8-by-5 holds 40 (perimeter 26), the 7.5 square 49 + 14 halves + 1 quarter = 56.25', () => {
  assert.equal(R.pieces(3).total, 9);
  const s = R.SMALL, w = s[1][0] - s[0][0], h = s[3][1] - s[0][1];
  assert.equal(w, 8); assert.equal(h, 5);
  assert.equal(R.area(w, h), 40); assert.equal(R.perimeter(w, h), 26);
  const p = R.pieces(7.5);
  assert.deepEqual(p, { whole: 49, half: 14, quarter: 1, total: 56.25 });
  assert.equal(p.whole + p.half / 2 + p.quarter / 4, 7.5 * 7.5);
  assert.equal(R.pieces(5).total, 25);
});

test('the √6 square: 4 whole squares and strips about 0.45 wide; its area is 6', () => {
  const r = R.ROOT6, st = R.root6Strips();
  assert.ok(near((2 * r.half / r.k) ** 2, 6));
  assert.ok(near(st.width, Math.sqrt(6) - 2));
  assert.ok(st.width > 0.44 && st.width < 0.46);
  const a = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  const whole = 4 * r.k * r.k;
  assert.ok(near((whole + a(st.right) + a(st.top) + a(st.corner)) / (r.k * r.k), 6));
});

test('drag-rect: whole-number sizes from the fixed corner; the start is 8 by 5', () => {
  assert.deepEqual(R.dragSize(R.DRAG.P0), { b: 8, h: 5 });
  assert.deepEqual(R.dragSize([-1, -0.5]), { b: 5, h: 3 });
  assert.deepEqual(R.dragSize([4, 2.5]), { b: 10, h: 6 });
  assert.deepEqual(R.dragSize([0, 3.5]), { b: 6, h: 7 });
  const [x0, y0, x1, y1] = R.DRAG.bounds;
  assert.deepEqual(R.dragSize([x0, y0]), { b: 1, h: 1 });
  assert.deepEqual(R.dragSize([x1, y1]), { b: 12, h: 7 });
});

test('perimeter 20 and altitude 4: 2b + 8 = 20 gives b = 6 and area 24; along b + h = 10 the square wins with 25', () => {
  const h = 4, b = (20 - 2 * h) / 2;
  assert.equal(b, 6); assert.equal(R.area(b, h), 24); assert.equal(R.perimeter(b, h), 20);
  assert.deepEqual(R.perSize(R.PER.P0), { b: 6, h: 4 });
  // every snapped corner keeps the perimeter at 20, with b in [1, 9] in steps of 0.5
  for (const q of [[-9, 9], [0, 2], [0.2, 1.7], [3, -1], [9, -9], [1.3, 0.9], [-2, 6]]) {
    const z = R.perSize(R.perSnap(q));
    assert.ok(near(R.perimeter(z.b, z.h), 20), `perimeter at ${q}`);
    assert.ok(z.b >= 1 && z.b <= 9 && near(z.b * 2, Math.round(z.b * 2)), `b at ${q}`);
  }
  assert.deepEqual(R.perSize(R.perSnap([0, 2])), { b: 5, h: 5 });
  assert.deepEqual(R.perSize(R.perSnap([3, -1])), { b: 8, h: 2 });
  let best = 0, at = 0;
  for (let b2 = 2; b2 <= 18; b2++) { const bb = b2 / 2, a = R.area(bb, 10 - bb); if (a > best) { best = a; at = bb; } }
  assert.equal(best, 25); assert.equal(at, 5);
  assert.deepEqual(R.GHOSTS.map((g) => g.b * g.h), [24, 16, 25]);
  for (const g of R.GHOSTS) assert.equal(R.perimeter(g.b, g.h), 20);
});

test('the boxing ring: 400 square feet, side 20 feet (not 100 or 200)', () => {
  assert.equal(R.RING.side ** 2, R.RING.area);
  assert.equal(Math.sqrt(400), 20);
  assert.notEqual(400 / 4, 20); assert.notEqual(400 / 2, 20);
  const P = R.RING.pts;
  assert.ok(near((P[1][0] - P[0][0]) / R.RING.k, 20));
});

test('the teaser: the two halves of the rectangle each hold half its area', () => {
  const a = (P) => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  assert.ok(near(a(R.SAIL.low), a(R.SAIL.rect) / 2));
  assert.ok(near(a(R.SAIL.high), a(R.SAIL.rect) / 2));
});
