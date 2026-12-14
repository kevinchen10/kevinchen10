// What the course has taught before a lesson, read from the earlier lessons' own text (nothing here is written by hand).
// Usage: node lessons/shared/taught.mjs lessons/<dir> [--roots <lessonsDir>,<lessonsDir>]
// Course order: 00-intro, then NN-M-name by chapter NN and lesson M. A micro-NN-M-name lesson sees only earlier micro lessons (and a Geometry lesson never sees micro ones). --roots adds other checkouts' lessons folders (a sibling
// worktree holding a chapter not merged yet); a folder name found twice is read from the first root (the lesson's own first).
// For each earlier lesson: its tag and title, the terms it defined (*italic* words in learn captions), the named results it
// introduced (postulates, theorems, properties, definitions named in its text), the math symbols it first used (TeX commands
// and their Unicode forms), and its takeaway caption. Each term, result and symbol is listed only where it first appears.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lessonTexts, lessonTitle, scan, stripTex } from './lesson-text.mjs';

export const courseKey = (name) => {
  if (name === '00-intro') return [0, 0];
  const m = name.match(/^(?:micro-)?(\d{2})-(\d+)-[a-z0-9-]+$/);
  return m ? [+m[1], +m[2]] : null;
};
// which course a folder belongs to: the micro- course is its own sequence, never mixed with Geometry
export const courseOf = (name) => (name.startsWith('micro-') ? 'micro' : 'geometry');
export const tagOf = (name) => { const k = courseKey(name); return !k ? name : name === '00-intro' ? 'intro' : courseOf(name) === 'micro' ? `m${k[0]}.${k[1]}` : `${k[0]}.${k[1]}`; };
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1];

// every lesson folder in the roots, deduped by folder name (first root wins), in course order
export function courseLessons(roots) {
  const seen = new Map();
  for (const r of roots) {
    if (!existsSync(r)) continue;
    for (const name of readdirSync(r).sort()) {
      if (seen.has(name) || !courseKey(name)) continue;
      const dir = join(r, name);
      if (!existsSync(join(dir, 'src', 'lesson.js'))) continue;
      seen.set(name, dir);
    }
  }
  return [...seen.entries()].map(([name, dir]) => ({ name, dir, key: courseKey(name), course: courseOf(name) })).sort((a, b) => cmp(a.key, b.key));
}

// ------------------------------------------------------------------ terms: *italic* words in learn captions
const EMPHASIS = new Set(('not only every all never always must none both any each same more less cannot can’t can\'t isn’t isn\'t don’t don\'t ' +
  'does do is are was exactly some no one two three four first last this that why how what before after very really').split(' '));
export function termsOf(text) {
  const out = [];
  for (const m of stripTex(text).matchAll(/\*([^*\n]+?)\*/g)) {
    const t = m[1].trim().replace(/[.,;:!?]+$/, '');
    if (!t || EMPHASIS.has(t.toLowerCase())) continue;
    out.push(t);
  }
  return out;
}

// ------------------------------------------------------------------ named results
const KINDS = ['Postulate', 'Theorem', 'Property', 'Corollary', 'Lemma', 'Axiom', 'Law'];
const LEAD = new Set(('The A An This That These Our Its By So Then And But Now Here Tap Drag Use Using Why How What Which Recall Remember With From ' +
  'Each Every Name Call Keep Both Yes No Same Next First Last New One Another Give Gives Apply State Prove Proof Step Line Reason Because Since If ' +
  'When Under Called Write Say Says Look See Note Try Right Wrong In For On At To As Like Unlike Unless').split(' '));
