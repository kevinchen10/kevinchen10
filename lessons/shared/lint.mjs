// Static checks on the words of a lesson (no browser): reads every string a person sees in src/lesson.js and src/guide.js.
// Usage: node lessons/shared/lint.mjs lessons/<dir> [--brief <book-section.txt>]
// Rules (every flag names the beat and quotes the text):
//   banned text       (error)   the book's author, exercise or page numbers: see BANNED below
//   UK spelling       (warning) colour, grey, centre, metre, labelled, realise, analyse, practise, ...
//   vague direction   (warning) a teach line that says tap/drag/choose/pick/select without naming the object
//   copied wording    (warning, with --brief) a run of 7+ words shared with the book section
//   answer given away (warning) the right option's text already in the learn caption of one of the 2 beats before a question
// Exit code 1 only on banned text; every warning needs a person's (or an agent's) judgment, not a forced rewrite.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { lessonTexts, allStrings, stripTex } from './lesson-text.mjs';

// ------------------------------------------------------------------ UK spelling
const OUR = /\b(col|fav|behavi|neighb|hon|lab|harb|rum|hum|flav|vap|arm|endeav|sav|od|val|vig|tum|clam|parl|rig|splend|cand|ard|ferv)our(s|ed|ing|ite|ites|able|ably|ful|less|hood|er|ers|y|ist|ists)?\b/gi;
const TRE = /\b(\w*(?:centr|metr|litr)e[sd]?|fibres?|theatres?|calibres?|lustre|spectres?|sombre|meagre|manoeuvres?|sabres?|sceptres?|centring)\b/gi;
const LL = /\b(?:re|un|mis)?(?:label|travel|model|cancel|level|signal|total|marshal|fuel|counsel|equal|dial|channel|tunnel|quarrel|jewel|pencil|parcel|shovel|swivel|unravel|revel|marvel|grovel|rival|panel|bevel|funnel|chisel|duel|initial)l(?:ed|ing|er|ers|or|ors)\b/gi;
const OTHER = [
  [/\bgrey(s|er|est|ed|ing|ish|ness)?\b/gi, 'gray'],
  [/\bpractis(e|es|ed|ing)\b/gi, 'practice (US uses -ce for the verb too)'],
  [/\b(licence|defence|offence|pretence)s?\b/gi, '-se'],
  [/\bprogrammes?\b/gi, 'program'],
  [/\bmaths\b/gi, 'math'],
  [/\bwhilst\b/gi, 'while'],
  [/\b(learnt|spelt|dreamt)\b/gi, '-ed'],
  [/\b(enrol|fulfil|distil|instil|enthral)(s|ment)?\b/gi, '-ll'],
  [/\b(skilful|wilful|instalment)s?\b/gi, '-ll-'],
  [/\b(ageing|judgement|storeys?|tyres?|kerbs?|cheques?|ploughs?|sceptic\w*|mould\w*|smoulder\w*|aluminium|aeroplanes?|artefacts?|cosy|jewellery|woollen|marvellous|focuss(ed|ing)|benefitt(ed|ing)|counsellors?|speciality|catalogue[sd]?|analogue|anticlockwise|travellers?|draughts?)\b/gi, 'US form'],
  [/\b\w*(anaesth|paediatr|encyclopaed|oestr|foet)\w*\b/gi, 'US form (no a/o)'],
];
// -ise words that are also the US spelling (plus a few names and plurals)
const ISE_OK = new Set(('rise arise raise praise appraise apprise noise poise cruise bruise guise disguise treatise premise promise compromise surprise ' +
  'enterprise expertise merchandise franchise paradise advertise chastise despise demise comprise surmise excise incise circumcise televise improvise ' +
  'supervise revise devise advise exercise precise concise imprecise mortise tortoise porpoise turquoise valise reprise anise vise elise louise denise ' +
  'blaise eloise chaise malaise mayonnaise liaise braise sunrise moonrise uprise cerise crise').split(' '));
