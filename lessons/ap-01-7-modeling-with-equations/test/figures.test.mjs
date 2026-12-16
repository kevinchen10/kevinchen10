// The lesson's own numbers, checked in Node: every model's arithmetic (the spillways, the bill, the interest, the garden, the
// shadows, the juice, the jet, the lot), and the drawings: the reservoir and its gauge, the bar, the garden's walkway, the
// shadows' parallel rays and the triangle that grows onto the building's, the containers, the trip table, the fence, and the
// world boxes (both layouts) that hold them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const inBox = (p, b) => p[0] >= b[0] - 1e-9 && p[1] >= b[1] - 1e-9 && p[0] <= b[2] + 1e-9 && p[1] <= b[3] + 1e-9;
const boxIn = (r, b) => inBox([r[0], r[1]], b) && inBox([r[2], r[3]], b);
const LAYOUTS = [false, true];

test('the spillways: 1/3 + 1/6 = 1/2 a foot an hour, so 2 hours; the average 4½ h is slower than A alone', () => {
  const N = FIG.N;
  assert.ok(near(1 / N.a + 1 / N.b, 1 / 2));
  assert.equal(N.together, 2);
  assert.ok(near(N.a * N.b / (N.a + N.b), 2));
  assert.ok(near(1 / 3 + 1 / 6, 1 / N.together));
  assert.ok((N.a + N.b) / 2 > N.a, 'the average is slower than A alone');
  // 2x + x = 6 is 1/3 + 1/6 = 1/x times 6x; 3x = 6
  for (const x of [0.5, 2, 7]) assert.ok(near((1 / 3 + 1 / 6 - 1 / x) * 6 * x, 2 * x + x - 6));
});

for (const narrow of LAYOUTS) {
  test(`the reservoir (${narrow ? 'upright phone' : 'wide'}): the water fills to the dam, the gauge splits into sixths, the streams land before the gauge`, () => {
    const R = FIG.res(narrow);
    const box = R.box;
    assert.ok(near(R.bankX(10), R.bank[0][0]) && near(R.bankX(0), R.bank[1][0]));
    for (const lvl of [9, 8.5, 8]) {
      const w = FIG.water(R, lvl);
      assert.equal(w.length, 4);
      assert.ok(near(w[0][1], lvl) && near(w[3][1], lvl) && near(w[3][0], R.dam[0]));
      for (const p of w) assert.ok(inBox(p, box));
    }
    assert.ok(near(R.level(0), 9) && near(R.level(6), 8) && near(R.level(3), 8.5), '1 ft drawn as 1 unit, a sixth at a time');
    assert.equal(R.sixths.length, 6);
    R.sixths.forEach((s, j) => { assert.ok(near(s[3] - s[1], 1)); assert.ok(near(s[1], R.gauge[1] + j)); });
    assert.deepEqual(R.fill, ['A', 'A', 'B', 'A', 'A', 'B'], 'each hour: two sixths from A, one from B');
    assert.equal(R.ticks.length, 5);
    for (const g of ['A', 'B']) {
      const ss = FIG.streams(R, g);
      assert.equal(ss.length, 3);
      for (const s of ss) {
        assert.ok(near(s[0][0], R.dam[2]), 'a stream leaves the dam');
        assert.ok(near(s[s.length - 1][1], 0), 'and lands on the ground');
        for (const p of s) { assert.ok(p[0] < R.gauge[0] - 0.2, 'short of the gauge'); assert.ok(inBox(p, box)); }
      }
    }
    for (const b of [R.dam, R.gateA, R.gateB, R.gauge]) assert.ok(boxIn(b, box));
    assert.ok(R.gateA[1] > R.gateB[3], 'gate A above gate B');
    // the gate labels sit in the water, left of the dam
    for (const [g, p] of [['A', R.labA], ['B', R.labB]]) { assert.ok(p[0] < R.dam[0] && p[0] > R.bankX(p[1]) + 2, g); assert.ok(p[1] < 8); }
  });
}

test('the model loop: two boxes, an arc above and one below, inside its box', () => {
  const L = FIG.loop;
  for (const b of [L.world, L.model]) assert.ok(boxIn(b, FIG.box('loop')));
  for (const a of [L.make, L.use]) for (const p of a) assert.ok(inBox(p, FIG.box('loop')));
  assert.ok(Math.max(...L.make.map((p) => p[1])) > L.world[3]);
  assert.ok(Math.min(...L.use.map((p) => p[1])) < L.world[1]);
  assert.equal(FIG.rounded([0, 0, 6, 3], 0.5).length > 8, true);
});

