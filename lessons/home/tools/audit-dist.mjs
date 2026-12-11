// Audits the built QuantL website (dist/quantl/) for things that must never be public.
//   node lessons/home/tools/audit-dist.mjs                 audit dist/quantl/ at the repository root
//   node lessons/home/tools/audit-dist.mjs <dir>           audit another build
//   node lessons/home/tools/audit-dist.mjs --warn-placeholders   report placeholders without failing
// Run it after tools/build-site.mjs, on every build. It reads files only and changes nothing.
//
// It exits 1 (ERROR) on:
//   - source maps: any *.map file, or a sourceMappingURL / sourceURL comment;
//   - secrets: API keys, tokens, private keys, JWTs, credentials in URLs;
//   - internal paths: /home/<user>, /tmp/, /root/, /Users/, C:\Users, file://, the scratchpad, .claude;
//   - email addresses, except ones at the site's own domain (quantl.net), which is where the public
//     contact address belongs: the owner's personal email must never ship;
//   - forbidden words: the textbook the lessons follow, its author, publisher or ISBN, exercise
//     numbers, and the owner's account handle;
//   - unfilled placeholders such as mailto:[CONTACT EMAIL] (warnings with --warn-placeholders);
//   - dev files: .DS_Store, *.mjs, *.ts, *.map, *.log, *.md, *.py, *.sh, .env, package.json,
//     lockfiles, node_modules/, .git/, test or fixture folders, *.test.* / *.spec.*, editor backups,
//     screenshots and other hidden files (/.well-known/ is allowed);
//   - resources loaded from another origin (script, stylesheet, image, font, frame, fetch): the site
//     is self-contained, so one of these would also need Subresource Integrity and a CSP change.
// It warns (exit 0) on:
//   - hosting config (_headers, vercel.json, ...) in the publish root, public wherever it is not consumed;
//   - the owner's personal name (the Terms and Privacy pages name the operator on purpose);
//   - the word "textbook" (the game has a "Textbook" answer award, which is not a book reference);
//   - bundler module paths such as ../../node_modules/... left in a bundle;
//   - HTML comments that name build tooling; debug switches left in shipped code;
//   - files over 2 MB, identical files shipped twice, and files nothing references.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const REPO = path.resolve(HERE, '../../..');
const argv = process.argv.slice(2);
const flags = new Set(argv.filter(a => a.startsWith('--')));
const ROOT = path.resolve(argv.find(a => !a.startsWith('--')) || path.join(REPO, 'dist/quantl'));
const SITE_DOMAIN = 'quantl.net';
const MAX_PER_RULE = 5;        // matches shown per rule per file (the rest are counted)
const HUGE = 2 * 1024 * 1024;  // bytes

if (!fs.existsSync(ROOT) || !fs.statSync(ROOT).isDirectory()) {
  console.error(`audit-dist: ${ROOT} is not a directory (build the site first: node lessons/home/tools/build-site.mjs)`);
  process.exit(2);
}

