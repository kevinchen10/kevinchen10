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

// ---------------------------------------------------------------- AP.poly and AP.form (answer forms, Chapter 1)
const Pv = (s, vars = ['x']) => {
  const r = AP.expr.parse(s, { vars });
  assert.equal(r.ok, true, `${s} parses: ${r.msg || ''}`);
  return r.ast;
};
const coeffs = (s) => AP.poly.coeffs(Pv(s));

test('AP.poly.coeffs reads the coefficients of a polynomial in x, lowest power first', () => {
  assert.deepEqual(coeffs('(3x-4)(2x+3)'), [-12, 1, 6]);
  assert.deepEqual(coeffs('(x+1)^3'), [1, 3, 3, 1]);
  assert.deepEqual(coeffs('x^2/2'), [0, 0, 0.5]);
  assert.deepEqual(coeffs('7'), [7]);
  assert.deepEqual(coeffs('x^8'), [0, 0, 0, 0, 0, 0, 0, 0, 1]);
  assert.deepEqual(coeffs('2x^3-x'), [0, -1, 0, 2]);
});

test('AP.poly.coeffs is null for anything that is not a polynomial of degree 8 or less, and never throws', () => {
  assert.equal(coeffs('√x'), null);
  assert.equal(coeffs('1/x'), null);
  assert.equal(coeffs('x^9'), null);
  assert.equal(coeffs('|x|'), null);
  assert.equal(coeffs('2^x'), null);
  assert.equal(AP.poly.coeffs(null), null);
  assert.equal(AP.poly.coeffs({ t: 'nonsense' }), null);
  assert.deepEqual(AP.poly.coeffs(Pv('3t^2+1', ['t']), 't'), [1, 0, 3]);
  assert.equal(AP.poly.coeffs(Pv('x^5'), 'x', { maxDeg: 4 }), null);
});

const form = (s, name, vars = ['x']) => AP.form.check(Pv(s, vars), name);
const ok = (s, name, vars) => form(s, name, vars).ok;

test('AP.form.check exact: no number with a decimal point', () => {
  assert.equal(ok('3/4', 'exact', []), true);
  assert.equal(ok('3-√5', 'exact', []), true);
  assert.equal(ok('0.764', 'exact', []), false);
  assert.equal(ok('(6x-8)(x+1.5)', 'exact'), false);
  assert.equal(ok('.5', 'exact', []), false);
  assert.equal(ok('2.0', 'exact', []), false);
  assert.equal(form('0.764', 'exact', []).msg, 'Right value; now give it exactly, without decimals.');
  assert.deepEqual(form('3/4', 'exact', []), { ok: true, msg: '' });
});

test('AP.form.check noAbs: no absolute value bars', () => {
  assert.equal(ok('3-√5', 'noAbs', []), true);
  assert.equal(ok('|√5-3|', 'noAbs', []), false);
  assert.equal(ok('abs(√5-3)', 'noAbs', []), false);
  assert.equal(form('|√5-3|', 'noAbs', []).msg, 'Right value; now write it without the absolute value bars.');
});

test('AP.form.check simplestRadical: no square factor under a root, no root in a denominator, like roots combined', () => {
  for (const s of ['7√3', '√3·7', '8√2', '3√5/5', '3-√5', '√2+√3', '2√6', '5', '√2·√3+1']) assert.equal(ok(s, 'simplestRadical', []), true, s);
  for (const s of ['√147', '2√3+5√3', '√12+√75', '3/√5', '√8', '√(3·4)', '√2·√3+√6', '1/(1+√2)']) assert.equal(ok(s, 'simplestRadical', []), false, s);
  assert.equal(form('√147', 'simplestRadical', []).msg, 'Right value; now take every square out of the roots and combine like roots.');
});