const LOWER_SKIP = new Set('same next first second third last other new one this that following main big key only whole another own'.split(' '));
export function resultsOf(text) {
  const t = stripTex(text).replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}“”"*]/g, ' ');
  const out = [];
  // Capitalized names: "Ruler Postulate", "Betweenness of Points Theorem", "Addition Property of Equality"
  const toks = t.split(/(\s+|[.,;:!?()[\]—–])/).filter((x) => x && x.trim());
  for (let i = 0; i < toks.length; i++) {
    if (!KINDS.includes(toks[i])) continue;
    let j = i - 1;
    const isCap = (w) => /^[A-Z][A-Za-z’'-]*$/.test(w) && !KINDS.includes(w);
    while (j >= 0) {
      if (isCap(toks[j])) { j--; continue; }
      if (/^(of|and|the)$/.test(toks[j]) && j > 0 && isCap(toks[j - 1]) && isCap(toks[j + 1])) { j--; continue; }
      break;
    }
    let words = toks.slice(j + 1, i);
    while (words.length && LEAD.has(words[0])) words = words.slice(1);
    while (words.length && /^(of|and|the)$/.test(words[0])) words = words.slice(1);
    if (!words.length) continue;
    let name = [...words, toks[i]].join(' ');
    if (toks[i + 1] === 'of' && /^(Equality|Inequality|[A-Z][a-z]+)$/.test(toks[i + 2] || '')) name += ` of ${toks[i + 2]}`;
    out.push(name);
  }
  // lower-case properties and postulates: "the reflexive property", "the subtraction property of equality"
  for (const m of t.matchAll(/\b(?:[Tt]he|[Aa])\s+((?:[a-z][a-z-]+\s+){1,2}?)(property|postulate|theorem)(\s+of\s+(?:in)?equality)?\b/g)) {
    const mods = m[1].trim();
    if (LOWER_SKIP.has(mods.split(/\s+/)[0])) continue;
    out.push(`${mods} ${m[2]}${m[3] || ''}`.replace(/\s+/g, ' '));
  }
  // definitions named as reasons: "Definition of midpoint", "the definition of a ray"
  for (const m of t.matchAll(/\b[Dd]efinition of (?:an? |the )?([a-z][a-z-]*(?: (?:pair|angles?|rays?|points?|segments?|lines?|of points|of rays))?)/g)) {
    if (/^(next|it|this|that|what|each|every|word|words|one)$/.test(m[1])) continue;
    out.push(`definition of ${m[1]}`);
  }
  return out;
}

// ------------------------------------------------------------------ math symbols
const FORMAT = new Set(('text textcolor color mathrm mathbf mathit mathsf mathtt textbf textit textrm textsf operatorname quad qquad left right ' +
  'big Big bigg Bigg displaystyle textstyle scriptstyle hspace vspace phantom hphantom vphantom kern mkern small large Large rm bf it hbox mbox ' +
  'raisebox htmlClass htmlStyle htmlId enspace thinspace space nobreak mathstrut strut boldsymbol pmb emph textup normalsize footnotesize tiny ' +
  'begin end ldots dots cdots underline hline arraystretch').split(' '));
const UNI = { '∠': '\\angle', '∡': '\\measuredangle', '△': '\\triangle', '≅': '\\cong', '∥': '\\parallel', '⊥': '\\perp', '≠': '\\ne', '≤': '\\le',
  '≥': '\\ge', '→': '\\to', '↔': '\\leftrightarrow', '⇒': '\\Rightarrow', '⇔': '\\Leftrightarrow', '∴': '\\therefore', '°': '\\circ', '≈': '\\approx',
  '×': '\\times', '·': '\\cdot', '√': '\\sqrt', 'π': '\\pi', '∼': '\\sim', '¬': '\\neg', '∧': '\\land', '∨': '\\lor', '±': '\\pm' };
const ALIAS = { '\\tfrac': '\\frac', '\\dfrac': '\\frac', '\\neq': '\\ne', '\\leq': '\\le', '\\geq': '\\ge', '\\lnot': '\\neg', '\\rightarrow': '\\to', '\\degree': '\\circ', '\\wedge': '\\land', '\\vee': '\\lor' };
export function symbolsOf(tex, plainText) {
  const out = [];
  for (const m of tex.matchAll(/\\([a-zA-Z]+)/g)) if (!FORMAT.has(m[1])) out.push(ALIAS[`\\${m[1]}`] || `\\${m[1]}`);
  for (const ch of plainText) if (UNI[ch]) out.push(UNI[ch]);
  return out;
}

