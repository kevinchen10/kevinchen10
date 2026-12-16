// Which pages check-security.mjs needs to visit, and a record of the ones that already passed.
//   check-security.mjs calls securityScope() once and asks it, before each visit, whether to skip it.
//
// 1. The scope. Every built file in dist/quantl is compared with the published site (origin/site-live, the tree
//    Cloudflare serves; every publish followed a passing full check), by git blob hash. A page (an .html file)
//    is in scope when
//      - it is new, or its bytes changed ("new", "changed");
//      - a file it loads is new, changed or gone ("loads changed X"): its <script src>, <link href>, <img>,
//        <iframe>/<frame>, <audio>/<video>/<source>, url() and @import in its CSS, and, in its scripts, any string
//        that names a file in dist or a directory in dist (the game's music: `music/smooth-ride/` + a name),
//        followed through stylesheets, scripts and frames;
//      - a _headers rule for one of its URLs, or for a file it loads, changed ("header rule changed: /learn/*");
//      - it is the home or the 404 page ("always").
//    Everything is in scope with --all, when origin/site-live can't be read, when the /* rule changed, or when
//    a new or changed file (other than _headers, vercel.json and the like) is loaded by no page this can trace.
// 2. The record (dist/check-security-state.json, gitignored): each visit that passes, in each pass, with a hash
//    of its page's bytes, everything the page loads and the header rules for them. A rerun (after a crash, say)
//    skips a visit already passed on the same hash; a visit that fails is never recorded, and drops an earlier
//    pass. The home always runs. A change to check-security.mjs, this file or the helpers they use voids the
//    record; --fresh ignores it; --all doesn't read it, only adds to it (so a run without --all after a crashed
//    --all run resumes). check-site.mjs is recorded the same way, on a hash of the whole of dist.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const REPO = path.resolve(HERE, '../../..');
const PUBLISHED_REF = 'origin/site-live';
export const ALWAYS = new Set(['index.html', '404.html']);
// files no page loads: _headers is compared rule by rule below, and the static checks (which always run) read
// vercel.json whole; the rest are for crawlers
const CONFIG = new Set(['_headers', 'vercel.json', 'ads.txt', 'robots.txt', 'sitemap.xml']);
const DEFAULT_TOOLS = ['check-security.mjs', 'security-scope.mjs', 'daily-solve.mjs', 'ads-build.mjs', '../../shared/test/helpers.mjs'].map(f => path.join(HERE, f));
const DEFAULT_SITE_TOOLS = ['check-site.mjs', 'ads-stub.mjs', 'daily-solve.mjs', '../../shared/test/helpers.mjs'].map(f => path.join(HERE, f));

export const blobHash = buf => crypto.createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
const sha = (...parts) => { const h = crypto.createHash('sha256'); for (const p of parts) h.update(typeof p === 'string' ? p : JSON.stringify(p)).update('\0'); return h.digest('hex'); };
const fileHash = f => { try { return blobHash(fs.readFileSync(f)); } catch (e) { return 'missing'; } };

