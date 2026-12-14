// Every number "The Production Function" shows, pinned through the kit's pure helpers (no browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const MICRO = createRequire(import.meta.url)('../../shared/src/micro.js');

const L = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const Q10 = [0, 19, 36, 51, 64, 75, 84, 91, 96];
const Q20 = [0, 30, 57, 81, 102, 120, 135, 147, 156];
const P10 = MICRO.production({ L, Q: Q10 });
const P20 = MICRO.production({ L, Q: Q20 });
const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);

test('the 10-acre farm: rows, and the marginal product of each step (19, 17, 15, 13, 11, 9, 7, 5)', () => {
  assert.deepEqual(P10.rows.map((r) => r.q), Q10);
  assert.deepEqual(P10.steps.map((s) => s.mp), [19, 17, 15, 13, 11, 9, 7, 5]);
  assert.deepEqual(P10.steps.map((s) => s.at), [0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5]);
  assert.equal(P10.steps.reduce((s, x) => s + x.mp, 0), 96);
  // the book's numbers are TP = 20L - L^2
  for (const l of L) assert.equal(Q10[l], 20 * l - l * l);
  // the 5th worker takes output from 64 to 75: 11 bushels, plotted at 4 1/2
  assert.equal(P10.steps[4].dQ, 11);
  close(P10.at('mp', 4.5), 11, 1e-9, 'MPL at 4.5');
  close(P10.at('tp', 4), 64, 1e-9, 'TP at 4 workers');
});

test('the slope of TP over one worker equals the MPL: exactly at every half worker, within half a bushel at whole workers', () => {
  for (let l = 0.5; l <= 7.5; l += 1) close(P10.at('tp', l + 0.5) - P10.at('tp', l - 0.5), P10.at('mp', l), 1e-9, `half worker ${l}`);
  for (let l = 1; l <= 7; l += 1) close(P10.at('tp', l + 0.5) - P10.at('tp', l - 0.5), P10.at('mp', l), 0.5, `whole worker ${l}`);
  // the readouts round to whole bushels: at a half worker they match exactly
  for (let l = 0.5; l <= 7.5; l += 1) assert.equal(Math.round(P10.at('tp', l + 0.5) - P10.at('tp', l - 0.5)), Math.round(P10.at('mp', l)));
});

test('the first step climbs 19 and the last 5; MPL falls every step (diminishing returns)', () => {
  assert.equal(P10.steps[0].dQ, 19);
  assert.equal(P10.steps[7].dQ, 5);
  for (let i = 1; i < P10.steps.length; i++) assert.ok(P10.steps[i].mp < P10.steps[i - 1].mp);
  for (let x = 0.5; x < 7.39; x += 0.1) assert.ok(P10.at("mp", x + 0.1) < P10.at('mp', x) + 1e-9, `MPL curve falls at ${x}`);
  for (let x = 0.2; x < 7.9; x += 0.1) assert.ok(P10.at('tp', x + 0.1) > P10.at('tp', x), `TP curve rises at ${x}`);
});

test('the hook: the first four workers add 64 bushels, the next four 32; 96 is 1.5 times 64, not twice', () => {
  const first = P10.steps.slice(0, 4).reduce((s, x) => s + x.mp, 0), last = P10.steps.slice(4).reduce((s, x) => s + x.mp, 0);
  assert.equal(first, 64);
  assert.equal(last, 32);
  assert.equal(Q10[8] / Q10[4], 1.5);
  assert.notEqual(Q10[8], 2 * Q10[4]);
});

test('acres a worker: 10, 5 and 3 1/3', () => {
  assert.deepEqual([1, 2, 3].map((n) => 10 / n), [10, 5, 10 / 3]);
});

test('the 20-acre farm (fitted values, never stated on screen): TP20 = 31.5L - 1.5L^2, above TP10; MPL20 above MPL10; both fall', () => {
  for (const l of L) close(Q20[l], 31.5 * l - 1.5 * l * l, 1e-9, `TP20 at ${l}`);
  assert.deepEqual(P20.steps.map((s) => s.mp), [30, 27, 24, 21, 18, 15, 12, 9]);
  for (const l of L.slice(1)) assert.ok(Q20[l] > Q10[l], `TP20 above TP10 at ${l}`);
  assert.equal(Q20[0], Q10[0]);
  P20.steps.forEach((s, i) => { assert.ok(s.mp > P10.steps[i].mp, `MPL20 above MPL10 at step ${i}`); if (i) assert.ok(s.mp < P20.steps[i - 1].mp); });
  assert.ok(Math.max(...Q20) <= 160, 'TP20 fits under the 160-bushel axis');
  assert.ok(Math.max(...P20.steps.map((s) => s.mp)) <= 35, 'MPL20 fits under the 35-bushel axis');
  assert.ok(Math.max(...P10.steps.map((s) => s.mp)) <= 25, 'MPL10 fits under the 25-bushel axis');
  // the drawn 20-acre curves stay above the 10-acre ones everywhere past the origin
  for (let x = 0.1; x <= 8; x += 0.1) assert.ok(P20.at('tp', x) > P10.at('tp', x), `drawn TP20 above TP10 at ${x}`);
  for (let x = 0.5; x <= 7.5; x += 0.1) assert.ok(P20.at('mp', x) > P10.at('mp', x), `drawn MPL20 above MPL10 at ${x}`);
});

test('the ice maker (your turn): the 4th kilowatt adds 400 pounds; the tempting 700 is the average', () => {
  const ice = MICRO.production({ L: [0, 1, 2, 3, 4], Q: [0, 1000, 1800, 2400, 2800] });
  assert.deepEqual(ice.steps.map((s) => s.mp), [1000, 800, 600, 400]);
  assert.equal(2800 - 2400, 400);
  assert.equal(2800 / 4, 700);
  assert.equal(2400 - 1800, 600);
  assert.ok(![1000, 800, 600, 400].includes(700) && ![1000, 800, 600, 400].includes(2800), 'no kilowatt adds 700 or 2,800');
  assert.deepEqual([1, 2, 3, 4].map((k) => [0, 1000, 1800, 2400, 2800][k] / k), [1000, 900, 800, 700]);
});

test('the money and number text the lesson writes', () => {
  assert.equal(MICRO.fmt(2800, { kind: 'int' }), '2,800');
  assert.equal(MICRO.fmt(19, { kind: 'int', sign: true }), '+19');
});
