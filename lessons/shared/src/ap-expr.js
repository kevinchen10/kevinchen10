// AP graph kit (expressions: parse, evaluate, compare): adds AP.expr to window.AP. Inlined only into lessons whose
// lesson.config.json says "course": "ap". Pure: it also loads in Node (module.exports is AP).
//
// FINAL API
//   AP.expr.parse(text, { vars: ['x'] }) -> { ok: true, ast } | { ok: false, at, msg }
//     at: the index in text where the problem is (text.length when something is missing at the end); msg says what is wrong.
//     Accepted: numbers (2, 0.5, .5), the variables in vars, + - * / ^ and the Unicode − × ÷ · ⋅; implicit multiplication
//     (2x, 2(x+1), (x+1)(x-1), x√x); sqrt(…), √(…), √x (√ takes the next factor only: √x+3 is √(x)+3, √x^2 is √(x^2));
//     |…|, abs(…), pi, π, e; sin cos tan asin acos atan ln log (log is base 10). Unary minus sits below ^ (-x^2 is -(x^2));
//     ^ is right-associative (2^3^2 is 2^9). Scientific notation is not read: 1e-3 is 1·e − 3.
//     AST nodes: {t:'num',v} | {t:'var',n} | {t:'op',op,a,b} (op one of + - * / ^) | {t:'neg',a} | {t:'fn',f,a}
//     (f one of sqrt abs sin cos tan asin acos atan ln log); π and e are {t:'num'} nodes that also carry their name (c).
//   AP.expr.evaluate(ast, { x }) -> number: NaN outside the domain (a square root or logarithm of a negative, a division by
//     0, any step that is not finite). It never throws.
//   AP.expr.toTex(ast) -> KaTeX: true minus signs (U+2212), \sqrt{}, \left|\right|, \frac{}{}, \left(\right).
//   AP.expr.same(a, b, { lo: -10, hi: 10, n: 40, v: 'x' }) -> boolean: a and b agree as functions. They are sampled at the n
//     fixed points lo + (hi − lo)·((k + 0.5)/n + 0.0123·sin(k)) (never random). At each point: both finite and within
//     1e-9 + 1e-7·max(|a|, |b|) agree; both undefined are skipped; exactly one defined means their domains differ, so they
//     are not the same. At least 6 points must agree.
(function (root) {
  const AP = root.AP || (root.AP = {});

  const FNS = ['sqrt', 'abs', 'asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'ln', 'log'];
  const WORDS = [...FNS, 'pi'].sort((a, b) => b.length - a.length);
  const OPS = { '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '×': '*', '·': '*', '⋅': '*', '/': '/', '÷': '/', '^': '^' };
  const err = (at, msg) => { const e = new Error(msg); e.at = at; e.parse = true; return e; };

  // ------------------------------------------------------------ tokens: { k, v, at }
  // k: 'num' | 'var' | 'const' | 'fn' | 'root' | 'op' | '(' | ')' | '|' | 'end'
  function tokenize(text, vars) {
    const out = [];
    let i = 0;
    while (i < text.length) {
      const ch = text[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        const m = /^[0-9]*\.?[0-9]*/.exec(text.slice(i))[0];
        if (m === '.') throw err(i, 'A decimal point needs a digit next to it');
        if (text[i + m.length] === '.') throw err(i + m.length, 'That number has two decimal points');
        out.push({ k: 'num', v: parseFloat(m), at: i });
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
    try { toks = tokenize(String(text), vars); } catch (e) { if (e.parse) return { ok: false, at: e.at, msg: e.message }; throw e; }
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
    const starts = (t) => t.k === 'num' || t.k === 'var' || t.k === 'const' || t.k === 'fn' || t.k === 'root' || t.k === '(' || (t.k === '|' && absDepth === 0);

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
      if (t.k === 'num') { next(); return { t: 'num', v: t.v }; }
      if (t.k === 'const') { next(); return { t: 'num', v: t.v, c: t.c }; }
      if (t.k === 'var') { next(); return { t: 'var', n: t.v }; }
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

  AP.expr = { parse, evaluate, same, toTex };
  if (typeof module !== 'undefined' && module.exports) module.exports = AP;
})(typeof window !== 'undefined' ? window : globalThis);