test('the bill: 3 · 40 = 120, 186 − 120 = 66, 66 / 0.20 = 330; the wrong models give other numbers', () => {
  const B = FIG.N.bill;
  assert.equal(B.days * B.perDay, 120);
  assert.ok(near(B.total - 120, 66));
  assert.ok(near(66 / B.perMile, 330));
  assert.ok(near(B.perMile * 330 + 120, B.total));
  assert.equal(B.miles, 330);
  assert.ok(near((B.total - 120) / 20, 3.3), '20x + 120 = 186 gives 3.3, not 330');
  assert.ok(near((B.total - 40) / B.perMile, 730), '0.20x + 40 = 186 charges one day');
  for (const narrow of LAYOUTS) {
    const L = FIG.bill(narrow), box = FIG.box('bill', narrow);
    assert.ok(boxIn(L.outline, box));
    const ys = [L.days, L.daysAlg, L.miles, L.milesAlg, L.total].map((p) => p[1]);
    for (const p of [L.days, L.daysAlg, L.miles, L.milesAlg, L.total, L.note]) assert.ok(inBox(p, box));
    assert.ok(L.rule > L.total[1] && L.rule < L.miles[1]);
    if (narrow) assert.deepEqual(ys, [7.2, 6.2, 4.9, 3.9, 1.5]);
    else { assert.equal(L.daysAlg[1], L.days[1]); assert.equal(L.milesAlg[0], 12); }
  }
});

test('interest: 2000 · 0.04 · 3 = 240; the split: half and half earns 2000, x = 30,000 earns 2100, +20 per thousand', () => {
  const S = FIG.split;
  assert.ok(near(2000 * 0.04 * 3, 240));
  assert.equal(S.a(25) + S.b(25), 2000);
  assert.equal(S.a(25), 1250); assert.equal(S.b(25), 750);
  for (const x of [0, 13, 20, 25, 30, 40, 50]) {
    assert.ok(near(S.t(x), S.a(x) + S.b(x)));
    assert.ok(near(S.t(x), 1500 + 20 * x));
    assert.ok(near(0.05 * x * 1000 + 0.03 * (50000 - x * 1000), S.t(x)));
  }
  assert.equal(S.t(30), 2100); assert.equal(S.t(40), 2300); assert.equal(S.t(20), 1900);
  assert.equal(S.t(31) - S.t(30), 20);
  assert.equal(S.solve(), 30);
  for (const narrow of LAYOUTS) {
    const L = S.layout(narrow), box = FIG.box('split', narrow);
    assert.ok(boxIn([0, L.y0, 50, L.y0 + L.h], box));
    assert.ok(L.track < L.y0 && L.track > box[1]);
    assert.equal(L.track, -0.7, 'the same track on every stage (the checker drags along it)');
  }
});

test('the garden: (x + 8)² = 10,000, x + 8 = 100, x = 92; the walkway pieces cover the ring once', () => {
  const G = FIG.garden;
  assert.equal(G.side, 92);
  assert.equal((G.side + 8) ** 2, 10000);
  assert.equal(-100 - 8, -108, 'the other root');
  const ring = G.walk.reduce((s, b) => s + FIG.area(b), 0);
  assert.equal(ring, FIG.area(G.whole) - FIG.area(G.planted));
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!FIG.overlap(G.walk[i], G.walk[j]));
  for (const b of G.walk) assert.ok(!FIG.overlap(b, G.planted));
  assert.equal(G.planted[2] - G.planted[0], 92);
  for (const p of [G.xAcross, G.xUp, G.ft4, G.ft4End, G.total, G.outAcross, G.outUp]) assert.ok(inBox(p, FIG.box('garden')), JSON.stringify(p));
  assert.ok(G.xAcross[1] > G.planted[1] && G.xUp[0] > G.planted[0], 'the x labels sit inside the planted square');
});