test('AP.form.check factored: a product of factors that cannot be factored further', () => {
  for (const s of ['(3x-4)(2x+3)', '(2x+3)(3x-4)', '-(4-3x)(2x+3)', '5x(x+3)', '3x^2(x-2)(x+2)', '(x^2+3)(x+2)', '(x+3)^2', '2(x+1)', '-(x+1)(x-1)', '(x^2+x+1)(x-1)'])
    assert.equal(ok(s, 'factored'), true, s);
  for (const s of ['6x^2+x-12', '3x^2(x^2-4)', '(2x-4)(2x+3)', '(6x-8)(x+3/2)', 'x^2-9', '(x^2-1)(x+2)', '(2x+6)^2', 'x(x^3-x^2+x-1)', '(x+1)/(x+2)'])
    assert.equal(ok(s, 'factored'), false, s);
  assert.equal(form('6x^2+x-12', 'factored').msg, 'Right value; now write it as a product of factors that can’t be factored further.');
});

test('AP.form.check refuses a form it does not know', () => {
  assert.throws(() => AP.form.check(Pv('x'), 'tidy'), /unknown form/);
});

// ---------------------------------------------------------------- oneFraction (1.4): one top over one bottom, nothing to cancel
test('AP.form.check oneFraction: one fraction of polynomials with no common factor (needs-g1 table)', () => {
  for (const s of ['(3x-5)/((x+1)(x-3))', '(3x-5)/(x^2-2x-3)', '-(5-3x)/((x+1)(x-3))', '(2(x-3)+(x+1))/((x+1)(x-3))',
    '2(x+3)/(x+5)', 'x/(x-2)', 'x+3', '7'])
    assert.equal(ok(s, 'oneFraction'), true, s);
  for (const s of ['2/(x+1)+1/(x-3)', '(x^2-9)/(x-3)', '(x^2+2x)/(x^2-4)', '(3x-5)(x+2)/((x+1)(x-3)(x+2))', '√x/(x-4)'])
    assert.equal(ok(s, 'oneFraction'), false, s);
});

test('AP.form.check oneFraction: a compound fraction or a product of fractions is not one fraction', () => {
  for (const s of ['(3x-5)/(x+1)/(x-3)', '(1/(x+1))/(x-3)', '2/(x+1)·1/(x-3)', '(x/(x+1))^2', '(x+1)^-1', '1/(x+1)+0'])
    assert.equal(ok(s, 'oneFraction'), false, s);
  // numbers may sit anywhere: a number in a bottom, a fraction of numbers as a coefficient
  for (const s of ['(3x-5)/2', '(1/2)x', 'x/2+1', '3/5x+1', '(x/2)/(x+1)', '1/(2x+2)'])
    assert.equal(ok(s, 'oneFraction'), true, s);
});

test('AP.form.check oneFraction: a common number factor counts too', () => {
  assert.equal(ok('(6x-10)/(2(x+1)(x-3))', 'oneFraction'), false);
  assert.equal(ok('(4x-6)/2', 'oneFraction'), false);
  assert.equal(ok('(4x-6)/3', 'oneFraction'), true);
  assert.equal(ok('(2x+1)/(4x+3)', 'oneFraction'), true);
});

test('AP.form.check oneFraction: the message says what is missing, naming the common factor', () => {
  assert.equal(form('2/(x+1)+1/(x-3)', 'oneFraction').msg, 'Right value; now write it as one fraction, a single top over a single bottom.');
  assert.equal(form('(3x-5)/(x+1)/(x-3)', 'oneFraction').msg, 'Right value; now write it as one fraction, a single top over a single bottom.');
  assert.equal(form('√x/(x-4)', 'oneFraction').msg, 'Right value; now write it as one fraction, a single top over a single bottom.');
  assert.equal(form('(x^2-9)/(x-3)', 'oneFraction').msg, 'Right value; now cancel the common factor x − 3 from the top and the bottom.');
  assert.equal(form('(x^2-9)/(3-x)', 'oneFraction').msg, 'Right value; now cancel the common factor x − 3 from the top and the bottom.');
  assert.equal(form('(x^2+2x)/(x^2-4)', 'oneFraction').msg, 'Right value; now cancel the common factor x + 2 from the top and the bottom.');
  assert.equal(form('(2x^2+x)/(4x^2-1)', 'oneFraction').msg, 'Right value; now cancel the common factor 2x + 1 from the top and the bottom.');
  assert.equal(form('(x+1)^2(x-2)/((x+1)^2(x+5))', 'oneFraction').msg, 'Right value; now cancel the common factor x² + 2x + 1 from the top and the bottom.');
  assert.equal(form('(6x-10)/(2(x+1)(x-3))', 'oneFraction').msg, 'Right value; now cancel the common factor 2 from the top and the bottom.');
  assert.equal(form('(6x-10)/(2x+4)', 'oneFraction').msg, 'Right value; now cancel the common factor 2 from the top and the bottom.');
  assert.equal(form('(2x^2+2x)/(4x+4)', 'oneFraction').msg, 'Right value; now cancel the common factor 2x + 2 from the top and the bottom.');
  assert.equal(AP.form.check(Pv('(t^2-1)/(t+1)', ['t']), 'oneFraction', { v: 't' }).msg, 'Right value; now cancel the common factor t + 1 from the top and the bottom.');
  assert.deepEqual(form('(3x-5)/(x^2-2x-3)', 'oneFraction'), { ok: true, msg: '' });
});

