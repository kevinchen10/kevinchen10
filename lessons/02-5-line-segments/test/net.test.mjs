import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const NET = createRequire(import.meta.url)('../src/net.js');

test('the net: 36 rows, top to bottom, every piece a straight segment between neighbours', () => {
  const rows = NET.rows({ tooth: 0.3 });
  assert.equal(rows.length, 36);
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i][0][1] < rows[i - 1][0][1], 'rows run top to bottom');
  for (const r of rows) {
    assert.ok(r.length >= 2);
    for (let k = 1; k < r.length; k++) assert.ok(r[k][0] > r[k - 1][0], 'x grows along a row');
  }
});

test('the net: the number of pieces is pinned (the resolve beat counts one midpoint for each)', () => {
  const rows = NET.rows({ tooth: 0.3 });
  const pcs = NET.pieces(rows);
  assert.equal(pcs.length, rows.reduce((n, r) => n + r.length - 1, 0));
  assert.equal(pcs.length, 539);
  const mids = pcs.map(([p, q]) => NET.midpoint(p, q));
  assert.equal(mids.length, pcs.length);
  const [p, q] = pcs[0], m = NET.midpoint(p, q);
  assert.ok(Math.abs(Math.hypot(m[0] - p[0], m[1] - p[1]) - Math.hypot(m[0] - q[0], m[1] - q[1])) < 1e-9, 'a midpoint is equally far from both ends');
});

test('the net: the bird shows, rows are straight where there is none', () => {
  const rows = NET.rows({ tooth: 0.3 });
  assert.equal(rows[0].length, 2, 'the top row is one straight piece');
  assert.ok(Math.max(...rows.map((r) => r.length)) > 20, 'dark rows bend a lot');
  assert.ok(NET.ink(5, 4.4) > 0.99 && NET.ink(0, 9) === 0);
});
