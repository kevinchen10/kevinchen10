// AP.expr (src/ap-expr.js): our own small expression parser, evaluator and "same function?" check, in Node.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const AP = require('../src/ap-expr.js');

const P = (s) => {
  const r = AP.expr.parse(s, { vars: ['x'] });
  assert.equal(r.ok, true, `${s} parses: ${r.msg || ''}`);
  return r.ast;
};
const at = (s, x) => AP.expr.evaluate(P(s), { x });
const same = (a, b, o = { lo: -10, hi: 10, n: 40 }) => AP.expr.same(P(a), P(b), o);

test('implicit multiplication, √ on the next factor only', () => {
  assert.equal(at('2x+1', 4), 9);
  assert.equal(at('2(x+1)', 4), 10);
  assert.equal(at('(x+1)(x-1)', 4), 15);
  assert.equal(at('√x+3', 4), 5);
  assert.equal(at('x√x', 4), 8);
  assert.equal(at('3√(x+5)', 4), 9);
});

test('unary minus below ^, and ^ right-associative', () => {
  assert.equal(at('-x^2', 3), -9);
  assert.equal(at('2^3^2', 0), 512);
  assert.equal(at('x^-1', 4), 0.25);
  assert.equal(at('2-3', 0), -1);
});

test('numbers, Unicode operators, constants and functions', () => {
  assert.equal(at('.5x', 4), 2);
  assert.equal(at('0.5×x', 4), 2);
  assert.equal(at('6÷x', 4), 1.5);
  assert.equal(at('2·x−1', 4), 7);
  assert.equal(at('|x-6|', 4), 2);
  assert.equal(at('abs(x-6)', 4), 2);
  assert.equal(at('sqrt(x)', 9), 3);
  assert.ok(Math.abs(at('pi', 0) - Math.PI) < 1e-15);
  assert.ok(Math.abs(at('2π', 0) - 2 * Math.PI) < 1e-15);
  assert.ok(Math.abs(at('e', 0) - Math.E) < 1e-15);
  assert.ok(Math.abs(at('sin(x)+cos(x)', 1) - (Math.sin(1) + Math.cos(1))) < 1e-15);
  assert.ok(Math.abs(at('tan(x)', 1) - Math.tan(1)) < 1e-15);
  assert.ok(Math.abs(at('asin(x)+acos(x)+atan(x)', 0.5) - (Math.asin(0.5) + Math.acos(0.5) + Math.atan(0.5))) < 1e-15);
  assert.equal(at('log(x)', 1000), 3);
  assert.ok(Math.abs(at('ln(x)', Math.E) - 1) < 1e-15);
  assert.equal(at('2|x|', -3), 6);
});

test('same: right answers in other forms are the same function', () => {
  assert.equal(same('1/2', '0.5'), true);
  assert.equal(same('x(x+1)', 'x^2+x'), true);
  assert.equal(same('sqrt(8)', '2√2'), true);
  assert.equal(same('-sqrt(x+3)+2', '2−√(x+3)'), true);
});

test('same: different domains, tiny differences and |x| are told apart', () => {
  // √(x + 3) and √(x − 3) differ on (−3, 3), where only one is defined (Review Focus 3)
  assert.equal(same('2-√(x+3)', '2-√(x-3)'), false);
  assert.equal(same('x^2', 'x^2+1e-3'), false);
  assert.equal(same('x^2', 'x^2+0.001'), false);
  assert.equal(same('√(x^2)', 'x'), false);
});

test('same: needs at least 6 agreeing points', () => {
  // defined only on a sliver of [−10, 10]: too few points agree
  assert.equal(same('√(0.1-x^2)', '√(0.1-x^2)'), false);
  assert.equal(same('√(x+3)', '√(x+3)', { lo: -3, hi: 10, n: 40 }), true);
});

test('parse errors say where and what is missing', () => {
  const a = AP.expr.parse('2x+', { vars: ['x'] });
  assert.equal(a.ok, false);
  assert.equal(a.at, 3);
  assert.match(a.msg, /missing/i);
  assert.match(a.msg, /\+/);
  assert.equal(AP.expr.parse('2)x', { vars: ['x'] }).ok, false);
  assert.equal(AP.expr.parse('(x+1', { vars: ['x'] }).ok, false);
  assert.equal(AP.expr.parse('', { vars: ['x'] }).ok, false);
  assert.equal(AP.expr.parse('2y', { vars: ['x'] }).ok, false);
  assert.equal(AP.expr.parse('2..3', { vars: ['x'] }).ok, false);
  assert.equal(AP.expr.parse('√', { vars: ['x'] }).ok, false);
});

test('evaluate never throws: NaN outside the domain', () => {
  assert.ok(Number.isNaN(AP.expr.evaluate(P('√x'), { x: -1 })));
  assert.ok(Number.isNaN(at('1/x', 0)));
  assert.ok(Number.isNaN(at('ln(x)', 0)));
  assert.ok(Number.isNaN(at('log(x)', -2)));
  assert.ok(Number.isNaN(at('asin(x)', 2)));
});

test('toTex: true minus signs, \\sqrt{} and \\left|\\right|', () => {
  assert.equal(AP.expr.toTex(P('2-√(x+3)')), '2 − \\sqrt{x + 3}');
  assert.equal(AP.expr.toTex(P('|x-1|')), '\\left|x − 1\\right|');
  assert.equal(AP.expr.toTex(P('-2(x-1)^2+3')), '−2\\left(x − 1\\right)^{2} + 3');
  assert.equal(AP.expr.toTex(P('x^2')), 'x^{2}');
  assert.equal(AP.expr.toTex(P('1/2')), '\\frac{1}{2}');
});