test('AP.form.check oneFraction never throws', () => {
  for (const s of ['x/0', '0/(x+1)', '1/(x-x)', 'sin(x)/x', '|x|/(x+1)', '2^x/(x+1)', 'x^9/(x+1)', '(x^2+1)/(x^4-1)'])
    assert.doesNotThrow(() => form(s, 'oneFraction'), s);
  assert.equal(ok('x/0', 'oneFraction'), false);
  assert.equal(ok('1/(x-x)', 'oneFraction'), false);
  assert.equal(ok('(x^2+1)/(x^4-1)', 'oneFraction'), false);
  assert.equal(form('(x^2+1)/(x^4-1)', 'oneFraction').msg, 'Right value; now cancel the common factor x² + 1 from the top and the bottom.');
});

// ---------------------------------------------------------------- complex numbers (1.6): i, AP.cx, aPlusBi
const cplx = { vars: [], complex: true };
const C = (s) => {
  const r = AP.expr.parse(s, cplx);
  assert.equal(r.ok, true, `${s} parses: ${r.msg || ''}`);
  return r.ast;
};
const cx = (s) => AP.cx.evaluate(C(s));
const near = (got, want, tol = 1e-12) => {
  assert.equal(got.length, 2);
  for (let k = 0; k < 2; k++) assert.ok(Math.abs(got[k] - want[k]) <= tol, `${JSON.stringify(got)} vs ${JSON.stringify(want)}`);
};

test('parse with complex: true reads i as the imaginary unit, a factor like a number', () => {
  assert.deepEqual(C('i'), { t: 'i' });
  for (const s of ['4i', 'i√2', '3i/5', '(2+i)i', 'i^3', '3+4i', '-3-4i', '7/5+(11/5)i', '2i(3-i)']) C(s);
  near(cx('4i'), [0, 4]);
  near(cx('i√2'), [0, Math.SQRT2]);
  near(cx('3i/5'), [0, 0.6]);
  near(cx('(2+i)i'), [-1, 2]);
  near(cx('i^3'), [0, -1]);
  // a variable named i stays a variable; sin and pi are still words
  const v = AP.expr.parse('2i', { vars: ['i'], complex: true });
  assert.deepEqual(v.ast.b, { t: 'var', n: 'i' });
  assert.equal(AP.expr.parse('sin(pi)+i', cplx).ok, true);
});

test('parse without complex: i is still not a letter of the answer (unchanged)', () => {
  const r = AP.expr.parse('3+4i', { vars: [] });
  assert.equal(r.ok, false);
  assert.equal(r.msg, 'This answer has no “i” in it');
  assert.equal(AP.expr.parse('3+4i', { vars: ['x'] }).msg, 'This answer has no “i” in it (use x)');
});

test('evaluate, same and coeffs stay real: a tree with i is NaN', () => {
  assert.ok(Number.isNaN(AP.expr.evaluate(C('2i'))));
  assert.ok(Number.isNaN(AP.expr.evaluate(C('i^2'))));
  assert.equal(AP.expr.same(C('i'), C('i')), false);
  assert.equal(AP.poly.coeffs(C('i')), null);
});

