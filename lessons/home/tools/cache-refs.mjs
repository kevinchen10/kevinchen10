// Every file of the site's own that a built page loads by markup (<script src>, <link rel=stylesheet|
// preload|modulepreload|icon|apple-touch-icon href>, url() in an inline <style>, and the ads loader's list) must carry a
// content hash: ?v=<the first 10 hex digits of its SHA-256>, or a name that has one (core/shared/<hash>.js,
// play/assets/<name>-<hash>.css, a guide's g-<hash>.js). A CDN may keep a plain name longer than our
// Cache-Control says, so without the hash a new page could run an old script (build-site.mjs, versionRefs).
//   node lessons/home/tools/cache-refs.mjs [dir]     lists what fails in dir (default dist/quantl); exits 1 if any
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const HASHED_NAME = /^(core\/shared\/[0-9a-f]{16}|play\/assets\/[^/]+-[A-Za-z0-9_-]{8}|learn\/[^/]+\/g-[0-9a-f]{8})\.(js|css|woff2?)$/;

// the local URLs a page loads by markup
export function loadedUrls(html) {
  const urls = [];
  const attr = (tag, name) => { const m = new RegExp(`\\s${name}=(["'])([^"']+)\\1`, 'i').exec(tag); if (m) urls.push(m[2]); };
  for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) attr(tag, 'src');
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) if (/\srel=["']?(stylesheet|preload|modulepreload|icon|apple-touch-icon)\b/i.test(tag)) attr(tag, 'href');
  for (const [, css] of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) for (const m of css.matchAll(/url\((["']?)([^)"']+)\1\)/g)) urls.push(m[2]);
  // the ads loader (ads-build.mjs loaderize): var L=[{"src":..},..]
  for (const [, list] of html.matchAll(/<script>\(function\(\)\{var L=(\[[\s\S]*?\]),d=document;/g)) { try { for (const a of JSON.parse(list)) if (a && a.src) urls.push(a.src); } catch { urls.push('(unreadable loader list)'); } }
  return urls.filter(u => !/^([a-z][a-z0-9+.-]*:|\/\/|#|\$\{)/i.test(u));
}

// what is wrong with the page `rel` (its path under dir): one line per URL
export function unhashedRefs(dir, rel, html) {
  const bad = [];
  for (const url of loadedUrls(html)) {
    const [p, q = ''] = url.split('?');
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), p));
    const file = path.join(dir, target);
    if (target.startsWith('..') || !fs.existsSync(file)) { bad.push(`${url}: no such file`); continue; }
    if (HASHED_NAME.test(target) && !q) continue;
    const want = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 10);
    if (q !== 'v=' + want) bad.push(`${url}: ${q ? 'a stale hash' : 'no content hash'} (want ?v=${want})`);
  }
  return bad;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
  const dir = path.resolve(process.argv[2] || path.join(REPO, 'dist/quantl'));
  const pages = (function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []); })(dir);
  let n = 0, refs = 0;
  for (const f of pages.sort()) {
    const rel = path.relative(dir, f).split(path.sep).join('/'), html = fs.readFileSync(f, 'utf8');
    refs += loadedUrls(html).length;
    for (const b of unhashedRefs(dir, rel, html)) { console.log(`${rel}: ${b}`); n++; }
  }
  console.log(`${pages.length} pages, ${refs} local files loaded: ${n ? n + ' without a content hash' : 'every one with a content hash'}`);
  process.exit(n ? 1 : 0);
}
