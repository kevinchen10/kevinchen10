import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../src/engine.js');

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≈ ${b}`);

test('smooth is the quintic smoothstep', () => {
  const s = E.rate.smooth;
  near(s(0), 0); near(s(0.5), 0.5); near(s(1), 1);
  near(s(0.25), 10 * 0.25 ** 3 - 15 * 0.25 ** 4 + 6 * 0.25 ** 5);
  const h = 1e-6; near((s(h) - s(0)) / h, 0, 1e-5);
  near(s(-1), 0); near(s(2), 1);
});

test('thereAndBack returns to zero and peaks at the middle', () => {
  const r = E.rate.thereAndBack;
  near(r(0), 0); near(r(0.5), 1); near(r(1), 0);
});

// A child animation that records when it began and what alpha it saw.
function probe(runTime = 1) {
  const log = { began: null, alphas: [] };
  const a = new E.Anim({ runTime, rateFunc: E.rate.linear }, {
    begin: () => { log.began = true; },
    update: (alpha) => log.alphas.push(alpha),
  });
  return { a, log };
}

test('LaggedStart of three one-second children: starts 0, 0.1, 0.2 and total 1.2', () => {
  const ps = [probe(), probe(), probe()];
  const g = new E.LaggedStart(ps.map((p) => p.a));
  near(g.runTime, 1.2);
  assert.deepEqual(g.timings.map((t) => +t.start.toFixed(6)), [0, 0.1, 0.2]);
  g.begin({});
  g.update(0.15 / 1.2);
  near(ps[0].log.alphas.at(-1), 0.15);
  near(ps[1].log.alphas.at(-1), 0.05);
  near(ps[2].log.alphas.at(-1), 0);
});

test('Succession chains its children and begins them lazily', () => {
  const ps = [probe(), probe(), probe()];
  const g = new E.Succession(ps.map((p) => p.a));
  near(g.runTime, 3);
  g.begin({});
  g.update(0.5 / 3);
  assert.equal(ps[0].log.began, true);
  assert.equal(ps[2].log.began, null, 'third child has not begun yet');
  g.update(2.5 / 3);
  assert.equal(ps[2].log.began, true);
  near(ps[2].log.alphas.at(-1), 0.5);
});

test('finish drives every child to alpha 1', () => {
  const ps = [probe(), probe()];
  const g = new E.AnimGroup(ps.map((p) => p.a), { lagRatio: 0.5 });
  g.begin({});
  g.finish();
  for (const p of ps) near(p.log.alphas.at(-1), 1);
});

test('Write lag ratio follows min(4/(n+1), 0.2)', () => {
  near(E.writeLag(30), 4 / 31);
  near(E.writeLag(3), 0.2);
});

test('subAlpha staggers index i of n', () => {
  // with lag 0.2 and n = 5 the total span is 1.8 child-lengths
  near(E.subAlpha(0, 0, 5, 0.2), 0);
  near(E.subAlpha(1, 4, 5, 0.2), 1);
  near(E.subAlpha(0.5, 0, 5, 0.2), 0.9);
});

test('lerpColor blends hex colors', () => {
  assert.equal(E.lerpColor('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(E.lerpColor('#ffff00', '#58c4dd', 0), '#ffff00');
});

test('mergeInsets adds the chrome insets to a beat\'s own insets', () => {
  assert.deepEqual(E.mergeInsets({ top: 70, right: 64, bottom: 8, left: 64 }, { top: 40, bottom: 10 }), { top: 110, right: 64, bottom: 18, left: 64 });
  assert.deepEqual(E.mergeInsets({ top: 1, right: 2, bottom: 3, left: 4 }, undefined), { top: 1, right: 2, bottom: 3, left: 4 });
  assert.deepEqual(E.mergeInsets(undefined, { left: 5 }), { top: 0, right: 0, bottom: 0, left: 5 });
});