test('toTex prints i', () => {
  assert.equal(AP.expr.toTex(C('3+4i')), '3 + 4i');
  assert.equal(AP.expr.toTex(C('5i√2')), '5i\\sqrt{2}');
  assert.equal(AP.expr.toTex(C('2-i')), '2 − i');
  assert.equal(AP.expr.toTex(C('i^3')), 'i^{3}');
});

test('AP.cx.evaluate: complex arithmetic (needs-g2 table)', () => {
  near(cx('(7+i)/(1-i)'), [3, 4]);
  near(cx('i^30'), [-1, 0], 0);
  near(cx('i^23'), [0, -1], 0);
  near(cx('(2+6i)(5-3i)'), [28, 24]);
  near(cx('√(-16)'), [0, 4]);
  near(cx('√(-4)·√(-9)'), [-6, 0]);
  near(cx('i^-1'), [0, -1]);
  near(cx('(1+i)^2'), [0, 2]);
  near(cx('|3+4i|'), [5, 0]);
  near(cx('-(2-3i)'), [-2, 3]);
  near(cx('2^0.5'), [Math.SQRT2, 0]);
  near(cx('π+e·i'), [Math.PI, Math.E]);
});

test('AP.cx.evaluate: NaN outside the domain, and it never throws', () => {
  for (const s of ['1/(i-i)', '√(1+i)', 'i^0.5', '(-8)^(1/3)', 'sin(i)', '2^i', 'ln(-1)', '0^-1', 'i^65']) {
    const r = cx(s);
    assert.ok(Number.isNaN(r[0]) && Number.isNaN(r[1]), `${s}: ${JSON.stringify(r)}`);
  }
  const x = AP.cx.evaluate(AP.expr.parse('x+i', { vars: ['x'], complex: true }).ast);
  assert.ok(Number.isNaN(x[0]) && Number.isNaN(x[1]), 'a variable is not read');
  assert.doesNotThrow(() => AP.cx.evaluate(null));
  assert.doesNotThrow(() => AP.cx.evaluate({ t: 'nonsense' }));
  near(cx('sin(0)+i'), [0, 1]);
});

test('AP.cx.same compares the real and imaginary parts', () => {
  const same = (a, b) => AP.cx.same(C(a), C(b));
  assert.equal(same('3+4i', '4i+3'), true);
  assert.equal(same('3+4i', '(6+8i)/2'), true);
  assert.equal(same('3+4i', '3-4i'), false);
  assert.equal(same('3+4i', '(7+i)/(1-i)'), true);
  assert.equal(same('3+4i', '3+4.000001i'), false);
  assert.equal(same('1/(i-i)', '1/(i-i)'), false, 'NaN is never the same');
  assert.equal(same('-1', 'i^2'), true);
});

test('AP.form.check aPlusBi: one real part plus one imaginary part (needs-g2 table)', () => {
  const okc = (s) => AP.form.check(C(s), 'aPlusBi').ok;
  for (const s of ['3+4i', '4i+3', '3-4i', '-3-4i', '7/5+11i/5', '7/5+(11/5)i', '5i', '-9', 'i', '2-i', '5√2+5i√2', '-i', 'i·4+3', '3+i/2'])
    assert.equal(okc(s), true, s);
  for (const s of ['(6+8i)/2', '3+2i+2i', '1+2+4i', '(7+i)/(1-i)', 'i^2+4i+4', '4i·i', '3+4/i', '-(3+4i)', '√(-16)', '|i|', '2(3+4i)', 'i^3', '√(-4)·i', '3+√(-4)'])
    assert.equal(okc(s), false, s);
  assert.equal(AP.form.check(C('(6+8i)/2'), 'aPlusBi').msg, 'Right value; now write it as one real part plus one imaginary part: a + bi.');
  assert.deepEqual(AP.form.check(C('3+4i'), 'aPlusBi'), { ok: true, msg: '' });
  // exact reads a complex answer's decimal points too
  assert.equal(AP.form.check(C('3.0+4i'), 'exact').ok, false);
});