test('the shadows: rays parallel (slope −5/4), 36 · 5/4 = 45; the small triangle ×9 lands on the large one', () => {
  const H = FIG.shadow;
  const slope = (r) => (r[1][1] - r[0][1]) / (r[1][0] - r[0][0]);
  assert.ok(near(slope(H.ray), -5 / 4) && near(slope(H.pray), -5 / 4));
  assert.equal(36 * 5 / 4, 45);
  assert.ok(near(36 * 4 / 5, 28.8));
  assert.equal(H.building[3], 45);
  const end = H.morph(1), start = H.morph(0);
  assert.deepEqual(start.map((p) => p.map((v) => Math.round(v * 1e9) / 1e9)), H.small);
  end.forEach((p, k) => assert.ok(near(p[0], H.big[k][0]) && near(p[1], H.big[k][1]), `corner ${k}`));
  for (let t = 0; t <= 1; t += 0.1) {
    const q = H.morph(t);
    const r = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) / Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]);
    assert.ok(near(r, 5 / 4), 'every frame is the same shape');
    for (const p of q) assert.ok(inBox(p, FIG.box('shadow')));
  }
  for (const p of [H.person.head, H.person.foot, H.hLab, H.ft36, H.ft5, H.ft4]) assert.ok(inBox(p, FIG.box('shadow')));
});

test('the juice: 0.04 · 600 = 24, 24 + x = 0.10(600 + x) gives x = 40; the wrong picks miss 10%', () => {
  assert.ok(near(0.04 * 600, 24));
  const x = FIG.N.juice;
  assert.equal(x, 40);
  assert.ok(near(24 + x, 0.1 * (600 + x)));
  assert.ok(near(0.9 * x, 36));
  assert.ok(near(64 / 640, 0.1));
  assert.ok(Math.abs(60 / 636 - 0.094) < 0.001);
  assert.ok(Math.abs(84 / 660 - 0.127) < 0.001);
  for (const narrow of LAYOUTS) {
    const M = FIG.mix(narrow), box = FIG.box('mix', narrow);
    for (const b of [M.tank1, M.jug, M.tank3]) assert.ok(boxIn(b, box));
    for (const p of [M.plus, M.eq]) assert.ok(inBox(p, box));
    assert.ok(near(M.band1, 0.04 * 6) && near(M.band3, 0.1 * 6), 'the juice bands at 4% and 10% of the tank');
    const all = [M.tank1, M.jug, M.tank3];
    for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) assert.ok(!FIG.overlap(all[i], all[j]));
  }
});

test('the jet: 2000/400 + 2000/500 = 9; (s − 400)(9s + 500) = 9s² − 3100s − 200,000; the average model misses', () => {
  const s = FIG.N.speed;
  assert.equal(s, 400);
  assert.equal(2000 / s + 2000 / (s + 100), 9);
  for (const v of [-3, 0, 1.5, 400, 1000]) {
    assert.ok(near(2000 * (v + 100) + 2000 * v - 9 * v * (v + 100), -(9 * v * v - 3100 * v - 200000)));
    assert.ok(near((v - 400) * (9 * v + 500), 9 * v * v - 3100 * v - 200000, 1e-6));
  }
  assert.equal(3100 ** 2 + 36 * 200000, 4100 ** 2);
  assert.ok(near((3100 - 4100) / 18, -500 / 9));
  assert.ok(Math.abs(4000 / 9 - 50 - 394.4) < 0.1, 'the average speed model gives about 394.4');
  for (const narrow of LAYOUTS) {
    const J = FIG.jet(narrow), box = FIG.box('jet', narrow);
    for (const p of [...J.heads, ...J.rows, ...J.cells.flat()]) assert.ok(inBox(p, box), JSON.stringify(p));
  }
});

test('the lot: w(w + 6) = 1216, (w − 32)(w + 38) = w² + 6w − 1216, length 38', () => {
  const L = FIG.lot;
  assert.equal(L.w * (L.w + 6), 1216);
  for (const v of [-2, 0, 3.5, 32]) assert.equal((v - 32) * (v + 38), v * v + 6 * v - 1216);
  assert.equal(L.across, 38); assert.equal(L.up, 32);
  assert.ok(boxIn([0, 0, L.across, L.up], FIG.box('lot')) && boxIn([0, 0, L.across, L.up], FIG.box('lot', true)));
});

test('the fence: perimeter 100 at every x, 20 posts every 5 ft, inside its box', () => {
  for (const x of [10, 17.3, 25, 40]) {
    const r = FIG.fence.rect(x);
    assert.ok(near(2 * (r[2] - r[0]) + 2 * (r[3] - r[1]), 100));
    const posts = FIG.fence.posts(x);
    assert.equal(posts.length, 20);
    for (const { p } of posts) assert.ok(inBox(p, FIG.box('fence')));
    assert.ok(boxIn(r, FIG.box('fence')));
  }
  assert.deepEqual(FIG.fence.path, [25, 10, 40, 25]);
  assert.equal(25 * 25, 625, 'x = 25 gives 625 ft², at least 600');
});