/* ---------- the rules ---------- */
// Each content rule: id, level ('error' | 'warn'), a global regex, and an optional filter on the match.
const placeholderLevel = flags.has('--warn-placeholders') ? 'warn' : 'error';
const RULES = [
  // source maps
  { id: 'source-map-comment', level: 'error', re: /[#@]\s*source(?:Mapping)?URL\s*=\s*\S+/g },
  // secrets
  { id: 'secret:aws-key', level: 'error', re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { id: 'secret:private-key', level: 'error', re: /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/g },
  { id: 'secret:github-token', level: 'error', re: /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/g },
  { id: 'secret:slack-token', level: 'error', re: /\bxox[abposr]-[A-Za-z0-9-]{10,}\b/g },
  { id: 'secret:google-key', level: 'error', re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: 'secret:stripe-key', level: 'error', re: /\b(?:sk|rk|pk)_(?:live|test)_[0-9A-Za-z]{16,}\b/g },
  { id: 'secret:api-key', level: 'error', re: /\b(?:sk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}|SG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,})\b/g },
  { id: 'secret:jwt', level: 'error', re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g },
  { id: 'secret:url-credentials', level: 'error', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@"'`<>]+:[^\s/@"'`<>]+@[^\s"'`<>]+/gi },
  { id: 'secret:assignment', level: 'error',
    re: /["'`]?\b(?:api[_-]?key|apikey|secret(?:[_-]?key)?|client[_-]?secret|access[_-]?token|auth[_-]?token|password|passwd)\b["'`]?\s*[:=]\s*["'`][^"'`\s]{8,}["'`]/gi },
  // internal paths
  { id: 'internal-path', level: 'error',
    re: /(?<![\w.~-])(?:\/home\/[A-Za-z0-9._-]+|\/tmp\/[A-Za-z0-9._-]+|\/root\/|\/Users\/[A-Za-z0-9._-]+|\/private\/var\/)|(?:[A-Za-z]:\\{1,2}Users\\{1,2}|file:\/\/\/?[A-Za-z/]|\bscratchpad\b|\.claude\/)/g },
  // email addresses (any, except the site's own domain)
  { id: 'email', level: 'error', re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/g,
    keep: m => !/\.(?:png|jpe?g|webp|svg|gif|woff2?)$/i.test(m) && !m.toLowerCase().endsWith('@' + SITE_DOMAIN) },
  // forbidden words: the textbook, its author, publisher, ISBN and exercises; the owner's handle
  { id: 'forbidden:textbook-author', level: 'error', re: /\b(?:\x4aacobs|\x48arold\s+R\.?)\b/gi },
  { id: 'forbidden:textbook-title', level: 'error', re: /Seeing,?\s+Doing,?\s+(?:and\s+)?Understanding/gi },
  { id: 'forbidden:publisher', level: 'error', re: /\bW\.?\s*H\.?\s*Freeman\b/gi },
  { id: 'forbidden:isbn', level: 'error', re: /\bISBN(?:-1[03])?:?\s*[0-9][0-9 -]{8,}[0-9Xx]\b/g },
  { id: 'forbidden:exercise-number', level: 'error', re: /\bexercises?\s+\d+/gi },
  { id: 'forbidden:owner-handle', level: 'error', re: /\bkevinchen10\b/gi },
  // unfilled placeholders
  { id: 'placeholder', level: placeholderLevel,
    re: /mailto:\[[^\]]*\]|\[(?:CONTACT|YOUR|INSERT|COMPANY|NAME|EMAIL|ADDRESS|DATE|TBD)[A-Z _-]*\]|\blorem ipsum\b|\bTODO:|\bFIXME\b|\bXXX\b(?=[: ])/g },
  // resources from another origin
  { id: 'external-resource', level: 'error',
    re: /<(?:script|img|iframe|frame|embed|object|source|audio|video|track|input)\b[^>]*\s(?:src|data|poster)\s*=\s*["']?(?:https?:)?\/\/[^"'\s>]+|<link\b[^>]*\shref\s*=\s*["']?(?:https?:)?\/\/[^"'\s>]+|@import\s+(?:url\()?["']?(?:https?:)?\/\/[^"')\s;]+|url\(\s*["']?(?:https?:)?\/\/[^"')\s]+|\b(?:fetch|importScripts|sendBeacon)\s*\(\s*["'`](?:https?:)?\/\/[^"'`]+|new\s+(?:WebSocket|EventSource|Worker)\s*\(\s*["'`](?:wss?:|https?:)?\/\/[^"'`]+|\bimport\s*\(\s*["'`](?:https?:)?\/\/[^"'`]+/gi,
    keep: m => !/\/\/(?:www\.)?w3\.org\//i.test(m) },
  // warnings
  { id: 'personal-name', level: 'warn', re: /\bKevin\s+Chen\b/gi },
  { id: 'word:textbook', level: 'warn', re: /\btextbooks?\b/gi },
  { id: 'bundler-path', level: 'warn', re: /(?:\.\.?\/)+node_modules\/[A-Za-z0-9@._/-]+|\/src\/[A-Za-z0-9_/-]+\.(?:ts|tsx|jsx|vue|svelte)\b/g },
  { id: 'tooling-comment', level: 'warn', re: /<!--(?:(?!-->)[\s\S]){0,400}?(?:\.mjs|tools\/|playground|node_modules|npm run|vite)(?:(?!-->)[\s\S]){0,400}?-->/gi },
  { id: 'debug-switch', level: 'warn', re: /window\.__[A-Za-z0-9_]+\s*=|\bdebugger\s*;/g },
];

/* ---------- dev files, by path ---------- */
const DEV_FILE_RULES = [
  [/(^|\/)\.DS_Store$|(^|\/)Thumbs\.db$|(^|\/)desktop\.ini$/i, 'OS metadata file'],
  [/(^|\/)node_modules(\/|$)/, 'node_modules'],
  [/(^|\/)\.git(\/|$)|(^|\/)\.(?:gitignore|gitattributes|npmrc|nvmrc|editorconfig|eslintrc[^/]*|prettierrc[^/]*)$/, 'repository or tool config'],
  [/(^|\/)\.env(\.[^/]*)?$/, 'environment file'],
  [/\.(?:mjs|cjs|ts|tsx|jsx|map|log|md|markdown|py|sh|bash|zsh|ps1|bat|patch|diff|tgz|zip|tar|gz|sqlite|db|pem|key|crt|p12|pfx)$/i, 'source, tooling, archive or key file'],
  [/(^|\/)(?:package(?:-lock)?\.json|yarn\.lock|pnpm-lock\.yaml|bun\.lockb?|tsconfig[^/]*\.json|vite\.config\.[^/]+|Makefile|Dockerfile)$/, 'project manifest'],
  [/(^|\/)(?:test|tests|__tests__|fixtures?|fixture-[^/]*|spec|e2e|coverage|screenshots?|shots)(\/|$)/i, 'test, fixture or screenshot folder'],
  [/\.(?:test|spec)\.[^/]+$/i, 'test file'],
  [/(?:~|\.bak|\.orig|\.swp|\.swo|\.tmp|\.old)$/i, 'backup or editor file'],
  [/(^|\/)[^/]*(?:screenshot|screen-shot|shot|dbg|debug|probe|scratch)[^/]*\.(?:png|jpe?g|webp|gif|bmp|pdf)$/i, 'screenshot or debug image'],
];
const isHidden = rel => rel.split('/').some(p => p.startsWith('.') && p !== '.well-known');

/* ---------- walk ---------- */
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    const rel = path.relative(ROOT, full).split(path.sep).join('/');
    if (e.isSymbolicLink()) { files.push({ rel, full, size: 0, link: true }); continue; }
    if (e.isDirectory()) { if (/^(?:node_modules|\.git)$/.test(e.name)) files.push({ rel: rel + '/', full, size: 0, dir: true }); walk(full); continue; }
    files.push({ rel, full, size: fs.statSync(full).size });
  }
})(ROOT);