// ------------------------------------------------------------------ one lesson
export function readLesson(dir) {
  const { texts, beats } = lessonTexts(dir);
  const lt = texts.filter((t) => t.file === 'lesson.js');
  const learn = lt.filter((t) => t.kind === 'learn');
  const terms = learn.flatMap((t) => termsOf(t.text));
  const results = lt.flatMap((t) => resultsOf(t.text));
  // TeX: the $...$ parts of what a person reads, and whole strings handed to Label (KaTeX labels and statements)
  const src = readFileSync(join(dir, 'src', 'lesson.js'), 'utf8');
  const texParts = [];
  for (const t of lt) for (const m of t.text.matchAll(/\$([^$]*)\$/g)) texParts.push(m[1]);
  for (const s of scan(src).strings) if (s.callee === 'Label' && s.arg === 0 || ['tex', 'label', 's'].includes(s.key)) texParts.push(s.text);
  const symbols = symbolsOf(texParts.join(' '), lt.map((t) => stripTex(t.text)).join(' '));
  const take = beats.filter((b) => b.id.includes('takeaway')).map((b) => learn.filter((t) => t.beat === b.id).map((t) => t.text).join(' ')).filter(Boolean);
  return { title: lessonTitle(dir) || basename(dir), terms, results, symbols, takeaway: take.join(' / ') };
}

export function taught(target, roots) {
  const name = basename(resolve(target));
  const key = courseKey(name);
  if (!key) throw new Error(`${name} is not a lesson folder name (NN-M-name, micro-NN-M-name or 00-intro)`);
  const all = courseLessons(roots);
  const course = courseOf(name);
  const before = all.filter((l) => l.course === course && cmp(l.key, key) < 0);
  const seen = { terms: new Set(), results: new Set(), symbols: new Set() };
  const lines = [];
  const firsts = (list, set, norm = (x) => x.toLowerCase()) => {
    const out = [];
    for (const x of list) { const k = norm(x); if (set.has(k)) continue; set.add(k); out.push(x); }
    return out;
  };
  const normResult = (x) => x.toLowerCase().replace(/^the /, '');
  lines.push(`Taught before ${tagOf(name)} (${name}), from ${before.length} earlier lesson${before.length === 1 ? '' : 's'}; each item listed where it first appears.`);
  for (const l of before) {
    let r;
    try { r = readLesson(l.dir); } catch (e) { lines.push(`${tagOf(l.name)} ${l.name}: could not be read (${e.message.split('\n')[0]})`); continue; }
    lines.push(`${tagOf(l.name)} ${r.title}`);
    const terms = firsts(r.terms, seen.terms);
    const results = firsts(r.results, seen.results, normResult);
    const symbols = firsts(r.symbols, seen.symbols, (x) => x);
    if (terms.length) lines.push(`  terms: ${terms.join(', ')}`);
    if (results.length) lines.push(`  results: ${results.join('; ')}`);
    if (symbols.length) lines.push(`  symbols: ${symbols.join(' ')}`);
    if (r.takeaway) lines.push(`  takeaway: ${r.takeaway.replace(/\s+/g, ' ')}`);
  }
  const mates = all.filter((l) => l.course === course && l.key[0] === key[0] && l.name !== name && key[0] !== 0);
  const mateText = mates.map((l) => `${tagOf(l.name)} ${lessonTitle(l.dir) || l.name}${cmp(l.key, key) > 0 ? ' (comes after this one)' : ''}`);
  lines.push(`Also in this chapter so far: ${mateText.length ? mateText.join('; ') : 'none'}`);
  return lines;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  let rootsArg = '';
  const ri = argv.indexOf('--roots');
  if (ri >= 0) rootsArg = argv[ri + 1] || '';
  const r2 = argv.find((a) => a.startsWith('--roots='));
  if (r2) rootsArg = r2.slice(8);
  const target = argv.find((a, k) => !a.startsWith('--') && (ri < 0 || k !== ri + 1));
  if (!target) { console.error('usage: node taught.mjs lessons/<dir> [--roots <lessonsDir>,<lessonsDir>]'); process.exit(2); }
  const roots = [dirname(resolve(target)), ...rootsArg.split(',').filter(Boolean).map((p) => resolve(p))];
  try { for (const l of taught(target, roots)) console.log(l); }
  catch (e) { console.error(e.message); process.exit(2); }
}
