// The lesson's own numbers, checked in Node: every worked chain is equal step by step, the resistors give 2 Ω, the tempting
// wrong answers really differ, the circuit's drawing and the world boxes hold what each beat frames.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const CFG = (await import('../check.config.mjs')).default;
const W = FIG.W;
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * (1 + Math.abs(a) + Math.abs(b));
const inside = (p, b) => p[0] >= b[0] - 1e-9 && p[0] <= b[2] + 1e-9 && p[1] >= b[1] - 1e-9 && p[1] <= b[3] + 1e-9;
const XS = Array.from({ length: 81 }, (_, k) => -7.9 + k * 0.197);

test('every worked chain: each step equals the first wherever all are defined', () => {
  for (const [name, chain] of Object.entries(FIG.CHAINS)) {
    let checked = 0;
    for (const x of XS) {
      const v = chain.map((f) => f(x));
      if (v.some((y) => !Number.isFinite(y))) continue;
      checked++;
      for (let k = 1; k < v.length; k++) assert.ok(near(v[k], v[0]), `${name} step ${k} at x = ${x}: ${v[k]} vs ${v[0]}`);
    }
    assert.ok(checked > 60, `${name}: only ${checked} points checked`);
  }
});

test('the numbers: 1/2 + 1/3 = 5/6, the conjugate gives 3 − √5, the resistors give 2 Ω', () => {
  for (const [name, list] of Object.entries(FIG.NUM)) for (const v of list) assert.ok(near(v, list[list.length - 1]), `${name}: ${v}`);
  assert.equal(FIG.parallel(3, 6), 2);
  assert.equal(FIG.parallelProduct(3, 6), 2);
  assert.equal(3 + 6, 9); // the tempting 9 Ω adds the bottoms
  assert.equal((3 + 6) / 2, 4.5); // the average
  assert.ok(FIG.parallel(3, 6) < 3, 'less than either resistor');
  assert.ok(near(9 - 5, (3 + Math.sqrt(5)) * (3 - Math.sqrt(5))));
});

test('the wrong answers differ from the truth at the lesson\'s test points', () => {
  // x = 1: (x² − 4)/(x² − x − 2) is −3/−2 = 3/2, but 4/(x + 2) is 4/3
  assert.ok(near(FIG.CHAINS.terms[0](1), 1.5));
  assert.ok(near(FIG.WRONG.cancelTerms(1), 4 / 3));
  // x = 0: 2/(x + 1) + 1/(x − 3) = 2 − 1/3 = 5/3, but 3/(2x − 2) = −3/2
  assert.ok(near(FIG.CHAINS.yourTurn[0](0), 5 / 3));
  assert.ok(near(FIG.WRONG.addAcross(0), -1.5));
  // near the hole: 2.99 and 3.01 give 5.99 and 6.01; at 3 the fraction is 0/0
  assert.ok(near(FIG.hole(2.99), 5.99, 1e-6) && near(FIG.hole(3.01), 6.01, 1e-6));
  assert.ok(Number.isNaN(FIG.hole(3)));
  // the domain's holes and the root's
  assert.ok(Number.isNaN(FIG.CHAINS.domain[0](3)) && Number.isNaN(FIG.CHAINS.domain[0](-2)));
  assert.ok(Number.isFinite(FIG.CHAINS.domain[0](-1)) && FIG.CHAINS.domain[0](-1) === 0);
  // −2(x − 4) and (x − 2)(x + 2)² share no factor: their roots differ
  for (const r of [2, -2]) assert.ok(-2 * (r - 4) !== 0);
});

test('the circuit: wires meet at A and B, zigzags have six teeth, labels and chevrons sit inside the box', () => {
  const C = FIG.circuit;
  assert.deepEqual(C.nodes, [[0, 2], [10, 2]]);
  for (const br of [C.top, C.bottom]) {
    assert.deepEqual(br.in[0], [0, 2]);
    assert.deepEqual(br.out[br.out.length - 1], [10, 2]);
    assert.deepEqual(br.zig[0], br.in[br.in.length - 1]);
    assert.deepEqual(br.zig[br.zig.length - 1], br.out[0]);
    assert.equal(br.zig.length, 14);
    for (const p of br.zig.slice(1, -1)) assert.ok(near(Math.abs(p[1] - br.zig[0][1]), 0.4));
  }
  const pts = [...C.leads.flat(), ...C.top.in, ...C.top.out, ...C.top.zig, ...C.bottom.in, ...C.bottom.out, ...C.bottom.zig,
    C.labels.r1, C.labels.r2, ...C.lead, ...C.branches, ...C.bracket, C.bracketLabel];
  for (const p of pts) assert.ok(inside(p, W.circuit), `${p} outside the circuit box`);
});

test('the teaser\'s arrow is one unit long and stands on the ground inside its box', () => {
  const a = FIG.arrow([0, 1], [0, 1]);
  assert.ok(near(a.tail[1], 0));
  assert.ok(near(Math.hypot(a.tail[0], a.tail[1] - 1), 1));
  for (const p of [...a.shaft, ...a.head, ...a.fletch.flat(), ...FIG.ground, ...FIG.bow.limb]) assert.ok(inside(p, W.teaser), `${p}`);
  assert.equal(FIG.h(10), 0);
  assert.equal(FIG.h(5), 400);
});

test('the real lines: the domains\' holes and ends lie on their spans, inside their boxes', () => {
  const L = FIG.lines;
  for (const c of L.domain.out) assert.ok(c > L.domain.span[0] && c < L.domain.span[1]);
  for (const c of [L.root.start, ...L.root.out]) assert.ok(c > L.root.span[0] && c < L.root.span[1]);
  assert.ok(inside([L.domain.span[0], FIG.goldLift], W.domain) && inside([L.domain.span[1], 0], W.domain));
  assert.ok(inside([L.root.span[0], FIG.goldLift], W.root) && inside([L.root.span[1], 0], W.root));
  assert.ok(L.near.track[0] >= L.near.span[0] && L.near.track[1] <= L.near.span[1]);
  assert.ok(inside([L.near.span[0], 0], W.near) && inside([L.near.span[1], 0], W.near));
  assert.equal((L.near.track[1] - L.near.track[0]) / L.near.snap, 12);
});

test('check.config: the boxes it guards lie inside the boxes the beats frame', () => {
  const frames = { circuit: W.circuit, 'circuit-guess': W.circuit, parallel: W.circuit, resolve: W.circuit, domain: W.domain, 'domain-root': W.root, 'near-three': W.near, teaser: W.teaser };
  for (const [id, b] of Object.entries(frames)) {
    const g = CFG.figure(id);
    assert.ok(g, `${id} has a figure box`);
    assert.ok(inside(g[0], b) && inside(g[1], b), `${id}: ${JSON.stringify(g)} not inside ${b}`);
  }
  for (const id of ['rational', 'hole', 'multiply', 'your-turn', 'errors-guess']) assert.equal(CFG.figure(id), null);
});