const TEXT = /\.(?:html?|js|css|json|txt|svg|xml|webmanifest|csv|md|mjs|ts|map|toml|ya?ml)$|(?:^|\/)(?:_headers|_redirects|[^/.]+)$/i;
// Hosting config the host reads at deploy time. Netlify and Cloudflare Pages do not serve _headers or
// _redirects, but any other host serves all of these as ordinary public files.
const HOST_CONFIG = /^(?:_headers|_redirects|vercel\.json|netlify\.toml|staticwebapp\.config\.json|firebase\.json)$/;
const findings = [];
const add = (level, id, where, detail) => findings.push({ level, id, where, detail });

const lineCol = (text, idx) => {
  let line = 1, last = -1;
  for (let i = text.indexOf('\n'); i !== -1 && i < idx; i = text.indexOf('\n', i + 1)) { line++; last = i; }
  return `${line}:${idx - last}`;
};
const snippet = (text, idx, len) => text.slice(Math.max(0, idx - 50), idx + Math.min(len, 160) + 50).replace(/\s+/g, ' ').trim();

let totalBytes = 0;
const texts = new Map(); // rel -> text, for the reference check
const hashes = new Map();
for (const f of files) {
  totalBytes += f.size;
  if (f.link) { add('error', 'dev-file', f.rel, 'symbolic link'); continue; }
  for (const [re, why] of DEV_FILE_RULES) if (re.test(f.rel)) { add('error', 'dev-file', f.rel, why); break; }
  if (isHidden(f.rel) && !findings.some(x => x.where === f.rel && x.id === 'dev-file')) add('error', 'dev-file', f.rel, 'hidden file');
  if (f.dir) continue;
  if (HOST_CONFIG.test(f.rel)) add('warn', 'host-config', f.rel, 'hosting config in the publish root: public on any host that does not consume it');
  if (/\.map$/i.test(f.rel)) add('error', 'source-map', f.rel, 'source map file');
  if (f.size > HUGE) add('warn', 'huge-file', f.rel, `${(f.size / 1048576).toFixed(2)} MB`);
  const buf = fs.readFileSync(f.full);
  const h = crypto.createHash('sha256').update(buf).digest('hex');
  if (f.size > 0) { if (!hashes.has(h)) hashes.set(h, []); hashes.get(h).push(f.rel); }

  // Text files are scanned whole. Binary files (fonts, audio, images) are scanned in their first and
  // last 64 KB, where metadata such as ID3 tags, font name tables and EXIF lives.
  let text, binary = false;
  if (TEXT.test(f.rel)) { text = buf.toString('utf8'); texts.set(f.rel, text); }
  else { binary = true; text = buf.length > 131072 ? buf.subarray(0, 65536).toString('latin1') + '\n' + buf.subarray(-65536).toString('latin1') : buf.toString('latin1'); }
  for (const r of RULES) {
    if (binary && /^(?:external-resource|tooling-comment|debug-switch|bundler-path|word:textbook|placeholder|source-map-comment|secret:assignment)$/.test(r.id)) continue;
    r.re.lastIndex = 0;
    let m, n = 0;
    while ((m = r.re.exec(text))) {
      if (m[0] === '') { r.re.lastIndex++; continue; }
      if (r.keep && !r.keep(m[0])) continue;
      n++;
      if (n <= MAX_PER_RULE) add(r.level, r.id, binary ? `${f.rel} (binary)` : `${f.rel}:${lineCol(text, m.index)}`, binary ? m[0].slice(0, 120) : snippet(text, m.index, m[0].length));
    }
    if (n > MAX_PER_RULE) add(r.level, r.id, f.rel, `... and ${n - MAX_PER_RULE} more`);
  }
}

