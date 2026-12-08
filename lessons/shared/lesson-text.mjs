// Reads the text a person sees out of a lesson's source, without running it: a small JavaScript tokenizer finds every string
// literal (quotes and templates, `${...}` parts read as "…"), and the brackets around each one tell what it is: which beat it
// belongs to, which object key holds it (learn, teach, text, ...) and which call it is passed to (say, Text, ...).
// Used by lint.mjs and taught.mjs.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ID_START = /[A-Za-z_$À-￿]/;
const ID_PART = /[\w$À-￿]/;
const KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'return', 'typeof', 'function', 'new', 'await', 'async', 'case', 'do', 'else', 'in', 'of', 'delete', 'void', 'throw', 'yield', 'instanceof', 'const', 'let', 'var']);
const REGEX_AFTER_WORD = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await', 'instanceof']);

const cook = (raw) => raw.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|\r\n|[\s\S])/g, (m, e) => {
  if (e.length > 1 && e[0] === 'u') return String.fromCodePoint(parseInt(e[1] === '{' ? e.slice(2, -1) : e.slice(1), 16));
  if (e.length === 3 && e[0] === 'x') return String.fromCharCode(parseInt(e.slice(1), 16));
  const map = { n: '\n', t: '\t', r: '\r', b: '\b', f: '\f', v: '\v', 0: '\0', '\n': '', '\r\n': '' };
  return e in map ? map[e] : e;
});

// Tokens: { type: 'str' | 'tpl' | 'ident' | 'num' | 'regex' | 'punct', value, line }.
export function tokenize(src) {
  const toks = [];
  let i = 0, line = 1;
  const n = src.length;
  const push = (t) => { toks.push(t); return t; };
  const regexOk = () => {
    const p = toks[toks.length - 1];
    if (!p) return true;
    if (p.type === 'punct') return !(p.value === ')' || p.value === ']' || p.value === '}');
    if (p.type === 'ident') return REGEX_AFTER_WORD.has(p.value);
    return false;
  };
  function lex(inTemplate) {
    let depth = 0;
    while (i < n) {
      const c = src[i];
      if (c === '\n') { line++; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r' || /\s/.test(c)) { i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') {
        const e = src.indexOf('*/', i + 2), end = e < 0 ? n : e + 2;
        for (let k = i; k < end; k++) if (src[k] === '\n') line++;
        i = end; continue;
      }
      if (c === '"' || c === "'") {
        const start = i, l0 = line; i++;
        let raw = '';
        while (i < n && src[i] !== c && src[i] !== '\n') { if (src[i] === '\\') { raw += src.slice(i, i + 2); if (src[i + 1] === '\n') line++; i += 2; } else raw += src[i++]; }
        i++;
        push({ type: 'str', value: cook(raw), line: l0, start });
        continue;
      }
      if (c === '`') { template(); continue; }
      if (c === '/' && regexOk()) {
        let k = i + 1, cls = false, ok = false;
        while (k < n && src[k] !== '\n') {
          if (src[k] === '\\') { k += 2; continue; }
          if (src[k] === '[') cls = true; else if (src[k] === ']') cls = false; else if (src[k] === '/' && !cls) { ok = true; break; }
          k++;
        }
        if (ok) { k++; while (k < n && /[a-z]/.test(src[k])) k++; push({ type: 'regex', value: src.slice(i, k), line }); i = k; continue; }
      }
      if (ID_START.test(c)) { let k = i + 1; while (k < n && ID_PART.test(src[k])) k++; push({ type: 'ident', value: src.slice(i, k), line }); i = k; continue; }
      if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1]))) { let k = i + 1; while (k < n && /[\w.]/.test(src[k])) k++; push({ type: 'num', value: src.slice(i, k), line }); i = k; continue; }
      if (inTemplate) {
        if (c === '{') depth++;
        else if (c === '}') { if (depth === 0) { i++; return; } depth--; }
      }
      if (c === '=' && src[i + 1] === '>') { push({ type: 'punct', value: '=>', line }); i += 2; continue; }
      if (c === '.' && src[i + 1] === '.' && src[i + 2] === '.') { push({ type: 'punct', value: '...', line }); i += 3; continue; }
      push({ type: 'punct', value: c, line });
      i++;
    }
  }
  function template() {
    const t = push({ type: 'tpl', value: '', line, start: i });
    i++;
    let cooked = '', raw = '';
    while (i < n && src[i] !== '`') {
      if (src[i] === '\\') { raw += src.slice(i, i + 2); i += 2; continue; }
      if (src[i] === '$' && src[i + 1] === '{') { cooked += cook(raw) + '…'; raw = ''; i += 2; lex(true); continue; }
      if (src[i] === '\n') line++;
      raw += src[i++];
    }
    i++;
    t.value = cooked + cook(raw);
  }
  lex(false);
  return toks;
}