/* ---------- the published site ---------- */
// { ref, files: Map(path -> blob hash), headers: _headers text or null }, or null when the ref can't be read
export function readPublished(repo = REPO, ref = PUBLISHED_REF) {
  const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });
  try {
    const commit = git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`).trim();
    const files = new Map();
    for (const e of git('ls-tree', '-r', '-z', commit).split('\0')) {
      if (!e) continue;
      const tab = e.indexOf('\t'), [, type, hash] = e.slice(0, tab).split(' ');
      if (type === 'blob') files.set(e.slice(tab + 1), hash);
    }
    let headers = null;
    if (files.has('_headers')) headers = git('cat-file', 'blob', files.get('_headers'));
    return { ref: `${ref} (${commit.slice(0, 7)})`, files, headers };
  } catch (e) { return null; }
}

/* ---------- _headers ---------- */
// rule path -> its text (the path and its header lines), as check-security.mjs reads them
export function parseRules(text) {
  const rules = new Map();
  let cur = null;
  for (const line of (text || '').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { cur = line.trim(); rules.set(cur, (rules.get(cur) || '') + cur + '\n'); continue; }
    if (cur !== null) rules.set(cur, rules.get(cur) + '  ' + line.trim() + '\n');
  }
  return rules;
}
const matchRule = (p, url) => p.endsWith('*') ? url.startsWith(p.slice(0, -1)) : url === p;
export const urlsOf = rel => rel.endsWith('index.html') ? ['/' + rel.slice(0, -'index.html'.length), '/' + rel] : ['/' + rel, '/' + rel.slice(0, -'.html'.length)];

/* ---------- what a page loads ---------- */
const ASSET = 'js|mjs|css|woff2?|ttf|otf|png|jpe?g|gif|svg|webp|avif|ico|mp3|ogg|oga|wav|m4a|mp4|webm|json|wasm|txt|vtt';
// a path-like string that ends in an asset's extension, anywhere in a script (or a page, for its inline scripts)
const TOKEN = new RegExp(`(?:(?:\\.{1,2}/)+|/)?(?:[\\w@~-][\\w@.~-]*/)*[\\w@~-][\\w@.~-]*\\.(?:${ASSET})(?![\\w.])`, 'gi');
// a string that names a directory: a script that builds file names from it (`${dir}1-glass-garden.mp3`)
const DIR_LITERAL = /["'`]((?:\.{1,2}\/)*(?:[\w@~-][\w@.~-]*\/)+)(?=["'`]|\$\{)/g;
// explicit loads: these must exist, or the page loads something missing
const TAG = /<(script|link|img|iframe|frame|audio|video|source|track|embed|object|input)\b([^>]*)>/gi;
const ATTR = /\b(src|href|data|poster)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi;
const SRCSET = /\bsrcset\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const CSS_URL = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]*))\s*\)|@import\s+(?:"([^"]*)"|'([^']*)')/gi;

function listFiles(dist) {
  const out = [];
  const walk = d => { for (const e of fs.readdirSync(path.join(dist, d), { withFileTypes: true })) { const r = d ? `${d}/${e.name}` : e.name; if (e.isDirectory()) walk(r); else if (e.isFile()) out.push(r); } };
  walk('');
  return out.sort();
}