const ISE_PLURAL_OK = new Set(['crises', 'analyses', 'paralyses', 'oases']);
function iseFlag(word) {
  const w = word.toLowerCase();
  if (ISE_PLURAL_OK.has(w)) return null;
  const m = w.match(/^([a-z]+?)(is|ys)(e|es|ed|ing|er|ers|ation|ations|able|ably)$/);
  if (!m) return null;
  const [, stem, mid] = m;
  if (stem.length < 2) return null;
  if (mid === 'ys') return /^(anal|paral|catal|hydrol|dial|electrol)$/.test(stem) ? `${stem}yz${m[3]}` : null;
  const base = stem + 'ise';
  if (base.endsWith('wise')) return null;
  for (let b = base; ; ) {
    if (ISE_OK.has(b)) return null;
    const p = b.match(/^(un|re|pre|dis|mis|over|under|super|self)(.{4,})$/);
    if (!p) break;
    b = p[2];
  }
  return `${stem}iz${m[3]}`;
}
export function ukSpellings(text) {
  const t = stripTex(text).replace(/\\[a-zA-Z]+/g, ' ');
  const found = [];
  const add = (w, us) => { if (!found.some((f) => f.word.toLowerCase() === w.toLowerCase())) found.push({ word: w, us }); };
  for (const m of t.matchAll(OUR)) add(m[0], m[0].replace(/our/i, 'or'));
  for (const m of t.matchAll(TRE)) add(m[0], m[0].replace(/re([sd]?)$/i, 'er$1'));
  for (const m of t.matchAll(LL)) add(m[0], m[0].replace(/ll(ed|ing|er|ers|or|ors)$/i, 'l$1'));
  for (const [re, us] of OTHER) for (const m of t.matchAll(re)) add(m[0], us);
  for (const m of t.matchAll(/\b[A-Za-z]+(?:is|ys)(?:e|es|ed|ing|er|ers|ation|ations|able|ably)\b/g)) {
    // a capitalized word inside a sentence is a name (Blaise, Louise), not a verb
    if (/^[A-Z]/.test(m[0]) && /[^\s.!?:"“(]\s*$/.test(t.slice(Math.max(0, m.index - 3), m.index))) continue;
    const us = iseFlag(m[0]);
    if (us) add(m[0], us);
  }
  return found;
}

// ------------------------------------------------------------------ banned text
export const BANNED = /\x6aacobs|\x68arold|exercise \d|page \d+/i;
// The new micro- course adds its book's authors, publisher and numbering (written as \x escapes, like the names above).
const MICRO_BANNED = new RegExp(BANNED.source + '|\\x6b\\x72\\x75\\x67\\x6d\\x61\\x6e|\\x6d\\x61\\x72\\x67\\x61\\x72\\x65\\x74 \\x72\\x61\\x79|\\x64\\x61\\x76\\x69\\x64 \\x61\\x6e\\x64\\x65\\x72\\x73\\x6f\\x6e|\\x72\\x6f\\x62\\x69\\x6e \\x77\\x65\\x6c\\x6c\\x73|\\x77\\x6f\\x72\\x74\\x68 \\x70\\x75\\x62\\x6c\\x69\\x73\\x68\\x65\\x72\\x73|\\b\\x62\\x66\\x77\\b|module \\d|table \\d+\\.\\d|figure \\d+\\.\\d|section \\d+', 'i');
export const bannedFor = (dir) => (basename(String(dir)).startsWith('micro-') ? MICRO_BANNED : BANNED);

// ------------------------------------------------------------------ vague directions
const GENERIC = new Set(('the a an your my our their its this that these those one ones right correct best answer answers option options choice choices ' +
  'it them marker markers point points box boxes button buttons card cards thing things item items here there now to of which what any each and or ' +
  'again guess guesses on onto in into at from with for by up down over across along around below above under it’s it\'s something anything ' +
  'one’s you think is are true-or-false whichever where once just').split(' '));
export function vagueDirection(text) {
  const t = text.replace(/\$[^$]*\$/g, ' TEX ');
  const re = /(?:^|[.;:!?]\s+|\bthen\s+)(tap|drag|choose|pick|select|click|touch|press)\b([^.;:!?]*)/gi;
  for (const m of t.matchAll(re)) {
    const obj = m[2].split(/\b(?:then|and then|to see|to check)\b/i)[0];
    const words = obj.toLowerCase().replace(/[“”"(),]/g, ' ').split(/\s+/).filter(Boolean);
    const content = words.filter((w) => !GENERIC.has(w));
    if (!content.length) return (m[1] + m[2]).trim();
  }
  return null;
}

// ------------------------------------------------------------------ copied wording
const COMMON = new Set(('a an the and or but if then so of to in on at by for with from as is are was were be been being it its this that these those ' +
  'there here what which who whom whose when where why how not no yes all any each every some one two three many more most other another such ' +
  'same than too very can could will would shall should may might must do does did done have has had i you he she we they them his her our your ' +
  'their my me us him up down out over into onto about after before between under again also just only even still now well both either neither ' +
  'nor own s t don’t don\'t it\'s it’s let\'s let’s get got make made say said see seen called call way use used').split(' '));
export const words = (s) => stripTex(s).toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']+/g, ' ').split(' ')
  .map((w) => w.replace(/^'+|'+$/g, '')).filter(Boolean);
export function briefWords(raw) {
  const lines = raw.split('\n');
  if (lines[0] && lines[0].trim().startsWith('[')) lines.shift(); // the header line that describes the excerpt
  return words(lines.join('\n').replace(/(\w)-\s*\n\s*(\w)/g, '$1$2'));
}
export function sharedRuns(text, gramSet, N = 7) {
  const w = words(text), hit = new Array(w.length).fill(false);
  for (let i = 0; i + N <= w.length; i++) if (gramSet.has(w.slice(i, i + N).join(' '))) for (let k = i; k < i + N; k++) hit[k] = true;
  const runs = [];
  for (let i = 0; i < w.length; ) {
    if (!hit[i]) { i++; continue; }
    let j = i; while (j < w.length && hit[j]) j++;
    const run = w.slice(i, j);
    // a run of only common words, single letters and numbers (a formula such as "if a b and b c then a c") is not prose
    if (run.some((x) => !COMMON.has(x) && x.length > 2 && !/^\d+$/.test(x))) runs.push(run.join(' '));
    i = j;
  }
  return runs;
}
export const gramsOf = (ws, N = 7) => { const s = new Set(); for (let i = 0; i + N <= ws.length; i++) s.add(ws.slice(i, i + N).join(' ')); return s; };

// ------------------------------------------------------------------ the right answer of a guess beat, from check.config.mjs
async function rightActions(dir) {
  const f = join(dir, 'check.config.mjs');
  const out = {};
  if (!existsSync(f)) return out;
  let cfg;
  try { cfg = (await import(pathToFileURL(f).href)).default || {}; } catch (e) { return out; }
  const act = cfg.act || {};
  const noop = new Proxy(function () {}, { get: (t, k) => (k === 'then' ? undefined : noop), apply: () => Promise.resolve(noop) });
  for (const [id, a] of Object.entries(act)) {
    if (!a || typeof a.right !== 'function') continue;
    const rec = { sels: [], texts: [], guess: typeof a.wrong === 'function' };
    const h = {
      page: noop, touch: false, problem() {}, check: async () => {}, shot: async () => {}, locked: async () => false, screenText: async () => '',
      tapWorld: async () => {}, drag: async () => {}, dragSel: async (a1, b1) => { rec.sels.push(a1, b1); },
      clickSel: async (s) => { rec.sels.push(s); }, tapText: async (t) => { rec.texts.push(t); },
    };
    try { await Promise.race([a.right(h), new Promise((r) => setTimeout(r, 300))]); } catch (e) { /* a recorded tap is all we need */ }
    out[id] = rec;
  }
  return out;
}

// ------------------------------------------------------------------ the whole lint
export async function lintLesson(dirArg, { brief } = {}) {
  const dir = resolve(dirArg);
  const { texts, beats, scan: sc } = lessonTexts(dir);
  const flags = [];
  const add = (rule, level, where, msg) => flags.push({ rule, level, where, msg });
  const short = (s, n = 110) => { const t = s.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  const around = (s, word, n = 90) => {
    const t = s.replace(/\s+/g, ' ').trim(), i = t.toLowerCase().indexOf(word.toLowerCase());
    if (t.length <= n || i < 0) return short(t, n);
    const a = Math.max(0, i - Math.floor((n - word.length) / 2)), b = Math.min(t.length, a + n);
    return (a > 0 ? '…' : '') + t.slice(a, b) + (b < t.length ? '…' : '');
  };

  // banned text: every string literal, not only the readable ones
  const seenBan = new Set();
  const banned = bannedFor(dir);
  for (const s of allStrings(dir)) {
    const m = s.text.match(banned);
    if (!m) continue;
    const k = s.where + '|' + s.text;
    if (seenBan.has(k)) continue;
    seenBan.add(k);
    add('banned text', 'error', `${s.where} (${s.file}:${s.line})`, `"${m[0]}" in "${around(s.text, m[0])}"`);
  }

  // UK spelling
  for (const t of texts) for (const f of ukSpellings(t.text)) add('UK spelling', 'warning', t.where, `"${f.word}" (US: ${f.us}) in "${around(t.text, f.word)}"`);

  // vague directions in teach lines (the beat's teach, and the teach line of a ctx.say)
  for (const t of texts) {
    if (t.kind !== 'teach' && t.kind !== 'say-teach') continue;
    const v = vagueDirection(t.text);
    if (v) add('vague direction', 'warning', t.where, `"${short(t.text)}": "${v}" does not name the object`);
  }

  // wording copied from the book section
  if (brief) {
    const gram = gramsOf(briefWords(readFileSync(brief, 'utf8')));
    const byPhrase = new Map();
    for (const t of texts) for (const run of sharedRuns(t.text, gram)) {
      if (!byPhrase.has(run)) byPhrase.set(run, []);
      const l = byPhrase.get(run);
      if (!l.includes(t.where)) l.push(t.where);
    }
    // a phrase inside a longer reported phrase adds nothing
    const all = [...byPhrase.keys()];
    for (const [run, where] of byPhrase) {
      if (all.some((o) => o !== run && o.includes(run))) continue;
      add('copied wording', 'warning', where.join(', '), `"${run}" (${run.split(' ').length} words shared with the brief)`);
    }
  }

  // the answer given away in the 2 beats before a question
  if (sc) {
    const acts = await rightActions(dir);
    const order = beats.map((b) => b.id);
    const learnOf = (id) => texts.filter((t) => t.beat === id && t.kind === 'learn').map((t) => t.text).join(' ');
    const norm = (s) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
    for (const b of beats) {
      const rec = acts[b.id];
      if (!b.asks && !(rec && rec.guess)) continue;
      if (!rec) continue;
      const answers = [...rec.texts];
      for (const sel of rec.sels) {
        const m = String(sel).match(/data-opt="([^"]+)"/);
        if (!m) continue;
        const cands = sc.strings.filter((s) => s.key === 'text' && s.objId === m[1]);
        const mine = cands.filter((s) => s.beat === b.id || (s.decl && b.reaches.has(s.decl)));
        const pickFrom = mine.length ? mine : cands.length === 1 ? cands : [];
        if (pickFrom.length) answers.push(pickFrom[0].text);
      }
      const i = order.indexOf(b.id);
      for (const ans of answers) {
        const a = norm(ans);
        // a bare number or letter ("2", "A", "60°") turns up in almost any caption: only longer answers can be given away
        if (!a || a.length < 3 || /^[\d.,°%\s−-]+$/.test(a)) continue;
        const re = new RegExp(`(^|[^a-z0-9])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`);
        for (const j of [i - 2, i - 1]) {
          if (j < 0) continue;
          const cap = learnOf(order[j]);
          if (cap && re.test(norm(cap))) add('answer given away', 'warning', b.id, `right answer "${short(ans, 60)}" already in the learn caption of ${order[j]} (${i - j} beat${i - j > 1 ? 's' : ''} before): "${around(cap, ans)}"`);
        }
      }
    }
  }
  return { dir, flags, errors: flags.filter((f) => f.level === 'error').length, warnings: flags.filter((f) => f.level === 'warning').length };
}

const RULES = ['banned text', 'UK spelling', 'vague direction', 'copied wording', 'answer given away'];
export function formatLint(r) {
  const lines = [];
  lines.push(`lint ${basename(r.dir)}: ${r.errors} error${r.errors === 1 ? '' : 's'}, ${r.warnings} warning${r.warnings === 1 ? '' : 's'}`);
  for (const rule of RULES) {
    const fs = r.flags.filter((f) => f.rule === rule);
    if (!fs.length) continue;
    lines.push(`${rule} (${fs[0].level === 'error' ? 'ERROR' : 'warning'}, ${fs.length}):`);
    for (const f of fs) lines.push(`  ${f.where}: ${f.msg}`);
  }
  return lines;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const bi = argv.indexOf('--brief');
  let brief = null;
  if (bi >= 0) brief = argv[bi + 1];
  const b2 = argv.find((a) => a.startsWith('--brief='));
  if (b2) brief = b2.slice(8);
  const dir = argv.find((a, k) => !a.startsWith('--') && (bi < 0 || k !== bi + 1));
  if (!dir) { console.error('usage: node lint.mjs lessons/<dir> [--brief <file>]'); process.exit(2); }
  if (brief && !existsSync(brief)) { console.error(`no brief file ${brief}`); process.exit(2); }
  const r = await lintLesson(dir, { brief });
  for (const l of formatLint(r)) console.log(l);
  process.exit(r.errors ? 1 : 0);
}
