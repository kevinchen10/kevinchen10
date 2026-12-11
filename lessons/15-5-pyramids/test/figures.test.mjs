import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const FIG = createRequire(import.meta.url)('../src/figures.js');

test('the prism JKL-PMN: B = 3.84, h = 3, the prism 11.52 and three pieces of 3.84 each', () => {
  assert.equal(FIG.DIS.B, 3.84);
  assert.equal(FIG.DIS.h, 3);
  assert.equal(FIG.DIS.prismV, 11.52);
  assert.deepEqual(FIG.DIS.pieceVols, [3.84, 3.84, 3.84]);
  assert.deepEqual(FIG.DIS.pieces.map((p) => p.id), ['PJKL', 'PKLM', 'LPMN']);
});

test('the pentagonal pyramid: 10 edges, 6 vertices, 6 faces; the regular one has equal lateral edges', () => {
  assert.deepEqual(FIG.count(5), { edges: 10, vertices: 6, faces: 6, lateral: 5 });
  assert.equal(FIG.EDGES5.length, 10);
  const e = FIG.REG.edges;
  for (const x of e) assert.ok(Math.abs(x - e[0]) < 1e-9);
});

test('the leaning pyramid: B = 9, h = 4, V = 12, cross section 2.25 at half height', () => {
  assert.equal(FIG.LEAN.B, 9);
  assert.equal(FIG.LEAN.h, 4);
  assert.equal(FIG.LEAN.V, 12);
  assert.equal(FIG.LEAN.cross, 2.25);
  assert.ok(Math.hypot(...FIG.LEAN.spots.far) >= FIG.LEAN.need && Math.hypot(...FIG.LEAN.spots.far) <= FIG.LEAN.disk);
});

test('the regular pyramid on a square of side 16: V = 1,280, PE = 17, lateral area 544; the box 3,840', () => {
  assert.equal(FIG.EX.B, 256);
  assert.equal(FIG.EX.V, 1280);
  assert.equal(FIG.EX.boxV, 3840);
  assert.equal(FIG.EX.OE, 8);
  assert.equal(FIG.EX.PE, 17);
  assert.equal(FIG.EX.face, 136);
  assert.equal(FIG.EX.lateral, 544);
});

test('your turn: six pyramids in a cube of edge 6 hold 36 each; the tempting 72 uses the edge as the height', () => {
  assert.equal(FIG.YT.cube, 216);
  assert.equal(FIG.YT.h, 3);
  assert.equal(FIG.YT.V, 36);
  assert.equal(FIG.YT.share, 36);
  assert.equal(FIG.YT.wrong, 72);
});

test('the Great Pyramid stand-in keeps about the real proportions (481 feet tall on 756)', () => {
  assert.ok(Math.abs(FIG.GREAT.h / FIG.GREAT.side - 481 / 756) < 0.01);
});