// resolve a reference from a file in directory `dir` (a dist-relative posix path): a dist path, or null when it
// points elsewhere (another origin, data:, a fragment, a template placeholder, above the root)
function resolveRef(ref, dir) {
  ref = (ref || '').trim();
  if (!ref || /^(#|data:|blob:|about:|mailto:|tel:|javascript:|[a-z][\w+.-]*:|\/\/)/i.test(ref) || /\$\{|\{\{/.test(ref)) return null;
  ref = ref.replace(/[?#].*$/, '');
  if (!ref) return null;
  let decoded = ref;
  try { decoded = decodeURIComponent(ref); } catch (e) {}
  const p = path.posix.normalize(decoded.startsWith('/') ? decoded.slice(1) : path.posix.join(dir, decoded));
  if (p.startsWith('..') || p === '.') return null;
  return decoded.endsWith('/') ? (p.endsWith('/') ? p : p + '/') : p;
}

function makeTracer(dist, files) {
  const fileSet = new Set(files);
  const dirs = new Map(); // dir/ -> the non-HTML files under it
  for (const f of files) {
    if (f.endsWith('.html')) continue;
    const parts = f.split('/');
    for (let i = 1; i < parts.length; i++) { const d = parts.slice(0, i).join('/') + '/'; if (!dirs.has(d)) dirs.set(d, []); dirs.get(d).push(f); }
  }
  const text = new Map();
  const read = f => { if (!text.has(f)) text.set(f, fs.readFileSync(path.join(dist, f), 'utf8')); return text.get(f); };
  const asFile = p => p === null ? null : p.endsWith('/') ? (fileSet.has(p + 'index.html') ? p + 'index.html' : p) : p;
  // what file f names, once: explicit loads (resolved against f's own directory), and the strings its scripts hold
  const scans = new Map();
  function scan(f) {
    if (scans.has(f)) return scans.get(f);
    const explicit = [], tokens = new Set(), dirLits = new Set();
    const dir = path.posix.dirname(f) === '.' ? '' : path.posix.dirname(f);
    const s = read(f);
    const ext = path.posix.extname(f).toLowerCase();
    if (ext === '.html') {
      for (const m of s.matchAll(TAG)) {
        const tag = m[1].toLowerCase(), attrs = m[2];
        for (const a of attrs.matchAll(ATTR)) {
          const name = a[1].toLowerCase(), v = a[2] ?? a[3] ?? a[4];
          if (name === 'href' && tag !== 'link') continue;
          if (tag === 'link' && /\brel\s*=\s*["']?(canonical|alternate|next|prev|author|license|help|search|dns-prefetch|preconnect)\b/i.test(attrs)) continue;
          if (tag === 'input' && !/\btype\s*=\s*["']?image/i.test(attrs)) continue;
          explicit.push(resolveRef(v, dir));
        }
        for (const a of attrs.matchAll(SRCSET)) for (const c of (a[1] ?? a[2]).split(',')) explicit.push(resolveRef(c.trim().split(/\s+/)[0], dir));
      }
    }
    if (ext === '.html' || ext === '.css') for (const m of s.matchAll(CSS_URL)) explicit.push(resolveRef(m[1] ?? m[2] ?? m[3] ?? m[4] ?? m[5], dir));
    if (ext === '.html' || ext === '.js' || ext === '.mjs') {
      for (const m of s.matchAll(TOKEN)) tokens.add(m[0]);
      for (const m of s.matchAll(DIR_LITERAL)) dirLits.add(m[1]);
    }
    const r = { dir, explicit: explicit.filter(Boolean), tokens: [...tokens], dirLits: [...dirLits] };
    scans.set(f, r);
    return r;
  }
  const cache = new Map();
  // the direct loads of file f, for a document in docDir: [{ dep, explicit }]
  function direct(f, docDir) {
    const key = `${f}\0${docDir}`;
    if (cache.has(key)) return cache.get(key);
    const out = [];
    const add = (p, explicit) => { p = asFile(p); if (p && p !== f && !p.endsWith('/')) out.push({ dep: p, explicit }); };
    const { dir, explicit, tokens, dirLits } = scan(f);
    for (const p of explicit) add(p, true);
    // scripts: names that resolve, against the document (fetch, new Audio, img.src) or the script (import)
    const bases = [...new Set([docDir, dir])];
    for (const t of tokens) for (const b of bases) { const p = resolveRef(t, b); if (p && fileSet.has(p) && !p.endsWith('.html')) { add(p, false); break; } }
    for (const l of dirLits) for (const b of bases) {
      const p = resolveRef(l, b);
      // a named directory under the document's own (not the root or a parent of the page)
      if (p && p.endsWith('/') && dirs.has(p) && !(docDir + '/').startsWith(p)) { for (const q of dirs.get(p)) add(q, false); break; }
    }
    cache.set(key, out);
    return out;
  }
  // everything page `rel` loads, in the order found: [{ dep, exists }]
  return function trace(rel) {
    const docDir = path.posix.dirname(rel) === '.' ? '' : path.posix.dirname(rel);
    const seen = new Map();
    const queue = [[rel, docDir]];
    while (queue.length) {
      const [f, d] = queue.shift();
      for (const { dep, explicit } of direct(f, d)) {
        if (seen.has(dep) || dep === rel) continue;
        const exists = fileSet.has(dep);
        if (!exists && !explicit) continue;
        seen.set(dep, exists);
        if (exists && /\.(html|css|js|mjs)$/i.test(dep)) queue.push([dep, dep.endsWith('.html') ? (path.posix.dirname(dep) === '.' ? '' : path.posix.dirname(dep)) : d]);
      }
    }
    return [...seen].map(([dep, exists]) => ({ dep, exists }));
  };
}

/* ---------- the scope ---------- */
// { everything: reason or null, pages: Map(page -> { reasons }) in scope, skipped: [page], all: [page],
//   fingerprint(page, toolHash) }
export function computeScope({ dist, published, all = false }) {
  const files = listFiles(dist);
  const hashes = new Map(files.map(f => [f, blobHash(fs.readFileSync(path.join(dist, f)))]));
  const pagesAll = files.filter(f => f.endsWith('.html'));
  const trace = makeTracer(dist, files);
  const deps = new Map(pagesAll.map(p => [p, trace(p)]));
  const rulesNow = parseRules(hashes.has('_headers') ? fs.readFileSync(path.join(dist, '_headers'), 'utf8') : '');
  const rulesFor = urls => [...rulesNow.keys()].filter(r => urls.some(u => matchRule(r, u)));
  const fingerprint = (page, toolHash) => sha(toolHash, page, hashes.get(page),
    deps.get(page).map(d => [d.dep, hashes.get(d.dep) || 'missing']).sort(),
    rulesFor([...urlsOf(page), ...deps.get(page).map(d => '/' + d.dep)]).map(r => rulesNow.get(r)));

  let everything = null;
  if (all) everything = 'everything: --all';
  else if (!published) everything = `everything: can't read ${PUBLISHED_REF}`;
  const isChanged = f => !published || published.files.get(f) !== hashes.get(f);
  let changedRules = [];
  if (!everything) {
    const rulesThen = parseRules(published.headers);
    changedRules = [...new Set([...rulesNow.keys(), ...rulesThen.keys()])].filter(r => rulesNow.get(r) !== rulesThen.get(r));
    if (changedRules.includes('/*')) everything = 'everything: the /* rule in _headers changed';
  }
  if (!everything) {
    const loaded = new Set([...deps.values()].flat().map(d => d.dep));
    const untraced = files.filter(f => !f.endsWith('.html') && !CONFIG.has(f) && isChanged(f) && !loaded.has(f));
    if (untraced.length) everything = `everything: no page traceably loads ${untraced.length > 3 ? untraced.slice(0, 3).join(', ') + ` and ${untraced.length - 3} more` : untraced.join(', ')}, new or changed`;
  }

  const pages = new Map(), skipped = [];
  for (const page of pagesAll) {
    if (everything) { pages.set(page, { reasons: [everything] }); continue; }
    const reasons = [];
    if (ALWAYS.has(page)) reasons.push('always');
    if (!published.files.has(page)) reasons.push('new');
    else if (isChanged(page)) reasons.push('changed');
    for (const d of deps.get(page)) {
      const before = published.files.get(d.dep), now = hashes.get(d.dep);
      if (before !== now) reasons.push(`loads changed ${d.dep}${now ? '' : ' (missing)'}`);
    }
    const urls = urlsOf(page);
    for (const r of changedRules) {
      if (urls.some(u => matchRule(r, u))) { reasons.push(`header rule changed: ${r}`); continue; }
      const d = deps.get(page).find(d => matchRule(r, '/' + d.dep));
      if (d) reasons.push(`header rule changed: ${r} (for ${d.dep})`);
    }
    if (reasons.length) pages.set(page, { reasons }); else skipped.push(page);
  }
  const wanted = new Set([...deps.values()].flat().map(d => d.dep));
  const deleted = published ? [...published.files.keys()].filter(f => !hashes.has(f) && !wanted.has(f)) : [];
  const siteHash = sha([...hashes].sort());
  return { everything, pages, skipped, all: pagesAll, deleted, fingerprint, siteHash };
}

/* ---------- the visits ---------- */
// the page a visit of check-security.mjs is about, from its label; null when it names none this knows
export function labelPage(label) {
  let m;
  if (/^home\b/.test(label)) return 'index.html';
  if ((m = label.match(/^lesson\s+(\S+)/))) return `learn/${m[1]}/index.html`;
  if ((m = label.match(/^guide\s+(\S+)/))) return `learn/${m[1]}/guide.html`;
  if ((m = label.match(/(?:^|[\s(:])(play\/[\w./-]*)/))) { const p = m[1]; return p.endsWith('/') ? p + 'index.html' : p.endsWith('.html') ? p : p + '/index.html'; }
  return null;
}

export function securityScope({ repo = REPO, dist = path.join(repo, 'dist/quantl'), args = new Set(), published, tools = DEFAULT_TOOLS, siteTools = DEFAULT_SITE_TOOLS, stateFile = path.join(path.dirname(dist), 'check-security-state.json'), log = console.log } = {}) {
  if (published === undefined) published = args.has('--all') ? null : readPublished(repo);
  const scope = computeScope({ dist, published, all: args.has('--all') });
  // the checker itself and the ads summary it reads (dist/ads-build.json)
  const extra = path.join(path.dirname(dist), 'ads-build.json');
  const toolHash = sha(tools.map(f => [path.basename(f), fileHash(f)]), fileHash(extra));
  const siteFp = sha(toolHash, siteTools.map(f => [path.basename(f), fileHash(f)]), scope.siteHash);

  let record = { tool: toolHash, passes: {}, site: null }, recordNote = '';
  const rel = path.relative(repo, stateFile) || stateFile;
  // --all visits everything: it reads no record, but adds to it (a run without --all resumes from it)
  const useRecord = !args.has('--fresh') && !args.has('--all');
  if (args.has('--fresh')) recordNote = `record of earlier passes ignored (--fresh); a new one is kept in ${rel}`;
  {
    let old = null;
    try { old = JSON.parse(fs.readFileSync(stateFile, 'utf8')); } catch (e) {}
    if (old && old.tool === toolHash) { if (!args.has('--fresh')) record = { tool: toolHash, passes: old.passes || {}, site: old.site || null }; }
    else if (old && !args.has('--fresh')) recordNote = `record of earlier passes void: check-security.mjs, security-scope.mjs or a helper they use changed since it was written (${rel})`;
  }
  if (args.has('--all') && !args.has('--fresh')) recordNote = `${recordNote ? recordNote + '; ' : ''}record of earlier passes not used with --all, only added to (${rel}): a run without --all resumes from it`;
  const save = () => { const t = `${stateFile}.${process.pid}.tmp`; fs.mkdirSync(path.dirname(stateFile), { recursive: true }); fs.writeFileSync(t, JSON.stringify(record, null, 1)); fs.renameSync(t, stateFile); };
  const fps = new Map();
  const fpOf = page => { if (!fps.has(page)) fps.set(page, scope.fingerprint(page, toolHash)); return fps.get(page); };

  log(`== scope: ${args.has('--all') ? 'every page (--all)' : `compared with ${published ? published.ref : PUBLISHED_REF + ' (unreadable)'}`}`);
  if (scope.everything) log(`   ${scope.everything}: all ${scope.all.length} pages in scope`);
  else {
    log(`   in scope (${scope.pages.size} of ${scope.all.length} pages, ${scope.skipped.length} skipped as unchanged since the published site):`);
    for (const [p, { reasons }] of scope.pages) log(`     ${p}: ${reasons.join(', ')}`);
    if (scope.deleted.length) log(`   gone since the published site, loaded by no page now: ${scope.deleted.length} file${scope.deleted.length > 1 ? 's' : ''} (${scope.deleted.slice(0, 4).join(', ')}${scope.deleted.length > 4 ? ', …' : ''})`);
  }
  const resumable = Object.entries(record.passes).filter(([k, fp]) => { const p = labelPage(k.split('\t')[1]); return p && scope.pages.has(p) && !ALWAYS.has(p) && scope.all.includes(p) && fpOf(p) === fp; }).length;
  if (recordNote) log(`   ${recordNote}`);
  if (useRecord && (resumable || record.site === siteFp)) log(`   resuming: ${resumable} visit${resumable === 1 ? '' : 's'}${record.site === siteFp ? ' and check-site.mjs' : ''} passed in an earlier run on these same bytes, skipped (${rel}; --fresh to redo them)`);
  log('   the static checks of every page always run');

  const warned = new Set();
  const pageOf = label => {
    const p = labelPage(label);
    if (p && scope.all.includes(p)) return p;
    if (!warned.has(label)) { warned.add(label); log(`  note  "${label}" names no page the scope knows: it always runs`); }
    return null;
  };
  return {
    scope,
    skip(pass, label) {
      const p = pageOf(label);
      if (!p) return false;
      if (!scope.pages.has(p)) { log(`  skip  ${label} (unchanged since the published site)`); return true; }
      if (ALWAYS.has(p)) return false;
      if (useRecord && record.passes[`${pass}\t${label}`] === fpOf(p)) { log(`  skip  ${label} (passed in an earlier run on the same bytes)`); return true; }
      return false;
    },
    done(pass, label, passed) {
      const p = labelPage(label);
      if (!p || !scope.all.includes(p)) return;
      const key = `${pass}\t${label}`;
      if (passed) record.passes[key] = fpOf(p); else delete record.passes[key];
      save();
    },
    site() {
      if (!scope.pages.size) { log('  skip  check-site.mjs (no page in scope)'); return false; }
      if (useRecord && record.site === siteFp) { log('  skip  check-site.mjs (passed in an earlier run on the same bytes)'); return false; }
      return true;
    },
    siteDone(passed) { record.site = passed ? siteFp : null; save(); },
  };
}
