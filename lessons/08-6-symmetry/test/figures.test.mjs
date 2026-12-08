// The pure maths behind "Symmetry": every figure the lesson calls symmetric lands on itself under its move, and every
// figure it calls not symmetric does not; the candidate lines' hit strips never overlap.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const F = require('../src/figures.js');
const CH8 = require('../../shared/src/ch8.js');

// the distance from p to the nearest point of a set of polylines
const segDist = (p, a, b) => {
  const d = [b[0] - a[0], b[1] - a[1]], L = d[0] * d[0] + d[1] * d[1];
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * d[0], p[1] - a[1] - t * d[1]);
};
const near = (p, paths) => Math.min(...paths.flatMap((pa) => pa.slice(1).map((q, i) => segDist(p, pa[i], q))));
// T(figure) lies on the figure, point for point (and the other way round)
// (each polyline is sampled every 0.05 along its length, so a stroke cannot hide between its corners)
const dense = (pa) => pa.slice(1).flatMap((q, i) => {
  const p = pa[i], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.05));
  return Array.from({ length: n }, (_, k) => [p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]);
}).concat([pa[pa.length - 1]]);
const lands = (paths0, T, tol = 0.02) => {
  const paths = paths0.map(dense);
  const img = paths.map((pa) => T(pa));
  const fine = (A, B) => A.every((pa) => pa.every((p) => near(p, B) <= tol));
  return fine(img, paths) && fine(paths, img);
};
const close = (pa, closed) => (closed ? [...pa, pa[0]] : pa);
const vline = (x) => [[x, 0], [x, 1]];
const hline = (y) => [[0, y], [1, y]];

test('the face: the two halves cover the face; each composite coincides with its reflection, the face does not', () => {
  const face = F.FACE.parts.map((p) => p.pts);
  const L = F.half(-1).map((p) => p.pts), R = F.half(1).map((p) => p.pts);
  for (const pa of L) for (const p of pa) assert.ok(p[0] <= 1e-9);
  for (const pa of R) for (const p of pa) assert.ok(p[0] >= -1e-9);
  for (const pa of face) for (const p of pa) assert.ok(near(p, [...L, ...R]) < 1e-6, `face point ${p} is in a half`);
  const comp = (h) => [...h, ...h.map((pa) => CH8.reflect(pa, vline(0)))];
  assert.ok(lands(comp(L), (x) => CH8.reflect(x, vline(0))));
  assert.ok(lands(comp(R), (x) => CH8.reflect(x, vline(0))));
  assert.ok(!lands(face, (x) => CH8.reflect(x, vline(0)), 0.1), 'the real face is not its own mirror image');
  // the left eyebrow peaks 0.25 higher, the right mouth corner sits 0.2 higher
  assert.equal(F.r3(F.FACE.levels.brow[0] - F.FACE.levels.brow[1]), 0.25);
  assert.equal(F.r3(F.FACE.levels.mouth[1] - F.FACE.levels.mouth[0]), 0.2);
});

test('the isosceles triangle: AC = BC, not equilateral; only CM lands it on itself; the taps hit the right strips', () => {
  const { A, B, C, M, N, lines } = F.ISO;
  assert.equal(F.r3(F.dist(A, C)), F.r3(F.dist(B, C)));
  assert.equal(F.dist(A, C).toFixed(2), '4.14');
  assert.equal(F.dist(A, B), 5);
  assert.deepEqual(N, [-1.25, 0.15]);
  const tri = [close([A, B, C], true)];
  assert.ok(lands(tri, (x) => CH8.reflect(x, lines.cm)));
  assert.ok(!lands(tri, (x) => CH8.reflect(x, lines.bn), 0.2), 'folded over BN, A misses C');
  assert.ok(F.dist(CH8.reflect(A, lines.bn), C) > 0.5);
  assert.ok(!lands(tri, (x) => CH8.reflect(x, lines.top), 0.2));
  assert.deepEqual(M, [0, -1.5]);
  // the drag keeps it isosceles: readouts 4.97 at C (0, 2.8), 5.48 with B at 3.4
  assert.equal(Math.hypot(2.5, 4.3).toFixed(2), '4.97');
  assert.equal(Math.hypot(3.4, 4.3).toFixed(2), '5.48');
  const strips = F.strips(lines, F.ISO.clip);
  const hit = (p) => strips.filter((s) => F.inPoly(p, s.poly)).map((s) => s.id);
  assert.deepEqual(hit(F.ISO.right), ['cm']);
  assert.deepEqual(hit(F.ISO.wrong), ['bn']);
  assert.deepEqual(hit([-2.6, 1.8]), ['top']);
  // no two strips of different lines overlap: sample a grid
  for (let x = -3.9; x <= 3.9; x += 0.05) for (let y = -2.2; y <= 2.8; y += 0.05) assert.ok(new Set(hit([x, y])).size <= 1, `strips overlap at ${x}, ${y}`);
});

