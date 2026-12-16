// Every built page that carries a data: image (the home's lesson thumbnails, a lesson summary's
// card stills, a data: favicon) must have a Content-Security-Policy that lets it load, both in the
// page's meta tag and in the _headers rule that serves it. A browser enforces both, and a page
// whose default-src is 'none' with no img-src shows every such image broken.
// Reads a built site: DIST=<dir> node --test lessons/home/tools/csp-images.test.mjs (default dist/quantl)
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const DIST = path.resolve(process.env.DIST || path.join(REPO, 'dist/quantl'));
const pages = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) pages.push(p); } })(DIST);
const allows = (csp, src) => {
  const dirs = Object.fromEntries(csp.split(';').map(s => s.trim().split(/\s+/)).filter(a => a[0]).map(([k, ...v]) => [k.toLowerCase(), v]));
  const list = dirs['img-src'] ?? dirs['default-src'];
  return !list || list.includes(src) || list.includes('*');
};
// _headers: "path" lines followed by indented "Name: value" lines; a path ending in * is a prefix
const rules = [];
for (const line of fs.readFileSync(path.join(DIST, '_headers'), 'utf8').split('\n')) {
  if (/^\//.test(line)) rules.push({ pat: line.trim(), csp: [] });
  else if (/^\s+Content-Security-Policy:/i.test(line) && rules.length) rules.at(-1).csp.push(line.replace(/^\s+Content-Security-Policy:\s*/i, ''));
}
const urlOf = rel => '/' + rel.replace(/(^|\/)index\.html$/, '$1');
const headerCsps = rel => { const u = urlOf(rel); return rules.filter(r => r.pat.endsWith('*') ? u.startsWith(r.pat.slice(0, -1)) : r.pat === u || r.pat === '/' + rel).flatMap(r => r.csp); };

test('pages with data: images allow them', () => {
  const bad = [];
  let checked = 0;
  for (const file of pages) {
    const html = fs.readFileSync(file, 'utf8'), rel = path.relative(DIST, file).split(path.sep).join('/');
    if (!/data:image\//.test(html)) continue;
    checked++;
    const meta = html.match(/http-equiv="Content-Security-Policy" content="([^"]*)"/i);
    if (meta && !allows(meta[1].replace(/&#39;|&apos;/g, "'"), 'data:')) bad.push(`${rel}: meta CSP blocks data: images`);
    for (const h of headerCsps(rel)) if (!allows(h, 'data:')) bad.push(`${rel}: _headers CSP blocks data: images`);
  }
  assert.ok(checked > 100, `only ${checked} pages with data: images found in ${DIST}`);
  assert.deepEqual(bad.slice(0, 12), [], `${bad.length} problems`);
});
