// The lesson's own numbers (pure, Node): the closet and the skis, the box and its stretch, the cube with edge 5.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const FIG = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

test('the closet and the skis: 1½ inches too long across the side wall, 2 inches to spare along the diagonal', () => {
  assert.deepEqual(FIG.CLOSET.dims, [2, 3, 6]);
  assert.ok(near(FIG.SKI, 82 / 12));
  assert.ok(near(FIG.WALL, Math.sqrt(45)) && near(FIG.WALL, 3 * Math.sqrt(5)));
  assert.equal(FIG.WALL.toFixed(2), '6.71');
  assert.ok(near(FIG.inches(FIG.WALL), 80.4984, 1e-4));          // 6 ft 8½ in
  assert.equal(FIG.tooLong.toFixed(1), '1.5');
  assert.ok(near(FIG.ROOM, 7));
  assert.ok(near(FIG.spare, 2));
  assert.equal(FIG.BACKWALL.toFixed(2), '6.32');                 // 2√10, the back wall (guide only)
  // the hints the problem gives: √5 ≈ 2.24 and √10 ≈ 3.16
  assert.ok(near(FIG.WALL, 3 * 2.2360679775, 1e-9) && near(FIG.BACKWALL, 2 * Math.sqrt(10)));
});

test('the skis\' placements are 6 ft 10 in long; across the wall they run past its top back corner, along the diagonal they stay inside', () => {
  for (const k of ['stand', 'wall', 'diag']) assert.ok(near(dist(...FIG.SKI_AT[k]), FIG.SKI), k);
  const [a, b] = FIG.SKI_AT.wall;
  assert.ok(near(dist(a, FIG.WALL_TOP), FIG.WALL));
  assert.ok(b[1] > 3 && b[2] > 6, 'past the corner');
  const top = FIG.SKI_AT.diag[1];
  assert.ok(top[0] < 2 && top[1] < 3 && top[2] < 6, 'inside');
});

test('the box: diagonals √29 ≈ 5.39 at l, w, h = 4, 3, 2 and √61 ≈ 7.81 at the drag\'s spots; all four equal', () => {
  const { corner, dims } = FIG.BOX;
  assert.deepEqual(dims, [4, 3, 2]);
  assert.equal(FIG.diag(...dims).toFixed(2), '5.39');
  const d2 = [FIG.STRETCH.spots.l6, FIG.STRETCH.w, FIG.STRETCH.spots.h4];
  assert.equal(FIG.diag(...d2).toFixed(2), '7.81');
  for (const d of [dims, d2, [3, 3, 3], [7, 3, 2.5]]) {
    const L = FIG.DIAGS.map(([p, q]) => dist(FIG.vert(corner, d, p), FIG.vert(corner, d, q)));
    for (const x of L) assert.ok(near(x, FIG.diag(...d)));
  }
  // the drag's bounds keep the closet's own sizes (2, 3, 6) out of reach: with w = 3, l and h would have to be 6 and 2
  const { l, h, h0, w } = FIG.STRETCH;
  assert.ok(l[0] === 3 && l[1] === 7 && h[0] === 2.5 && h[1] === 5 && h0 === 2.5 && w === 3);
  assert.ok(h[0] > 2 && l[0] > 2, 'no side of 2 can be reached');
  assert.equal(FIG.diag(FIG.BOX.dims[0], w, h0).toFixed(2), '5.59');
  assert.ok(near(FIG.diag(3, 3, 3), 3 * Math.sqrt(3)));
});

test('opposite vertices and the faces through a vertex', () => {
  assert.deepEqual(['A', 'B', 'C', 'D'].map(FIG.opposite), ['G', 'H', 'E', 'F']);
  assert.deepEqual(FIG.facesAt('A'), ['bottom', 'front', 'left']);
  assert.equal(FIG.EDGE_ORDER.length, 12);
  assert.equal(new Set(FIG.EDGE_ORDER).size, 12);
});

test('your turn: a cube with edge 5 has face diagonal 5√2 ≈ 7.07 and diagonal 5√3 ≈ 8.66', () => {
  assert.equal(FIG.YT.e, 5);
  assert.equal(FIG.ytCH.toFixed(2), '7.07');
  assert.equal(FIG.ytBH.toFixed(2), '8.66');
  assert.ok(near(FIG.ytBH ** 2, 75) && near(25 + FIG.ytCH ** 2, 75));
  const d = [5, 5, 5], c = FIG.YT.corner;
  assert.ok(near(dist(FIG.vert(c, d, 'B'), FIG.vert(c, d, 'H')), FIG.ytBH));
  assert.ok(near(dist(FIG.vert(c, d, 'C'), FIG.vert(c, d, 'H')), FIG.ytCH));
});
