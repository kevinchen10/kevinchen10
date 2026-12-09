// The lesson's own numbers (pure, Node): the column's counts, R and ℓ, the pattern's areas, the fewest faces.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const FIG = createRequire(import.meta.url)('../src/figures.js');
const CH15 = createRequire(import.meta.url)('../../shared/src/ch15.js');
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('a prism with n-sided bases: n + 2 faces, 3n edges, 2n vertices; the column has 18 edges; the fewest faces is 5', () => {
  assert.deepEqual(FIG.count(6), { faces: 8, edges: 18, vertices: 12, lateral: 6 });
  assert.equal(FIG.COL_EDGES.length, 18);
  assert.equal(new Set(FIG.COL_EDGES.map(([a, b]) => [Math.min(a, b), Math.max(a, b)].join('-'))).size, 18);
  assert.deepEqual(FIG.count(3), { faces: 5, edges: 9, vertices: 6, lateral: 3 });
  assert.equal(FIG.COLUMNS.filter((c) => c.h > FIG.COL.h - 1e-9).length, 1, 'the column we study is the tallest');
});

test('R is a pentagon of area about 6.09 in plane A; ℓ misses it at every lean the drag allows', () => {
  assert.equal(FIG.RC.R.length, 5);
  assert.ok(FIG.RC.R.every((p) => p[2] === 0));
  assert.equal(FIG.areaR.toFixed(2), '6.09');
  assert.ok(near(FIG.areaR, CH15.polyArea(FIG.RC.R)));
  assert.ok(!FIG.insidePoly(FIG.RC.R, FIG.RC.L0), 'ℓ crosses plane A outside R');
  // between the planes ℓ stays clear of the prism's corner column over R: it rises from L0, to the right of R
  for (let k = 0; k < 16; k++) {
    const a = 2 * Math.cos(k * Math.PI / 8), b = 2 * Math.sin(k * Math.PI / 8), v = FIG.vecOf([a, b]);
    assert.ok(v[2] === FIG.RC.H);
  }
  assert.ok(FIG.TRACE_PTS.every((p) => FIG.insidePoly(FIG.RC.R, p) || FIG.RC.R.some((q) => near(q[0], p[0]) && near(q[1], p[1]))), 'the traced points lie in R');
  const lean = Math.hypot(...FIG.RC.spots.lean);
  assert.ok(lean >= 1 && lean <= FIG.RC.disk, 'the walkthrough lean counts as leaning and stays in the drag');
});

test('the pattern: six squares 9 long, lateral area 6s², a hexagon (3s²/2)√3, total 6s² + 3s²√3 ≈ 11.2 s²', () => {
  const s = FIG.PAT.s;
  assert.equal(FIG.PAT.squares.length, 6);
  assert.ok(near(6 * s, 9));
  // the hexagon stands on the plane z = 0 along its bottom side (vertices 4 and 5)
  assert.ok(near(FIG.PAT.base[4][2], 0) && near(FIG.PAT.base[5][2], 0));
  assert.ok(near(FIG.PAT.base[5][0] - FIG.PAT.base[4][0], s));
  // the strip runs from -4.5 to 4.5 with the bottom square third from the left
  assert.ok(near(FIG.PAT.base[4][0] - 2 * s, -4.5) && near(FIG.PAT.base[5][0] + 3 * s, 4.5));
  assert.ok(near(FIG.hexArea(s), FIG.ngonArea(6, s)));
  assert.ok(near(FIG.hexArea(1), 1.5 * Math.sqrt(3)));
  assert.ok(near(FIG.lateralArea(1), 6));
  assert.ok(near(FIG.totalPerS2, 6 + 3 * Math.sqrt(3)));
  assert.equal(FIG.totalPerS2.toFixed(1), '11.2');
});

test('your turn: a triangular prism and a solid of four triangles, 5 apart; the booth is 3 by 3 by 7', () => {
  assert.equal(FIG.YT.prism.base.length, 3);
  const [p, q] = FIG.YT.prism.base;
  assert.ok(near(Math.hypot(p[0] - q[0], p[1] - q[1]), FIG.YT.side));
  const cx = FIG.YT.prism.base.reduce((t, b) => t + b[0], 0) / 3;
  assert.ok(near(FIG.YT.pyramid.apex[0] - cx, FIG.YT.gap), 'the four triangles stand 5 to the right of the prism');
  assert.deepEqual(FIG.BOOTH.dims, [3, 3, 7]);
  assert.equal(FIG.BOOTH.people, 22);
});

test('the match box label covers the six lateral faces from bottom to top', () => {
  assert.deepEqual(FIG.BOX.label, [0, FIG.BOX.h]);
  assert.equal(FIG.labelStrip.h, FIG.BOX.h);
});

test('every hexagon and the your-turn triangles are turned off the view\'s 30° grid, so no hidden lateral edge hides behind a front one', () => {
  const v = CH15.view({ yaw: -30, pitch: 20 });
  const apart = (P) => { const xs = P.map((p) => v.project(p)[0]).sort((a, b) => a - b); return xs.every((x, i) => i === 0 || x - xs[i - 1] > 0.1); };
  for (const c of FIG.COLUMNS) assert.ok(apart(FIG.ngon(6, c.r, c.rot, c.c)), `a column turned ${c.rot}`);
  assert.ok(apart(FIG.ngon(6, FIG.BOX.r, FIG.BOX.rot)), 'the match box');
  assert.ok(apart(FIG.YT.prism.base), 'the triangular prism');
});
