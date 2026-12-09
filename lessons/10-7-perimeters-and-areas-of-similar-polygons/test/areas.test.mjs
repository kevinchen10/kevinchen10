import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const PA = createRequire(import.meta.url)('../src/areas.js');
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} is not ${b}`);

test('the diamonds: 90 and 60 ft squares, runs 360 and 240 ft, areas 8,100 and 3,600 sq ft, ratio 2.25', () => {
  const ball = PA.diamond([0, 0], 90 / PA.FT), soft = PA.diamond([0, 0], 60 / PA.FT);
  near(PA.perim(ball) * PA.FT, 360); near(PA.perim(soft) * PA.FT, 240);
  near(PA.area(ball) * PA.FT ** 2, 8100); near(PA.area(soft) * PA.FT ** 2, 3600);
  near(PA.area(ball) / PA.area(soft), 2.25); near(PA.perim(ball) / PA.perim(soft), 1.5);
});

test('a triangle grown k times: perimeters in ratio k, areas k², and k² copies tile it at whole k', () => {
  const F = [0.6, 1.2], small = [PA.EXP.D, PA.EXP.E, F];
  for (const k of [1.5, 2, 2.75, 3]) {
    const g = PA.grown(F, k), big = [g.A, g.B, g.C];
    near(PA.perim(big) / PA.perim(small), k); near(PA.area(big) / PA.area(small), k * k);
  }
  for (const k of [2, 3]) {
    const t = PA.tiles(PA.EXP.E, F, k);
    assert.equal(t.up.length + t.down.length, k * k);
    near([...t.up, ...t.down].reduce((s, tri) => s + PA.area(tri), 0), PA.area([[0, 0], [2 * k, 0], [F[0] * k, F[1] * k]]));
  }
  near(PA.kOf([3, 0]), 1.5); near(PA.kOf([6, 0]), 3);
});

test('the proof triangles: r = 1.6, altitudes in ratio r, areas in ratio r²', () => {
  const P = PA.PROOF;
  near(PA.dist(P.A, P.B) / PA.dist(P.D, P.E), 1.6, 2e-3);
  near(PA.dist(P.B, P.C) / PA.dist(P.E, P.F), 1.6, 1e-9);
  near(PA.dist(P.C, P.G) / PA.dist(P.F, P.H), 1.6, 2e-3);
  near(PA.area([P.A, P.B, P.C]) / PA.area([P.D, P.E, P.F]), 2.56, 2e-3);
  near(PA.dist(P.C, P.G), 4.51, 1e-2); near(PA.dist(P.F, P.H), 2.819, 1e-3);
});

test('the trapezoid: perimeter 46 and area 108; 2.5 times as long gives 115 and 675; stretched across only, 270', () => {
  const u = PA.TRAP.unit;
  near(PA.perim(PA.TRAP.small) * u, 46); near(PA.area(PA.TRAP.small) * u * u, 108);
  near(PA.perim(PA.TRAP.big) * u, 115); near(PA.area(PA.TRAP.big) * u * u, 675);
  near(PA.area(PA.TRAP.across(PA.TRAP.small, 2.5)) * u * u, 270);
  near(PA.TRAP.dims.short, 5.6754, 1e-4); near(PA.TRAP.dims.long, 18.3246, 1e-4);
});

test('shapes on the sides of the 3-4-5 triangle: small + small = big at every stage of the morph', () => {
  for (const s of [0, 0.3, 1, 1.6, 2]) {
    const a = PA.shapes(s).map(PA.area);
    near(a[0] + a[1], a[2], 1e-9);
    near(a[1] / a[2], 9 / 25, 1e-9); near(a[0] / a[2], 16 / 25, 1e-9);
  }
  const sq = PA.shapes(0).map(PA.area), eq = PA.shapes(1).map(PA.area);
  near(sq[0], 16); near(sq[1], 9); near(sq[2], 25); near(eq[1], 9 * Math.sqrt(3) / 4);
  near(PA.shapes(2).map(PA.area)[2], 39.400, 1e-3);
  // the head outline is one simple loop: no two of its edges cross
  const H = PA.HEAD, cross = (p, q, r, s2) => { const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return d(p, q, r) * d(p, q, s2) < 0 && d(r, s2, p) * d(r, s2, q) < 0; };
  const E = H.map((p, i) => [p, H[(i + 1) % H.length]]);
  for (let i = 0; i < E.length; i++) for (let j = i + 2; j < E.length; j++) if (!(i === 0 && j === E.length - 1)) assert.ok(!cross(...E[i], ...E[j]), `edges ${i} and ${j} cross`);
});
