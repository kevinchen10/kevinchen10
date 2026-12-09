// The lesson's own numbers (pure, Node): the three lines over plane A, the tilting line, the angles of ℓ and m with n,
// the hinged wall, the staircase stand-in that closes, and the real loop that ends one level higher.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const FIG = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('three lines: the steep one meets plane A at x = 3, the gentle one at x = 10, the level one never', () => {
  assert.ok(near(FIG.meetX(FIG.LINES.steep), 3));
  assert.ok(near(FIG.meetX(FIG.LINES.gentle), 10));
  assert.equal(FIG.meetX(FIG.LINES.level), null);
  // the drawn segments stay above the plane (x from -5 to 0)
  for (const k of ['level', 'gentle', 'steep']) for (const x of [FIG.LINES.x0, FIG.LINES.x1]) assert.ok(FIG.LINES[k].z(x) > 0);
});

test('three lines, seen as the lesson shows them (yaw 0, pitch 18): above the patch, never crossing, the steep meeting point clear of the level line', () => {
  const L = FIG.LINES, p = L.view.pitch * Math.PI / 180;
  const sy = (y, z) => z * Math.cos(p) + y * Math.sin(p);   // screen height at yaw 0
  const back = sy(L.patch.b[1], 0);
  for (const x of [L.x0, L.x1]) {
    const h = ['level', 'gentle', 'steep'].map((k) => sy(L[k].y, L[k].z(x)));
    assert.ok(h.every((v) => v > back), 'every drawn line sits above the patch\'s back edge');
    assert.ok(h[0] < h[1] && h[1] < h[2], 'level below gentle below steep: no crossing');
  }
  assert.ok(sy(L.level.y, L.level.z(0)) - sy(L.steep.y, 0) > 0.5, 'the steep line\'s meeting point is well below the level line');
  assert.ok(near(L.gentle.z(0) - L.gentle.z(1), 0.2) && near(L.steep.z(0) - L.steep.z(1), 0.5));
});

test('the rooftop outline crosses none of the staircase\'s lines', () => {
  const S = FIG.STAIRS, segs = [];
  for (const set of [S.outer, S.inner]) for (let i = 0; i < 16; i++) { segs.push(set[i]); if (i % 4 < 3) segs.push([set[i][1], set[i + 1][0]]); }
  for (let i = 0; i < 16; i++) { segs.push([S.outer[i][0], S.inner[i][0]]); segs.push([S.outer[i][1], S.inner[i][1]]); }
  const cross = (a, b, c, d) => {
    const r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], den = r[0] * q[1] - r[1] * q[0];
    if (Math.abs(den) < 1e-12) return false;
    const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1;
  };
  for (let i = 0; i < 4; i++) for (const g of segs) assert.ok(!cross(S.roof[i], S.roof[(i + 1) % 4], g[0], g[1]));
});

test('the tilting line meets plane A at x = -5 + 9 / (1.5 - z) and never when level', () => {
  assert.equal(FIG.tiltMeet(1.5), null);
  assert.ok(near(FIG.tiltMeet(0.6), 5));
  assert.ok(near(FIG.tiltMeet(0.9), 10));
  assert.ok(near(FIG.tiltMeet(2.4), -15));
});

test('ℓ ⊥ every n; m makes 55° with n at 0°, 90° at 90° and 270°, 125° at 180°', () => {
  assert.ok(near(FIG.angleMN(0), 55, 1e-9));
  assert.ok(near(FIG.angleMN(90), 90, 1e-9));
  assert.ok(near(FIG.angleMN(270), 90, 1e-9));
  assert.ok(near(FIG.angleMN(180), 125, 1e-9));
  for (let t = 0; t < 360; t += 15) {
    const d = FIG.nDir(t);
    assert.ok(near(d[2], 0)); // n lies in plane A, so ℓ (straight up) makes 90° with it
    const a = FIG.angleMN(t);
    assert.ok(a >= 55 - 1e-9 && a <= 125 + 1e-9);
  }
});

test('the hinged wall: the angle at T is 180° - phi; 90° only upright, 55° at the spot (phi = 125°)', () => {
  assert.equal(FIG.angleQ(90), 90);
  assert.equal(FIG.angleQ(FIG.HINGE.lean), 55);
  const u = FIG.wallUp(90);
  assert.ok(near(u[0], 0) && near(u[1], 0) && near(u[2], 1));
});

test('the staircase stand-in closes: 16 treads, 12 risers, back at the start', () => {
  const o = FIG.STAIRS.outer;
  assert.equal(o.length, 16);
  assert.ok(near(o[0][0][0], o[15][1][0], 1e-9) && near(o[0][0][1], o[15][1][1], 1e-9));
  // every riser inside a flight goes straight up by the same amount
  for (let i = 0; i < 16; i++) if (i % 4 < 3) { assert.ok(near(o[i + 1][0][0], o[i][1][0])); assert.ok(near(o[i + 1][0][1] - o[i][1][1], FIG.STAIRS.RISE)); }
});

test('the real loop: 16 steps of 0.25 end 4 units above the first tread, right over it', () => {
  const a = FIG.loopTread(0), b = FIG.loopTread(16);
  for (let k = 0; k < 4; k++) { assert.ok(near(a[k][0], b[k][0])); assert.ok(near(a[k][1], b[k][1])); assert.ok(near(b[k][2] - a[k][2], 4)); }
  const w = FIG.loopWalk();
  assert.ok(near(w[0][0], w[w.length - 1][0]) && near(w[0][1], w[w.length - 1][1]) && near(w[w.length - 1][2] - w[0][2], 4));
});

test('the teaser: skis 6 feet 10 inches, a closet 6 feet high', () => {
  assert.ok(near(FIG.TEASER.ski, 6 + 10 / 12));
  assert.equal(FIG.TEASER.closet[2], 6);
  assert.ok(FIG.TEASER.ski > FIG.TEASER.closet[2]);
});