test('the segment has two lines of symmetry among the three; the equilateral triangle three', () => {
  const s = [[F.SEG.A, F.SEG.B]];
  assert.ok(lands(s, (x) => CH8.reflect(x, F.SEG.lines.perp)));
  assert.ok(lands(s, (x) => CH8.reflect(x, F.SEG.lines.along)));
  assert.ok(!lands(s, (x) => CH8.reflect(x, F.SEG.lines.slant), 0.1));
  const t = [close(F.EQ.P, true)];
  for (const l of F.EQ.lines) assert.ok(lands(t, (x) => CH8.reflect(x, l)));
  assert.equal(F.r3(F.dist(F.EQ.P[0], F.EQ.P[1])), 4.4);
});

test('the parallelogram: no fold works, a half-turn about O does, for every B in the drag box', () => {
  const { A, B, C, D, O } = F.PAR;
  const par = (b) => [close([A, b, C, [-b[0], -b[1]]], true)];
  assert.deepEqual(D, [-B[0], -B[1]]);
  assert.ok(!lands(par(B), (x) => CH8.reflect(x, [A, C]), 0.2));
  assert.ok(!lands(par(B), (x) => CH8.reflect(x, [F.PAR.midAB, F.PAR.midCD]), 0.2));
  for (const b of [B, [0, -0.8], [3, -2.2], [2.6, -1.2]]) assert.ok(lands(par(b), (x) => CH8.turn(x, O, 180)));
  assert.equal(F.r3(F.dist(A, B)), 4.5);
  assert.equal(F.dist(A, D).toFixed(2), '3.35');
});

test('the regular pentagon lands on itself after 72° and 144° either way, and not after 90° or 108°', () => {
  const p = [close(F.PENT.P, true)];
  for (const d of [72, 144, -72, -144]) assert.ok(lands(p, (x) => CH8.turn(x, F.PENT.O, d)), `${d}`);
  for (const d of [90, 108]) assert.ok(!lands(p, (x) => CH8.turn(x, F.PENT.O, d), 0.1), `${d}`);
});

test('the letters: each one lands on itself under its own move and under neither of the others', () => {
  for (const [ch, kind] of Object.entries(F.LETTER_KIND)) {
    const paths = F.LETTER[ch].map((p) => p.pts);
    const moves = { vert: (x) => CH8.reflect(x, vline(0)), horiz: (x) => CH8.reflect(x, hline(0)), turn: (x) => CH8.turn(x, [0, 0], 180) };
    for (const [k, T] of Object.entries(moves)) {
      if (k === kind) assert.ok(lands(paths, T), `${ch} ${k}`);
      else assert.ok(!lands(paths, T, 0.05), `${ch} should not land under ${k}`);
    }
  }
});

test('the kaleidoscope: three lines of symmetry (0°, 60°, 120°) and a 120° turn; not 30° or a 60° turn', () => {
  const art = F.KAL.art.map((p) => close(p.pts, p.closed));
  const all = [...art, ...F.KAL.images.flatMap((im) => art.map((pa) => im.T(pa)))];
  for (const l of F.KAL.lines) assert.ok(lands(all, (x) => CH8.reflect(x, l)));
  assert.ok(lands(all, (x) => CH8.turn(x, F.KAL.O, 120)));
  assert.ok(!lands(all, (x) => CH8.reflect(x, [[0, 0], F.polar([0, 0], 1, 30)]), 0.05), 'the tuft breaks the line through the monkey');
  // what breaks it is the tuft: without its strokes the monkey's line (heading KAL.h) works
  const bare = all.filter((_, i) => !F.KAL.tuft.includes(i % F.KAL.art.length));
  assert.ok(lands(bare, (x) => CH8.reflect(x, [[0, 0], F.polar([0, 0], 1, F.KAL.h)]), 0.05), 'only the tuft breaks the line through a face');
  assert.ok(!lands(all, (x) => CH8.turn(x, F.KAL.O, 60), 0.05));
  // the images sit at 90°, 150°, 210°, 270°, 330°
  const mid = F.KAL.c;
  assert.deepEqual(F.KAL.images.map((im) => Math.round(((Math.atan2(im.T(mid)[1], im.T(mid)[0]) * 180 / Math.PI) + 360) % 360)), [90, 150, 210, 270, 330]);
});

test('your turn: only the equilateral triangle lands on itself after 120° about its center', () => {
  const L = F.YT.wide;
  for (const id of F.YT.ids) {
    const P = F.YT.tri(id, L), c = F.centroid(P);
    const ok = lands([close(P, true)], (x) => CH8.turn(x, c, 120), 0.05);
    assert.equal(ok, id === 'equi', id);
  }
  const iso = F.YT.tri('iso', L);
  // the isosceles copy turns all the way round in the reveal: it misses at every angle short of the full turn
  const ic = F.centroid(iso);
  for (let d = 5; d < 360; d += 5) assert.ok(!lands([close(iso, true)], (x) => CH8.turn(x, ic, d), 0.05), `iso at ${d}°`);
  assert.equal(F.r3(F.dist(iso[0], iso[2])), F.r3(F.dist(iso[1], iso[2])));
});

test('the teaser map: every cut stays inside the outline', () => {
  for (const [p, q] of F.MAP.cuts) for (const part of F.insideParts(p, q, F.MAP.outline)) {
    const m = F.mid(part[0], part[1]);
    assert.ok(F.inPoly(m, F.MAP.outline));
  }
});