/* ---------- duplicates and unreferenced files ---------- */
for (const list of hashes.values()) if (list.length > 1) add('warn', 'duplicate-file', list.join(', '), 'identical content shipped more than once');
const allText = [...texts.values()].join('\n');
for (const f of files) {
  if (f.dir || f.link || f.rel === 'index.html' || f.rel.startsWith('.well-known/') || HOST_CONFIG.test(f.rel)) continue;
  const base = path.basename(f.rel);
  const enc = encodeURIComponent(base);
  // a directory index is reachable by its folder name; everything else by its file name
  const dirName = /(^|\/)index\.html$/.test(f.rel) ? path.basename(path.dirname(f.rel)) : null;
  const referenced = allText.includes(base) || allText.includes(enc) || (dirName && allText.includes(dirName));
  if (!referenced) add('warn', 'unreferenced', f.rel, 'no shipped file mentions it');
}

/* ---------- report ---------- */
const errors = findings.filter(f => f.level === 'error');
const warns = findings.filter(f => f.level === 'warn');
const group = list => {
  const by = new Map();
  for (const f of list) { if (!by.has(f.id)) by.set(f.id, []); by.get(f.id).push(f); }
  for (const [id, items] of by) {
    console.log(`  [${id}] ${items.length}`);
    for (const f of items) console.log(`    ${f.where}${f.detail ? `  ${f.detail}` : ''}`);
  }
};
console.log(`audit-dist: ${path.relative(process.cwd(), ROOT) || ROOT}: ${files.filter(f => !f.dir).length} files, ${(totalBytes / 1048576).toFixed(1)} MB`);
if (errors.length) { console.log(`\nERRORS (${errors.length})`); group(errors); }
if (warns.length) { console.log(`\nWARNINGS (${warns.length})`); group(warns); }
console.log(`\n${errors.length ? 'FAIL' : 'PASS'}: ${errors.length} error(s), ${warns.length} warning(s)`);
process.exitCode = errors.length ? 1 : 0;
