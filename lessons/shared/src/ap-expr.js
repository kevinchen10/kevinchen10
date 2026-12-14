// AP graph kit (expressions: parse, evaluate, compare): adds AP.expr to window.AP. Inlined only into lessons whose
// lesson.config.json says "course": "ap". Pure: it also loads in Node (module.exports is AP).
//
// FINAL API
//   AP.expr.parse(text, { vars: ['x'], complex: false }) -> { ok: true, ast } | { ok: false, at, msg }
//     at: the index in text where the problem is (text.length when something is missing at the end); msg says what is wrong.
//     Accepted: numbers (2, 0.5, .5), the variables in vars, + - * / ^ and the Unicode − × ÷ · ⋅; implicit multiplication
//     (2x, 2(x+1), (x+1)(x-1), x√x); sqrt(…), √(…), √x (√ takes the next factor only: √x+3 is √(x)+3, √x^2 is √(x^2));
//     |…|, abs(…), pi, π, e; sin cos tan asin acos atan ln log (log is base 10). Unary minus sits below ^ (-x^2 is -(x^2));
//     ^ is right-associative (2^3^2 is 2^9). Scientific notation is not read: 1e-3 is 1·e − 3.
//     complex: true (and 'i' not in vars) reads the letter i as the imaginary unit, a node {t:'i'}: a factor like a number, so
//     4i, i√2, 3i/5, (2+i)i and i^3 parse. Without it, i is "This answer has no “i” in it" as before.
//     AST nodes: {t:'num',v} (dec: true when it was typed with a decimal point) | {t:'var',n} | {t:'op',op,a,b} (op one of + - * / ^) | {t:'neg',a} | {t:'fn',f,a}
//     (f one of sqrt abs sin cos tan asin acos atan ln log) | {t:'i'}; π and e are {t:'num'} nodes that also carry their name (c).
//   AP.expr.evaluate(ast, { x }) -> number: NaN outside the domain (a square root or logarithm of a negative, a division by
//     0, any step that is not finite, any tree with an i: evaluate, same, coeffs and the real forms stay real). It never throws.
//   AP.expr.toTex(ast) -> KaTeX: true minus signs (U+2212), \sqrt{}, \left|\right|, \frac{}{}, \left(\right).
//   AP.expr.same(a, b, { lo: -10, hi: 10, n: 40, v: 'x' }) -> boolean: a and b agree as functions. They are sampled at the n
//     fixed points lo + (hi − lo)·((k + 0.5)/n + 0.0123·sin(k)) (never random). At each point: both finite and within
//     1e-9 + 1e-7·max(|a|, |b|) agree; both undefined are skipped; exactly one defined means their domains differ, so they
//     are not the same. At least 6 points must agree.
//   AP.expr.parseEq(text, { vars: ['x', 'y'] }) -> { ok: true, left, right } | { ok: false, at, msg }: an equation, each side
//     read by parse with vars. No "=" and no y (the second of vars): read as y = text; no "=" with a y: "Type a whole equation,
//     with an = sign" (at the end); two or more: "Use one = sign" (at the second); an empty side: "Something is missing
//     before “=”" (at the =) or "… after “=”" (at the end); a side's own parse problem keeps its place in the whole text.
//   AP.expr.sameEq(a, b, { lo: -10, hi: 10, n: 40, vars: ['x', 'y'] }) -> boolean: two parsed equations are the same when
//     g = left − right of one is a nonzero constant multiple of the other's at the points AP.expr.eqPoints gives (points where
//     either is undefined are skipped; at least 12 must remain): c = g_a/g_b where |g_b| is largest (false if |g_b| < 1e-9,
//     c not finite or |c| < 1e-12, so 0 = 0 is never the same), then |g_a − c·g_b| ≤ 1e-9 + 1e-7·max(|g_a|, |c·g_b|) at
//     every point. Lines and circles: exactly "the same solution points"; y = x and y³ = x³ are judged different.
//   AP.expr.eqPoints({ lo, hi, n }) -> [[x, y], …]: n fixed points over [lo, hi]²: x_k as in same, y_k = lo + (hi − lo)·
//     ((j + 0.5)/n + 0.0123·cos(1.7k)), j = 7k mod n.
//   AP.poly.coeffs(ast, v = 'x', { maxDeg: 8 }) -> [a0, a1, …] | null: the coefficients of a polynomial in v, or null when the
//     expression is not one (of degree maxDeg or less). It evaluates at v = 0 … maxDeg, takes forward differences, turns them
//     into monomial coefficients, rounds each to the nearest integer when within 1e-9, then checks the result against the
//     expression at v = 0.5, −1.7 and 2.3 (within 1e-9 + 1e-9·|value|). Trailing zeros are dropped (the zero polynomial is
//     [0]). It never throws.
//   AP.cx.evaluate(ast) -> [re, im]: [NaN, NaN] outside the domain; never throws. Numbers, π, e, i; + − × ÷ (÷ by 0 is NaN);
//     a minus; ^ with a whole exponent n, |n| ≤ 64, by repeated multiplication (n < 0: the reciprocal; i^30 is −1 exactly),
//     else only a real base and a real exponent (Math.pow, as evaluate); √ of a real: ≥ 0 the real root, < 0 i√|v| (the
//     principal root); √ of a non-real: NaN; |z| the modulus; the other functions only on a real argument. ("Real" allows
//     an imaginary part of float noise, 1e-12·(1 + |re|).) A variable gives NaN: complex answers are numbers.
//   AP.cx.same(a, b) -> boolean: both finite, and the real parts and the imaginary parts each within
//     1e-9 + 1e-7·max(|a|, |b|) (moduli).
//   AP.form.check(ast, name, { v: 'x' }) -> { ok, msg }: does the answer have the form `name`? msg is '' when ok, else the
//     "Right value; now …" text (AP.answer shows it in white); oneFraction's depends on what is missing. Names:
//     'exact'           no number typed with a decimal point.
//     'noAbs'           no absolute value (|…| or abs).
//     'simplestRadical' every √ of a whole number (a constant inside that evaluates to one) has no square factor > 1; no √ in
//                       a denominator; no two terms of the top-level sum with the same radical part (the product of their
//                       radicands; terms with no root share the part 1, and their letters must match too).
//     'factored'        after a leading minus, a product of at least two factors, or a power G^n (n a whole number ≥ 2) of a
//                       sum. Every factor is a constant, or G or G^n with G a polynomial in v with whole-number coefficients:
//                       a monomial (3x, x²), or one whose coefficients have no common factor > 1 and, at degree 2 or 3, no
//                       rational root. (Degree 4 and up: only the common-factor check.)
//     'oneFraction'     after a leading minus, one fraction T/B (or T alone, B = 1) whose top T and bottom B have no division by
//                       anything with a letter in it (so no fraction in a sum, no compound fraction, no product of fractions)
//                       and are polynomials in v (AP.poly.coeffs, degree ≤ 12; B not 0), with no common factor: their
//                       polynomial GCD (Euclid in floating point, each remainder scaled to a largest |coefficient| of 1,
//                       coefficients under 1e-9 dropped) is a constant, and when both have whole-number coefficients those
//                       coefficients share no whole-number factor > 1. Its message says what is missing: "… write it as one
//                       fraction, a single top over a single bottom." or "… cancel the common factor x − 3 from the top and
//                       the bottom." (the factor named when it has small whole-number coefficients and degree ≤ 4).
//     'aPlusBi'         the top-level sum has at most two terms (a minus in front belongs to its term): at most one with no i
//                       (the real part) and at most one with exactly one i, reached from the term's root only through ·, a
//                       minus and the top of a fraction (4i, 11i/5, (11/5)i, 5i√2, −i); each term with its i read as 1 is a
//                       real number (so √(−16) and √(−4)·i fail). Either order. (6 + 8i)/2, 3 + 2i + 2i, i², −(3 + 4i) fail.
//     An unknown name throws.
(function (root) {
  const AP = root.AP || (root.AP = {});

  const FNS = ['sqrt', 'abs', 'asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'ln', 'log'];
  const WORDS = [...FNS, 'pi'].sort((a, b) => b.length - a.length);
  const OPS = { '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '×': '*', '·': '*', '⋅': '*', '/': '/', '÷': '/', '^': '^' };
  const err = (at, msg) => { const e = new Error(msg); e.at = at; e.parse = true; return e; };

  // ------------------------------------------------------------ tokens: { k, v, at }
  // k: 'num' | 'var' | 'const' | 'imag' | 'fn' | 'root' | 'op' | '(' | ')' | '|' | 'end'
  function tokenize(text, vars, complex) {
    const out = [];
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        const m = /^[0-9]*\.?[0-9]*/.exec(text.slice(i))[0];
        if (m === '.') throw err(i, 'A decimal point needs a digit next to it');
        if (text[i + m.length] === '.') throw err(i + m.length, 'That number has two decimal points');
        out.push({ k: 'num', v: parseFloat(m), dec: m.includes('.'), at: i });
        i += m.length;
        continue;
      }
      if (OPS[ch]) { out.push({ k: 'op', v: OPS[ch], at: i }); i++; continue; }
      if (ch === '(' || ch === '[') { out.push({ k: '(', at: i }); i++; continue; }
      if (ch === ')' || ch === ']') { out.push({ k: ')', at: i }); i++; continue; }
      if (ch === '|') { out.push({ k: '|', at: i }); i++; continue; }
      if (ch === '√') { out.push({ k: 'root', at: i }); i++; continue; }
      if (ch === 'π') { out.push({ k: 'const', v: Math.PI, c: 'pi', at: i }); i++; continue; }
      if (/[A-Za-z]/.test(ch)) {
        const rest = text.slice(i).toLowerCase();
        const w = WORDS.find((x) => rest.startsWith(x));
        if (w === 'pi') { out.push({ k: 'const', v: Math.PI, c: 'pi', at: i }); i += 2; continue; }
        if (w) { out.push({ k: w === 'sqrt' ? 'root' : 'fn', v: w, at: i }); i += w.length; continue; }
        if (vars.includes(ch)) { out.push({ k: 'var', v: ch, at: i }); i++; continue; }
        if (complex && ch === 'i') { out.push({ k: 'imag', at: i }); i++; continue; }
        if (ch === 'e') { out.push({ k: 'const', v: Math.E, c: 'e', at: i }); i++; continue; }
        throw err(i, `This answer has no “${ch}” in it${vars.length ? ` (use ${vars.join(', ')})` : ''}`);
      }
      throw err(i, `“${ch}” can’t be used here`);
    }
    out.push({ k: 'end', at: text.length });
    return out;
  }

  // ------------------------------------------------------------ recursive descent
  function parse(text, opts = {}) {
    const vars = opts.vars || ['x'];
    let toks;
    try { toks = tokenize(String(text), vars, !!opts.complex); } catch (e) { if (e.parse) return { ok: false, at: e.at, msg: e.message }; throw e; }
    let p = 0, absDepth = 0;
    const peek = () => toks[p];
    const next = () => toks[p++];
    const shown = (t) => (!t ? '' : t.k === 'op' ? (t.v === '-' ? '−' : t.v) : t.k === 'root' ? '√' : t.k === 'fn' ? t.v : t.k === '(' ? '(' : t.k === '|' ? '|' : '');
    // something should start here and doesn't
    const missing = () => {
      const t = peek(), what = shown(toks[p - 1]);
      if (t.k === 'end') return err(t.at, what ? `Something is missing after “${what}”` : 'Type an answer');
      if (t.k === ')' && p === 0) return err(t.at, 'This “)” has no “(”');
      return err(t.at, what ? `Something is missing after “${what}”` : `Something is missing before “${shown(t) || t.k}”`);
    };
    // can this token start a factor (implicit multiplication)? A bar does only outside |…|, where it can't be the closing one.
    const starts = (t) => t.k === 'num' || t.k === 'var' || t.k === 'const' || t.k === 'imag' || t.k === 'fn' || t.k === 'root' || t.k === '(' || (t.k === '|' && absDepth === 0);

    function expr() {
      let a = term();
      while (peek().k === 'op' && (peek().v === '+' || peek().v === '-')) {
        const op = next().v;
        a = { t: 'op', op, a, b: term() };
      }
      return a;
    }
    function term() {
      let a = unary();
      for (;;) {
        const t = peek();
        if (t.k === 'op' && (t.v === '*' || t.v === '/')) { next(); a = { t: 'op', op: t.v, a, b: unary() }; continue; }
        if (starts(t)) { a = { t: 'op', op: '*', a, b: power() }; continue; }
        return a;
      }
    }
    function unary() {
      const t = peek();
      if (t.k === 'op' && t.v === '-') { next(); return { t: 'neg', a: unary() }; }
      if (t.k === 'op' && t.v === '+') { next(); return unary(); }
      return power();
    }
    function power() {
      const base = primary();
      if (peek().k === 'op' && peek().v === '^') { next(); return { t: 'op', op: '^', a: base, b: unary() }; }
      return base;
    }
    function group(close) {
      next();
      const a = expr();
      if (peek().k !== close) {
        if (peek().k === 'end') throw err(peek().at, close === ')' ? 'A “)” is missing' : 'A closing “|” is missing');
        throw err(peek().at, 'Something does not fit here');
      }
      next();
      return a;
    }
    function primary() {
      const t = peek();
      if (t.k === 'num') { next(); return t.dec ? { t: 'num', v: t.v, dec: true } : { t: 'num', v: t.v }; }
      if (t.k === 'const') { next(); return { t: 'num', v: t.v, c: t.c }; }
      if (t.k === 'var') { next(); return { t: 'var', n: t.v }; }
      if (t.k === 'imag') { next(); return { t: 'i' }; }
      if (t.k === '(') return group(')');
      if (t.k === '|') { absDepth++; try { return { t: 'fn', f: 'abs', a: group('|') }; } finally { absDepth--; } }
      if (t.k === 'root' || t.k === 'fn') {
        next();
        if (peek().k === 'end') throw err(peek().at, `Something is missing after “${shown(t)}”`);
        return { t: 'fn', f: t.k === 'root' ? 'sqrt' : t.v, a: power() };
      }
      throw missing();
    }
    try {
      const ast = expr();
      const t = peek();
      if (t.k === 'end') return { ok: true, ast };
      if (t.k === ')') return { ok: false, at: t.at, msg: 'This “)” has no “(”' };
      if (t.k === '|') return { ok: false, at: t.at, msg: 'This “|” has no partner' };
      return { ok: false, at: t.at, msg: 'Something does not fit here' };
    } catch (e) {
      if (e.parse) return { ok: false, at: e.at, msg: e.message };
      throw e;
    }
  }

  // ------------------------------------------------------------ evaluate
  const fin = (v) => (Number.isFinite(v) ? v : NaN);
  const FN = {
    sqrt: (v) => (v < 0 ? NaN : Math.sqrt(v)), abs: Math.abs, sin: Math.sin, cos: Math.cos, tan: Math.tan,
    asin: Math.asin, acos: Math.acos, atan: Math.atan,
    ln: (v) => (v <= 0 ? NaN : Math.log(v)), log: (v) => (v <= 0 ? NaN : Math.log10(v)),
  };
  function ev(n, env) {
    switch (n.t) {
      case 'num': return n.v;
      case 'var': return fin(env[n.n]);
      case 'neg': return -ev(n.a, env);
      case 'fn': { const a = ev(n.a, env); return Number.isNaN(a) ? NaN : fin(FN[n.f](a)); }
      case 'op': {
        const a = ev(n.a, env), b = ev(n.b, env);
        if (Number.isNaN(a) || Number.isNaN(b)) return NaN;
        if (n.op === '+') return fin(a + b);
        if (n.op === '-') return fin(a - b);
        if (n.op === '*') return fin(a * b);
        if (n.op === '/') return b === 0 ? NaN : fin(a / b);
        if (n.op === '^') return fin(Math.pow(a, b));
        return NaN;
      }
      default: return NaN;
    }
  }
  function evaluate(ast, env = {}) {
    try { return ev(ast, env); } catch (e) { return NaN; }
  }

  // ------------------------------------------------------------ same
  function same(a, b, o = {}) {
    const lo = o.lo ?? -10, hi = o.hi ?? 10, n = o.n ?? 40, v = o.v || 'x';
    let agree = 0;
    for (let k = 0; k < n; k++) {
      const x = lo + (hi - lo) * ((k + 0.5) / n + 0.0123 * Math.sin(k));
      const ya = evaluate(a, { [v]: x }), yb = evaluate(b, { [v]: x });
      const fa = Number.isFinite(ya), fb = Number.isFinite(yb);
      if (!fa && !fb) continue;
      if (fa !== fb) return false;
      if (Math.abs(ya - yb) > 1e-9 + 1e-7 * Math.max(Math.abs(ya), Math.abs(yb))) return false;
      agree++;
    }
    return agree >= 6;
  }

  // ------------------------------------------------------------ equations in x and y
  // the letter of "y = …": the second of vars
  function parseEq(text, o = {}) {
    const vars = o.vars || ['x', 'y'], yv = vars[1] || 'y';
    text = String(text);
    const eqs = [...text].map((c, i) => (c === '=' ? i : -1)).filter((i) => i >= 0);
    if (eqs.length > 1) return { ok: false, at: eqs[1], msg: 'Use one = sign' };
    if (!eqs.length) {
      const r = parse(text, { vars });
      if (!r.ok) return r;
      if (some(r.ast, (m) => m.t === 'var' && m.n === yv)) return { ok: false, at: text.length, msg: 'Type a whole equation, with an = sign' };
      return { ok: true, left: { t: 'var', n: yv }, right: r.ast };
    }
    const k = eqs[0], L = text.slice(0, k), R = text.slice(k + 1);
    if (!L.trim()) return { ok: false, at: k, msg: 'Something is missing before “=”' };
    if (!R.trim()) return { ok: false, at: text.length, msg: 'Something is missing after “=”' };
    const l = parse(L, { vars });
    if (!l.ok) return l;
    const r = parse(R, { vars });
    if (!r.ok) return { ok: false, at: r.at + k + 1, msg: r.msg };
    return { ok: true, left: l.ast, right: r.ast };
  }
  // n fixed points spread over the square [lo, hi]²: x as in same(), y reordered by j = 7k mod n
  function eqPoints(o = {}) {
    const lo = o.lo ?? -10, hi = o.hi ?? 10, n = o.n ?? 40, out = [];
    for (let k = 0; k < n; k++) {
      const j = (7 * k) % n;
      out.push([lo + (hi - lo) * ((k + 0.5) / n + 0.0123 * Math.sin(k)), lo + (hi - lo) * ((j + 0.5) / n + 0.0123 * Math.cos(1.7 * k))]);
    }
    return out;
  }
  // the same equation: left − right of one is a nonzero constant multiple of the other's at every sample point
  function sameEq(a, b, o = {}) {
    const [xv, yv] = o.vars || ['x', 'y'];
    const g = (e, env) => { const l = evaluate(e.left, env), r = evaluate(e.right, env); return Number.isFinite(l) && Number.isFinite(r) ? l - r : NaN; };
    const pts = [];
    for (const [x, y] of eqPoints(o)) {
      const env = { [xv]: x, [yv]: y }, ga = g(a, env), gb = g(b, env);
      if (Number.isFinite(ga) && Number.isFinite(gb)) pts.push([ga, gb]);
    }
    if (pts.length < 12) return false;
    const [ga0, gb0] = pts.reduce((m, p) => (Math.abs(p[1]) > Math.abs(m[1]) ? p : m));
    if (Math.abs(gb0) < 1e-9) return false;
    const c = ga0 / gb0;
    if (!Number.isFinite(c) || Math.abs(c) < 1e-12) return false;
    return pts.every(([ga, gb]) => Math.abs(ga - c * gb) <= 1e-9 + 1e-7 * Math.max(Math.abs(ga), Math.abs(c * gb)));
  }

  // ------------------------------------------------------------ toTex
  const MINUS = '−';
  const numTex = (v) => String(Math.round(v * 1e10) / 1e10 || 0).replace('-', MINUS);
  const FTEX = { sin: '\\sin', cos: '\\cos', tan: '\\tan', asin: '\\sin^{-1}', acos: '\\cos^{-1}', atan: '\\tan^{-1}', ln: '\\ln', log: '\\log' };
  const isSum = (n) => n.t === 'op' && (n.op === '+' || n.op === '-');
  const paren = (s) => `\\left(${s}\\right)`;
  const plainNum = (n) => n.t === 'num' && !n.c;
  function toTex(n) {
    switch (n.t) {
      case 'num': return n.c === 'pi' ? '\\pi' : n.c === 'e' ? 'e' : numTex(n.v);
      case 'var': return n.n;
      case 'i': return 'i';
      case 'neg': { const a = toTex(n.a); return MINUS + (isSum(n.a) || n.a.t === 'neg' ? paren(a) : a); }
      case 'fn':
        if (n.f === 'sqrt') return `\\sqrt{${toTex(n.a)}}`;
        if (n.f === 'abs') return `\\left|${toTex(n.a)}\\right|`;
        return `${FTEX[n.f]}${paren(toTex(n.a))}`;
      case 'op': {
        if (n.op === '+') return `${toTex(n.a)} + ${toTex(n.b)}`;
        if (n.op === '-') { const b = toTex(n.b); return `${toTex(n.a)} ${MINUS} ${isSum(n.b) || n.b.t === 'neg' ? paren(b) : b}`; }
        if (n.op === '/') return `\\frac{${toTex(n.a)}}{${toTex(n.b)}}`;
        if (n.op === '^') {
          const base = toTex(n.a);
          const wrap = n.a.t === 'op' || n.a.t === 'neg' || (n.a.t === 'num' && n.a.v < 0) || (n.a.t === 'fn' && n.a.f !== 'sqrt' && n.a.f !== 'abs');
          return `${wrap ? paren(base) : base}^{${toTex(n.b)}}`;
        }
        // multiplication: side by side, with a dot before a plain number (2·3, x·2)
        const a = isSum(n.a) ? paren(toTex(n.a)) : toTex(n.a);
        const bt = toTex(n.b), b = isSum(n.b) || n.b.t === 'neg' ? paren(bt) : bt;
        const numNext = plainNum(n.b) || (n.b.t === 'op' && n.b.op === '^' && plainNum(n.b.a));
        return numNext ? `${a} \\cdot ${b}` : `${a}${b}`;
      }
      default: return '';
    }
  }

  // ------------------------------------------------------------ polynomials
  const fact = (k) => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
  function coeffs(ast, v = 'x', o = {}) {
    try {
      if (!ast || typeof ast !== 'object') return null;
      const maxDeg = o.maxDeg ?? 8, n = maxDeg + 1;
      const at = (x) => evaluate(ast, { [v]: x });
      const ys = [];
      for (let k = 0; k < n; k++) { const y = at(k); if (!Number.isFinite(y)) return null; ys.push(y); }
      // forward differences at 0: f(x) = Σ Δᵏf(0)·C(x, k), C(x, k) = x(x − 1)…(x − k + 1)/k!
      const d = [];
      let row = ys.slice();
      for (let k = 0; k < n; k++) { d.push(row[0]); row = row.slice(1).map((y, i) => y - row[i]); }
      const out = new Array(n).fill(0);
      let fall = [1]; // x(x − 1)…(x − k + 1), lowest power first
      for (let k = 0; k < n; k++) {
        if (k > 0) { const nf = new Array(fall.length + 1).fill(0); fall.forEach((c, i) => { nf[i + 1] += c; nf[i] -= (k - 1) * c; }); fall = nf; }
        const f = d[k] / fact(k);
        fall.forEach((c, i) => { out[i] += f * c; });
      }
      const cs = out.map((c) => { const r = Math.round(c); if (Math.abs(c - r) <= 1e-9) return r === 0 ? 0 : r; return Math.round(c * 1e12) / 1e12; });
      const poly = (x) => cs.reduceRight((acc, c) => acc * x + c, 0);
      for (const x of [0.5, -1.7, 2.3]) {
        const y = at(x), p = poly(x);
        if (!Number.isFinite(y) || Math.abs(y - p) > 1e-9 + 1e-9 * Math.abs(y)) return null;
      }
      while (cs.length > 1 && cs[cs.length - 1] === 0) cs.pop();
      return cs;
    } catch (e) {
      return null;
    }
  }

  // ------------------------------------------------------------ answer forms
  const FORM_MSG = {
    exact: 'Right value; now give it exactly, without decimals.',
    noAbs: 'Right value; now write it without the absolute value bars.',
    simplestRadical: 'Right value; now take every square out of the roots and combine like roots.',
    factored: 'Right value; now write it as a product of factors that can’t be factored further.',
    oneFraction: 'Right value; now write it as one fraction, a single top over a single bottom.',
    aPlusBi: 'Right value; now write it as one real part plus one imaginary part: a + bi.',
  };
  const some = (n, pred) => !!n && (pred(n) || (n.a ? some(n.a, pred) : false) || (n.b ? some(n.b, pred) : false));
  const hasVar = (n) => some(n, (m) => m.t === 'var');
  const isInt = (x) => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-9;
  // the factors of a product (a neg inside contributes −1), and of a sum its terms (a minus folds into the term)
  const factorsOf = (n) => (n.t === 'op' && n.op === '*' ? [...factorsOf(n.a), ...factorsOf(n.b)] : n.t === 'neg' ? [{ t: 'num', v: -1 }, ...factorsOf(n.a)] : [n]);
  const termsOf = (n) => (n.t === 'op' && n.op === '+' ? [...termsOf(n.a), ...termsOf(n.b)] : n.t === 'op' && n.op === '-' ? [...termsOf(n.a), ...termsOf(n.b)] : n.t === 'neg' ? termsOf(n.a) : [n]);
  const squareFree = (k) => { for (let d = 2; d * d <= k; d++) if (k % (d * d) === 0) return false; return true; };
  function simplestRadical(ast) {
    // (1) no square factor under a root of a whole number
    if (some(ast, (m) => m.t === 'fn' && m.f === 'sqrt' && !hasVar(m.a) && (() => { const r = evaluate(m.a); return isInt(r) && r > 0 && !squareFree(Math.round(r)); })())) return false;
    // (2) no root in a denominator
    if (some(ast, (m) => m.t === 'op' && m.op === '/' && some(m.b, (q) => q.t === 'fn' && q.f === 'sqrt'))) return false;
    // (3) like roots combined: the terms' radical parts differ
    const seen = new Set();
    for (const t of termsOf(ast)) {
      let rad = 1;
      const letters = [];
      const walk = (n) => {
        if (n.t === 'op' && (n.op === '*' || n.op === '/')) { walk(n.a); if (n.op === '*') walk(n.b); else if (hasVar(n.b)) letters.push('/' + toTex(n.b)); return; }
        if (n.t === 'neg') { walk(n.a); return; }
        if (n.t === 'fn' && n.f === 'sqrt') { if (hasVar(n.a)) letters.push(toTex(n)); else rad *= evaluate(n.a); return; }
        if (hasVar(n)) letters.push(toTex(n));
      };
      walk(t);
      const key = `${Math.round(rad * 1e9) / 1e9}|${letters.sort().join(',')}`;
      if (seen.has(key)) return false;
      seen.add(key);
    }
    return true;
  }
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const divisors = (k) => { k = Math.abs(k); const out = []; for (let d = 1; d <= k; d++) if (k % d === 0) out.push(d); return out; };
  // a rational root p/q of the integer polynomial cs (lowest power first)?
  function rationalRoot(cs) {
    if (cs[0] === 0) return true;
    const n = cs.length - 1;
    for (const p of divisors(cs[0])) for (const q of divisors(cs[n])) for (const s of [p, -p]) {
      let sum = 0;
      for (let k = 0; k <= n; k++) sum += cs[k] * s ** k * q ** (n - k);
      if (sum === 0) return true;
    }
    return false;
  }
  function irreducible(G, v) {
    const cs = coeffs(G, v);
    if (!cs || !cs.every(Number.isInteger)) return false;
    const deg = cs.length - 1;
    if (deg < 1) return true;
    if (cs.filter((c) => c !== 0).length === 1) return true; // a monomial: a number times a power of v
    if (cs.reduce((g, c) => gcd(g, c), 0) !== 1) return false;
    if ((deg === 2 || deg === 3) && rationalRoot(cs)) return false;
    return true;
  }
  const isSumNode = (n) => n.t === 'op' && (n.op === '+' || n.op === '-');
  const intPow = (n) => n.t === 'op' && n.op === '^' && !hasVar(n.b) && isInt(evaluate(n.b)) && evaluate(n.b) >= 2;
  function factored(ast, v) {
    let e = ast;
    while (e.t === 'neg') e = e.a;
    const fs = factorsOf(e);
    if (fs.length < 2 && !(intPow(e) && isSumNode(e.a))) return false;
    return fs.every((f) => {
      if (!hasVar(f)) return Number.isFinite(evaluate(f));
      return irreducible(intPow(f) ? f.a : f, v);
    });
  }
  // oneFraction: polynomials as coefficient arrays (lowest power first), their greatest common divisor in floating point
  const trimP = (p) => { const q = p.slice(); while (q.length > 1 && q[q.length - 1] === 0) q.pop(); return q; };
  const zeroP = (p) => p.every((c) => c === 0);
  // scaled so the largest |coefficient| is 1, and coefficients under 1e-9 of it dropped
  const unitP = (p) => { const m = Math.max(...p.map(Math.abs)); return m ? trimP(p.map((c) => (Math.abs(c / m) < 1e-9 ? 0 : c / m))) : [0]; };
  function modP(a, b) {
    const r = a.slice(), db = b.length - 1, lb = b[db];
    for (let i = r.length - 1; i >= db; i--) { const f = r[i] / lb; for (let j = 0; j <= db; j++) r[i - db + j] -= f * b[j]; r[i] = 0; }
    return trimP(r.slice(0, Math.max(db, 1)).map((c) => (Math.abs(c) < 1e-9 ? 0 : c)));
  }
  function gcdP(a, b) {
    a = unitP(a); b = unitP(b);
    while (!zeroP(b)) { const r = modP(a, b); a = b; b = zeroP(r) ? [0] : unitP(r); }
    return a;
  }
  // a common factor as words: a whole number, or a polynomial with small whole-number coefficients (x − 3, 2x + 1, x² + 1)
  const SUP = { 2: '²', 3: '³', 4: '⁴' };
  function factorWords(content, g, v) {
    if (g.length < 2) return content > 1 ? String(content) : '';
    if (g.length > 5) return '';
    let cs = null;
    for (let m = 1; m <= 12 && !cs; m++) {
      const t = g.map((c) => (c / g[g.length - 1]) * m);
      if (t.every((c) => Math.abs(c - Math.round(c)) < 1e-6)) cs = t.map((c) => Math.round(c) || 0);
    }
    if (!cs) return '';
    const k = cs.reduce((acc, c) => gcd(acc, c), 0);
    cs = cs.map((c) => (c / k) * content);
    let out = '';
    for (let d = cs.length - 1; d >= 0; d--) {
      const c = cs[d];
      if (!c) continue;
      const a = Math.abs(c), mono = d === 0 ? String(a) : `${a === 1 ? '' : a}${v}${d > 1 ? SUP[d] : ''}`;
      out += out ? ` ${c < 0 ? MINUS : '+'} ${mono}` : `${c < 0 ? MINUS : ''}${mono}`;
    }
    return out;
  }
  // a division whose bottom has the variable in it: what makes a fraction a fraction
  const hasFrac = (n) => some(n, (m) => m.t === 'op' && m.op === '/' && hasVar(m.b));
  const ONE_MSG = 'Right value; now write it as one fraction, a single top over a single bottom.';
  function oneFraction(ast, v) {
    let e = ast;
    while (e.t === 'neg') e = e.a;
    const [top, bottom] = e.t === 'op' && e.op === '/' ? [e.a, e.b] : [e, null];
    if (hasFrac(top) || (bottom && hasFrac(bottom))) return ONE_MSG;
    const N = coeffs(top, v, { maxDeg: 12 }), D = bottom ? coeffs(bottom, v, { maxDeg: 12 }) : [1];
    if (!N || !D || zeroP(D)) return ONE_MSG;
    const g = gcdP(N, D);
    // a whole number both share, when both have whole-number coefficients
    const content = [...N, ...D].every(Number.isInteger) ? [...N, ...D].reduce((acc, c) => gcd(acc, c), 0) : 1;
    if (g.length < 2 && content <= 1) return true;
    const words = factorWords(content, g, v);
    return words ? `Right value; now cancel the common factor ${words} from the top and the bottom.` : 'Right value; now cancel the factor that the top and the bottom share.';
  }
  // aPlusBi: at most one term without i (the real part) and one with exactly one i, reached through ·, a minus and the top
  // of a fraction only (4i, 11i/5, (11/5)i, 5i√2, −i)
  const hasI = (n) => some(n, (m) => m.t === 'i');
  const sumTerms = (n) => (n.t === 'op' && (n.op === '+' || n.op === '-') ? [...sumTerms(n.a), ...sumTerms(n.b)] : [n]);
  function iPath(n) {
    if (n.t === 'i') return true;
    if (n.t === 'neg') return iPath(n.a);
    if (n.t === 'op' && n.op === '*') return hasI(n.a) ? iPath(n.a) : iPath(n.b);
    if (n.t === 'op' && n.op === '/') return !hasI(n.b) && iPath(n.a);
    return false;
  }
  // the tree with its i read as 1: a real number when a and b are (√(−4) is not)
  const iAsOne = (n) => (n.t === 'i' ? { t: 'num', v: 1 } : n.a ? Object.assign({}, n, { a: iAsOne(n.a) }, n.b ? { b: iAsOne(n.b) } : {}) : n);
  function aPlusBi(ast) {
    const terms = sumTerms(ast);
    if (terms.length > 2) return false;
    const im = terms.filter(hasI);
    if (im.length > 1 || terms.length - im.length > 1) return false;
    if (!terms.every((t) => Number.isFinite(evaluate(iAsOne(t))))) return false;
    return im.every((t) => { let k = 0; some(t, (m) => { if (m.t === 'i') k++; return false; }); return k === 1 && iPath(t); });
  }
  const FORMS = {
    exact: (ast) => !some(ast, (m) => m.t === 'num' && m.dec),
    noAbs: (ast) => !some(ast, (m) => m.t === 'fn' && m.f === 'abs'),
    simplestRadical,
    factored,
    oneFraction,
    aPlusBi,
  };
  // a form returns true (ok), false (not ok: its default message) or a string (not ok: that message, which says exactly
  // what is missing)
  function check(ast, name, o = {}) {
    const f = FORMS[name];
    if (!f) throw new Error(`AP.form.check: unknown form "${name}" (known: ${Object.keys(FORMS).join(', ')})`);
    let r = false;
    try { r = f(ast, o.v || 'x'); } catch (e) { r = false; }
    if (r === true) return { ok: true, msg: '' };
    return { ok: false, msg: typeof r === 'string' ? r : FORM_MSG[name] };
  }

  // ------------------------------------------------------------ complex numbers: [re, im]
  const CNAN = [NaN, NaN];
  const cfin = (z) => (Number.isFinite(z[0]) && Number.isFinite(z[1]) ? z : CNAN);
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  function cdiv(a, b) {
    const d = b[0] * b[0] + b[1] * b[1];
    if (d === 0) return CNAN;
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  }
  // real within float noise
  const isReal = (z) => Math.abs(z[1]) <= 1e-12 * (1 + Math.abs(z[0]));
  function cpow(a, b) {
    if (!isReal(b)) return CNAN;
    const n = b[0];
    if (isInt(n) && Math.abs(n) <= 64) {
      let r = [1, 0];
      for (let k = 0; k < Math.abs(Math.round(n)); k++) r = cmul(r, a);
      return n < 0 ? cdiv([1, 0], r) : r;
    }
    return isReal(a) ? [Math.pow(a[0], n), 0] : CNAN;
  }
  function cev(n) {
    switch (n.t) {
      case 'num': return [n.v, 0];
      case 'i': return [0, 1];
      case 'neg': { const a = cev(n.a); return [-a[0], -a[1]]; }
      case 'fn': {
        const a = cev(n.a);
        if (Number.isNaN(a[0]) || Number.isNaN(a[1])) return CNAN;
        if (n.f === 'abs') return [Math.hypot(a[0], a[1]), 0];
        if (!isReal(a)) return CNAN;
        if (n.f === 'sqrt') return a[0] < 0 ? [0, Math.sqrt(-a[0])] : [Math.sqrt(a[0]), 0];
        return [FN[n.f](a[0]), 0];
      }
      case 'op': {
        const a = cev(n.a), b = cev(n.b);
        if ([...a, ...b].some(Number.isNaN)) return CNAN;
        if (n.op === '+') return [a[0] + b[0], a[1] + b[1]];
        if (n.op === '-') return [a[0] - b[0], a[1] - b[1]];
        if (n.op === '*') return cmul(a, b);
        if (n.op === '/') return cdiv(a, b);
        if (n.op === '^') return cpow(a, b);
        return CNAN;
      }
      default: return CNAN; // a variable is not read: complex answers are numbers
    }
  }
  function cxEvaluate(ast) {
    try { return cfin(cev(ast)).slice(); } catch (e) { return [NaN, NaN]; }
  }
  function cxSame(a, b) {
    const za = cxEvaluate(a), zb = cxEvaluate(b);
    if (![...za, ...zb].every(Number.isFinite)) return false;
    const tol = 1e-9 + 1e-7 * Math.max(Math.hypot(za[0], za[1]), Math.hypot(zb[0], zb[1]));
    return Math.abs(za[0] - zb[0]) <= tol && Math.abs(za[1] - zb[1]) <= tol;
  }

  AP.expr = { parse, evaluate, same, toTex, parseEq, sameEq, eqPoints };
  AP.cx = { evaluate: cxEvaluate, same: cxSame };
  AP.poly = { coeffs };
  AP.form = { check };
  if (typeof module !== 'undefined' && module.exports) module.exports = AP;
})(typeof window !== 'undefined' ? window : globalThis);