// Every string literal of a source file with its context:
// { text, line, beat (id or null), key (innermost object key), path (object keys, outer first), callee, arg, decl, tpl }
// `decl` is the top-level declaration (const NAME / function NAME) holding a string that is outside every beat call.
// Also returns `beats` (ids in order, each with the names of the top-level declarations it reaches) and the raw tokens.
export function scan(src) {
  const toks = tokenize(src);
  const stack = [];
  const out = [];
  const beats = [];
  // the bracket depth of the beat calls: declarations at that depth are the file's top-level helpers and constants
  const isBeatCall = (k) => toks[k].type === 'ident' && toks[k].value === 'beat' && toks[k + 1] && toks[k + 1].value === '(' && toks[k + 2] && toks[k + 2].type === 'str' && !(toks[k - 1] && toks[k - 1].value === '.');
  let beatDepth = -1;
  { let d = 0; for (let k = 0; k < toks.length; k++) { const v = toks[k].type === 'punct' ? toks[k].value : ''; if (isBeatCall(k)) { beatDepth = d; break; } if (v === '(' || v === '[' || v === '{') d++; else if (v === ')' || v === ']' || v === '}') d--; } }
  const segs = []; // { kind: 'beat' | 'decl', name, idents: Set }
  let seg = null;
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k], prev = toks[k - 1], next = toks[k + 1];
    const depth = stack.length;
    if (t.type === 'ident' && depth === beatDepth) {
      if (isBeatCall(k)) {
        seg = { kind: 'beat', name: toks[k + 2].value, idents: new Set(), depth };
        segs.push(seg);
        beats.push(seg);
      } else if (['const', 'let', 'var', 'function', 'class'].includes(t.value) && (!prev || prev.value !== '.')) {
        let m = next;
        if (m && m.value === '*') m = toks[k + 2];
        seg = { kind: 'decl', name: m && m.type === 'ident' ? m.value : null, idents: new Set(), depth };
        segs.push(seg);
      }
    }
    if (seg && t.type === 'ident') {
      seg.idents.add(t.value);
      if (t.value === 'ask' && prev && prev.value === '.' && next && next.value === '(') seg.asks = true;
    }
    if (t.type === 'punct') {
      if (t.value === '(' || t.value === '[' || t.value === '{') {
        let callee = null;
        if (t.value === '(' && prev && prev.type === 'ident' && !KEYWORDS.has(prev.value)) callee = prev.value;
        const e = { ch: t.value, callee, arg: 0, key: null, firstIdent: next && next.type === 'ident' ? next.value : null };
        if (callee === 'beat' && next && next.type === 'str') e.beatId = next.value;
        stack.push(e);
      } else if (t.value === ')' || t.value === ']' || t.value === '}') {
        stack.pop();
      } else if (t.value === ',') {
        const top = stack[stack.length - 1];
        if (top) { top.arg++; if (top.ch === '{') top.key = null; }
      }
      continue;
    }
    const top = stack[stack.length - 1];
    if ((t.type === 'ident' || t.type === 'str' || t.type === 'num') && next && next.value === ':' && top && top.ch === '{' && prev && (prev.value === '{' || prev.value === ',')) {
      top.key = t.value;
      if (t.value === 'id' && toks[k + 2] && toks[k + 2].type === 'str') top.idVal = toks[k + 2].value;
      continue;
    }
    if (t.type === 'str' || t.type === 'tpl') {
      let beat = null, callee = null, arg = 0, firstIdent = null;
      for (let s = stack.length - 1; s >= 0; s--) if (stack[s].beatId) { beat = stack[s].beatId; break; }
      for (let s = stack.length - 1; s >= 0; s--) if (stack[s].ch === '(') { callee = stack[s].callee; arg = stack[s].arg; firstIdent = stack[s].firstIdent; break; }
      let key = null;
      for (let s = stack.length - 1; s >= 0; s--) { if (stack[s].ch === '{') { key = stack[s].key; break; } if (stack[s].ch === '(' ) break; }
      const path = stack.filter((s) => s.ch === '{' && s.key).map((s) => s.key);
      // the beat id itself is not text
      if (callee === 'beat' && arg === 0 && prev && prev.value === '(') continue;
      const objId = top && top.ch === '{' ? top.idVal || null : null;
      out.push({ text: t.value, line: t.line, beat, key, path, callee, arg, firstIdent, objId, tpl: t.type === 'tpl', seg: beat ? null : seg });
    }
  }
  // which declarations each beat reaches (directly or through other declarations)
  const declByName = new Map(segs.filter((s) => s.kind === 'decl' && s.name).map((s) => [s.name, s]));
  for (const b of beats) {
    const seen = new Set(), todo = [...b.idents];
    while (todo.length) {
      const id = todo.pop();
      if (seen.has(id) || !declByName.has(id)) continue;
      seen.add(id);
      for (const x of declByName.get(id).idents) if (!seen.has(x)) todo.push(x);
    }
    b.reaches = seen;
    b.asks = !!b.asks || [...seen].some((n) => declByName.get(n).asks);
  }
  // a string outside every beat belongs to the first beat that reaches its declaration
  for (const s of out) {
    if (s.beat || !s.seg) continue;
    if (s.seg.kind === 'decl' && s.seg.name) {
      s.decl = s.seg.name;
      const b = beats.find((x) => x.reaches.has(s.seg.name));
      if (b) s.beat = b.name;
    }
  }
  for (const s of out) delete s.seg;
  return { strings: out, beats: beats.map((b) => ({ id: b.name, reaches: b.reaches, idents: b.idents, asks: b.asks })), toks };
}

// TeX between $...$ removed (or kept as its commands), *stars* and other markup dropped: the words a person reads.
export const stripTex = (s) => s.replace(/\$[^$]*\$/g, ' ');
export const plain = (s) => stripTex(s).replace(/\*/g, '').replace(/\s+/g, ' ').trim();

const TEXT_KEYS = new Set(['learn', 'teach', 'ask', 'answer', 'text', 'tag', 'how', 'onScreen', 'predict', 'reveal', 'wrong', 'say', 'bigIdea', 'time', 'name', 'r', 'after', 'afterTeach', 'title']);
const TEXT_CALLS = new Set(['say', 'Text', 'T']);
// true when a string is something a person reads (and not a selector, a color, an id or a piece of TeX only)
export function readable(s) {
  const t = s.text;
  if (!t || !t.trim()) return false;
  if (/^\s*(#[0-9a-f]{3,8}|rgba?\(|\[data-|\.\/|\.\.\/|node:|https?:)/i.test(t)) return false;
  if (/=>|[{};]\s*$|^\s*[.#][\w-]+\s*$|\bpx\b|\bvar\(--/.test(t) && !/\$/.test(t)) return false;
  if (s.key && TEXT_KEYS.has(s.key)) return true;
  if (!s.key && s.callee && TEXT_CALLS.has(s.callee) && (s.callee === 'say' || s.arg === 0)) return /[A-Za-z]/.test(stripTex(t));
  const words = stripTex(t).match(/[A-Za-z’']{2,}/g) || [];
  return words.length >= 2 && /\s/.test(stripTex(t).trim());
}

// What kind of text a string is: 'learn', 'teach', 'ask', 'answer', 'say', 'say-teach', 'option' or 'text'.
export function kindOf(s) {
  if (['learn', 'teach', 'ask', 'answer'].includes(s.key) && s.callee === 'beat') return s.key;
  if (s.callee === 'say') {
    const a = s.firstIdent === 'ctx' && s.arg > 0 ? s.arg - 1 : s.arg;
    return a === 0 ? 'say' : 'say-teach';
  }
  if (s.key === 'afterTeach') return 'say-teach';
  if (s.key === 'after') return 'say';
  if (s.key === 'text' || s.key === 'tag') return 'option';
  if (s.key === 'teach') return 'teach';
  if (s.key === 'learn') return 'learn';
  return 'text';
}

// Every readable string of a lesson's src/lesson.js and src/guide.js:
// { file, where (beat id, or "guide <keys>", or "line N"), beat, kind, text, line }
export function lessonTexts(dir) {
  const out = [];
  const lf = join(dir, 'src', 'lesson.js'), gf = join(dir, 'src', 'guide.js');
  let beats = [], lessonScan = null;
  if (existsSync(lf)) {
    lessonScan = scan(readFileSync(lf, 'utf8'));
    beats = lessonScan.beats;
    for (const s of lessonScan.strings) {
      if (!readable(s)) continue;
      out.push({ file: 'lesson.js', where: s.beat || (s.decl ? `${s.decl} (line ${s.line})` : `line ${s.line}`), beat: s.beat, kind: kindOf(s), text: s.text, line: s.line, raw: s });
    }
  }
  if (existsSync(gf)) {
    for (const s of scan(readFileSync(gf, 'utf8')).strings) {
      if (!readable(s)) continue;
      const screens = s.path[s.path.length - 2] === 'screens';
      out.push({ file: 'guide.js', where: `guide ${s.path.join('.') || `line ${s.line}`}`, beat: screens ? s.key : null, kind: 'guide', text: s.text, line: s.line, raw: s });
    }
  }
  return { texts: out, beats, scan: lessonScan };
}

// All string literals (readable or not), for the banned-text rule: a name must not hide in a short string either.
export function allStrings(dir) {
  const out = [];
  for (const f of ['lesson.js', 'guide.js']) {
    const p = join(dir, 'src', f);
    if (!existsSync(p)) continue;
    for (const s of scan(readFileSync(p, 'utf8')).strings) out.push({ file: f, where: s.beat || (f === 'guide.js' ? `guide ${s.path.join('.') || `line ${s.line}`}` : `line ${s.line}`), text: s.text, line: s.line });
  }
  return out;
}

// The lesson's title: lesson.config.json, else root.LESSON = { title }.
export function lessonTitle(dir) {
  const cf = join(dir, 'lesson.config.json');
  if (existsSync(cf)) { try { const t = JSON.parse(readFileSync(cf, 'utf8')).title; if (t) return t; } catch (e) { /* fall through */ } }
  const lf = join(dir, 'src', 'lesson.js');
  if (existsSync(lf)) { const m = readFileSync(lf, 'utf8').match(/LESSON\s*=\s*\{\s*title:\s*(['"`])(.*?)\1/); if (m) return cook(m[2]); }
  return null;
}
