// Checks the built site's security headers and Content-Security-Policies (from build-site.mjs) in a real
// browser, served by python3 -m http.server, then runs check-site.mjs.
//   node lessons/home/tools/check-security.mjs [--quick] [--no-site]
//     --quick     only the first two lessons (the home, the game and the legal pages are always visited)
//     --no-site   skip check-site.mjs at the end
//     --all       visit every page, not only those changed since the published site (security-scope.mjs)
//     --fresh     ignore the record of visits that passed in an earlier run on the same bytes
// 1. static checks: every page has its meta CSP first in <head>; _headers gives every page's URLs the
//    same policy plus frame-ancestors (lessons and guides: one shared rule, the same policy with its
//    hashes widened to 'unsafe-inline'); _headers stays within Cloudflare Pages' 100 rules and 2,000
//    characters a line; no rule overlaps another on a header; vercel.json says the same as _headers;
//    no meta policy names another origin, 'unsafe-eval', or an inline script without a hash; every local
//    script, stylesheet and font a page loads carries a content hash (cache-refs.mjs).
//    In pass "headers" a page gets both, as on a real host, and the meta's hashes still decide.
// 2. pass "meta": python's server sends no headers, so the meta CSP is what the browser enforces.
// 3. pass "headers": every same-origin response gets the headers _headers gives its path (Playwright
//    route interception), so the browser enforces the header CSP, X-Frame-Options, COOP and the rest.
//    Also checks that another origin can't frame the site.
// Each pass visits the home and its views, both versions of the game from the home's two buttons (the zero-matrix
// wipe each time), version 2 (play/: How to play, today's puzzle solved with the sound on, its rank and Play again
// after it, then, with the save cleared, a run given up), version 1 (play/v1/: a round played, a finished day's end
// screen with its rank and Play again, ?teasers with a teaser and its music, ?more), the legal pages, and every lesson's index.html (both modes, a few beats each) and guide.html. It fails on any
// securitypolicyviolation event, page error, console error, HTTP error, or request to another origin.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
import crypto from 'node:crypto';
import { adPolicy, isLooser } from './ads-build.mjs';
import { startPuzzle, solvePuzzle } from './daily-solve.mjs';
import { unhashedRefs } from './cache-refs.mjs';

const uniqArr = a => [...new Set(a)];

const args = new Set(process.argv.slice(2));
const TOOLS = path.dirname(new URL(import.meta.url).pathname);
const REPO = path.resolve(TOOLS, '../../..');
const DIST = path.join(REPO, 'dist/quantl');
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log(`${cond ? '  ok  ' : '  FAIL'} ${msg}`); return cond; };
// the pages to visit: those changed since the published site, less those passed in an earlier run (security-scope.mjs)
const SCOPE = (await import('./security-scope.mjs')).securityScope({ repo: REPO, dist: DIST, args });

/* ---------- the header files ---------- */
function parseHeaders(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { rules.push({ path: line.trim(), headers: {} }); continue; }
    const i = line.indexOf(':');
    rules.at(-1).headers[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return rules;
}
const RULES = parseHeaders(fs.readFileSync(path.join(DIST, '_headers'), 'utf8'));
const matchRule = (p, url) => p.endsWith('*') ? url.startsWith(p.slice(0, -1)) : url === p;
// the headers Netlify / Cloudflare Pages send for a path; a header two matching rules both set is an error
function headersFor(url) {
  const out = {};
  for (const r of RULES) if (matchRule(r.path, url)) for (const [k, v] of Object.entries(r.headers)) {
    if (k in out) throw new Error(`_headers: ${url} gets ${k} from two rules`);
    out[k] = v;
  }
  return out;
}
// Vercel: path-to-regexp sources ((.*) groups, escaped dots, an optional trailing slash); a later
// match overrides an earlier one
const VERCEL = JSON.parse(fs.readFileSync(path.join(DIST, 'vercel.json'), 'utf8'));
const vercelRe = src => new RegExp('^' + src.split(/(\(\.\*\))/).map(s => s === '(.*)' ? '(.*)' : s.replace(/\\\./g, '.').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('') + (src === '/' ? '' : '/?') + '$');
function vercelHeadersFor(url) {
  const out = {};
  for (const r of VERCEL.headers) if (vercelRe(r.source).test(url)) for (const { key, value } of r.headers) out[key] = value;
  return out;
}
const parseCsp = s => Object.fromEntries(s.split(';').map(d => d.trim().split(/\s+/)).filter(d => d[0]).map(([k, ...v]) => [k, v]));

/* ---------- 1. static checks ---------- */
console.log('== static');
const htmlFiles = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? htmlFiles(path.join(dir, e.name)) : e.name.endsWith('.html') ? [path.join(dir, e.name)] : []);
const PAGES = htmlFiles(DIST).map(f => path.relative(DIST, f).split(path.sep).join('/')).sort();
const urlsOf = rel => rel.endsWith('index.html') ? ['/' + rel.slice(0, -'index.html'.length), '/' + rel] : ['/' + rel, '/' + rel.slice(0, -'.html'.length)];
const metaCsp = {};
// the pages that share one header rule, /learn/* (build-site.mjs)
const SHARED_CSP = /^learn\//;
// the ads (docs/superpowers/specs/2026-12-13-ads-design.md): build-site.mjs says which pages carry them
const ADS_FILE = path.join(REPO, 'dist/ads-build.json');
let ADS = { on: false };
try { ADS = JSON.parse(fs.readFileSync(ADS_FILE, 'utf8')); } catch (e) { ADS = null; }
ok(ADS !== null && typeof ADS.on === 'boolean', `ads: build summary present (dist/ads-build.json: ${ADS ? JSON.stringify(ADS) : 'missing or unreadable'})`);
if (!ADS) ADS = { on: false };
const isAdPage = rel => !!ADS.on && ((ADS.home && rel === 'index.html') || (ADS.guide && /^learn\/[^/]+\/guide\.html$/.test(rel)) || (ADS.game && rel === 'play/index.html'));
// with the game's ads on, play/index.html is a shell that frames the game, now play/game.html: the one page the site
// itself may frame (frame-ancestors 'self', X-Frame-Options: SAMEORIGIN); every other page still can't be framed
const FRAMED = rel => !!ADS.on && !!ADS.game && rel === 'play/game.html';
const ADS_HOST = /^https:\/\/pagead2\.googlesyndication\.com\//;
const cspText = dirs => dirs.map(d => d.join(' ')).join('; ');
const sha256 = s => `'sha256-${crypto.createHash('sha256').update(s.replace(/\r\n?/g, '\n'), 'utf8').digest('base64')}'`;
const inlineScripts = html => [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  .filter(m => !/\bsrc\s*=/i.test(m[1]) && (() => { const t = (m[1].match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1]; return !t || /^(module|text\/javascript|application\/javascript)$/i.test(t); })())
  .map(m => m[2]);
{
  const bad = [], adBad = [], leak = [];
  for (const rel of PAGES) {
    const html = fs.readFileSync(path.join(DIST, rel), 'utf8');
    if (!isAdPage(rel) && /adsbygoogle|googlesyndication|\bads\.js\b|QUANTL_ADS/.test(html)) leak.push(rel);
    const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
    if (!m) { bad.push(`${rel}: no meta CSP`); continue; }
    metaCsp[rel] = m[1];
    if (/<(script|style|link)\b/i.test(html.slice(0, m.index))) bad.push(`${rel}: something loads before the meta CSP`);
    const meta = parseCsp(m[1]);
    if (isAdPage(rel)) {
      // Google's strict policy, the page's inline-script hashes in place of a nonce; the browser rules below are for the other pages
      const want = adPolicy(uniqArr(inlineScripts(html).map(sha256)));
      if (m[1] !== cspText(want.meta)) adBad.push(`${rel}: meta CSP is not the strict ad policy (${m[1].slice(0, 160)}…)`);
      if (/<script\b[^>]*\bsrc\s*=/i.test(html)) adBad.push(`${rel}: a <script src> that 'strict-dynamic' would block (the loader should insert it)`);
      for (const u of urlsOf(rel)) {
        const h = headersFor(u), hv = h['Content-Security-Policy'] || '';
        const exact = rel === 'index.html' || rel === 'play/index.html';
        if (exact ? hv !== cspText(want.header) : !isLooser(Object.entries(parseCsp(hv)).map(([k, v]) => [k, ...v]), want.meta)) adBad.push(`_headers: ${u}: header CSP ${exact ? 'is not the strict ad policy' : 'is not looser than the page\'s'}`);
        if (h['X-Frame-Options'] !== 'DENY') adBad.push(`_headers: ${u} lacks X-Frame-Options: DENY`);
        if (JSON.stringify(Object.entries(h).sort()) !== JSON.stringify(Object.entries(vercelHeadersFor(u)).sort())) adBad.push(`vercel.json and _headers differ for ${u}`);
      }
      continue;
    }
    for (const k of ['frame-ancestors', 'report-uri', 'sandbox']) if (meta[k]) bad.push(`${rel}: meta CSP has ${k}, which meta can't carry`);
    for (const k of ['default-src', 'base-uri', 'form-action', 'object-src']) if (meta[k]?.join() !== "'none'") bad.push(`${rel}: ${k} is not 'none'`);
    if (!meta['upgrade-insecure-requests']) bad.push(`${rel}: no upgrade-insecure-requests`);
    const all = Object.values(meta).flat();
    if (all.includes("'unsafe-eval'") || all.includes("'wasm-unsafe-eval'")) bad.push(`${rel}: allows eval`);
    if ((meta['script-src'] || []).includes("'unsafe-inline'")) bad.push(`${rel}: script-src allows inline scripts`);
    const other = all.filter(s => !/^'(none|self|unsafe-inline|sha256-[A-Za-z0-9+/=]+)'$|^data:$/.test(s));
    if (other.length) bad.push(`${rel}: unexpected sources ${other.join(' ')}`);
    const inline = (html.match(/<script(?![^>]*\bsrc=)[^>]*>/gi) || []).length;
    if (inline && (meta['script-src'] || []).filter(s => s.startsWith("'sha256-")).length === 0) bad.push(`${rel}: inline scripts but no hashes`);
    for (const u of urlsOf(rel)) {
      const h = headersFor(u), v = vercelHeadersFor(u);
      if (SHARED_CSP.test(rel) && ADS.guide) {
        // with the guides' ads on, /learn/* is looser than every page under it, and each page's own meta decides
        const hd = h['Content-Security-Policy'] ? parseCsp(h['Content-Security-Policy']) : {};
        if (!isLooser(Object.entries(hd).map(([k, v]) => [k, ...v]), Object.entries(meta).map(([k, v]) => [k, ...v])) || hd['frame-ancestors']?.join() !== "'none'") bad.push(`_headers: ${u}: header CSP is not looser than the page's own, or lacks frame-ancestors`);
      } else if (SHARED_CSP.test(rel)) {
        // lessons and guides share one header rule (Cloudflare Pages takes 100 rules): the page's own policy with its
        // script and style-element hashes widened to 'unsafe-inline'. The meta CSP keeps the hashes, and the browser
        // enforces both, so an inline script still runs only if its hash is listed.
        const hd = h['Content-Security-Policy'] ? parseCsp(h['Content-Security-Policy']) : {};
        const widened = k => (hd[k] || []).every(s => s === "'self'" || s === "'unsafe-inline'")
          && (meta[k] || []).every(s => hd[k]?.includes(s.startsWith("'sha256-") ? "'unsafe-inline'" : s));
        const same = Object.keys({ ...meta, ...hd }).every(k => k === 'script-src' || k === 'style-src-elem' || k === 'frame-ancestors'
          || (meta[k] || []).join(' ') === (hd[k] || []).join(' '));
        if (!same || !widened('script-src') || !widened('style-src-elem') || hd['frame-ancestors']?.join() !== "'none'") bad.push(`_headers: ${u} has no CSP, or not the page's own widened to 'unsafe-inline' plus frame-ancestors`);
      } else if (h['Content-Security-Policy'] !== `${m[1].replace(/; upgrade-insecure-requests$/, '')}; frame-ancestors ${FRAMED(rel) ? "'self'" : "'none'"}; upgrade-insecure-requests`) bad.push(`_headers: ${u} has no CSP, or not the page's own plus frame-ancestors`);
      if (JSON.stringify(Object.entries(h).sort()) !== JSON.stringify(Object.entries(v).sort())) bad.push(`vercel.json and _headers differ for ${u}`);
      if (h['X-Frame-Options'] !== (FRAMED(rel) ? 'SAMEORIGIN' : 'DENY') || !/max-age=0/.test(h['Cache-Control'] || '')) bad.push(`_headers: ${u} lacks X-Frame-Options or a short Cache-Control`);
    }
  }
  ok(leak.length === 0, `ads: no ad code on lessons, the game itself or the legal pages${leak.length ? ': ' + leak.join(', ') : ''}`);
  if (ADS.on) ok(adBad.length === 0, `ads: the ad pages (${PAGES.filter(isAdPage).length}) have the strict ad policy, no <script src>, and their header${adBad.length ? ':\n        ' + adBad.slice(0, 12).join('\n        ') : ''}`);
  ok(bad.length === 0, `${PAGES.length - PAGES.filter(isAdPage).length} pages: meta CSP first in <head>, strict, and the same as the header CSP in _headers and vercel.json (lessons and guides: widened, see SHARED_CSP)${bad.length ? ':\n        ' + bad.join('\n        ') : ''}`);
  // Cloudflare Pages reads at most 100 rules from _headers, each line at most 2,000 characters
  const longest = Math.max(...fs.readFileSync(path.join(DIST, '_headers'), 'utf8').split('\n').map(l => l.length));
  ok(RULES.length <= 100 && longest <= 2000, `_headers within Cloudflare Pages' limits: ${RULES.length} rules (at most 100), longest line ${longest} characters (at most 2,000)`);
  // play/assets: the legal pages' stylesheet and the fonts it loads, each name with a content hash, so they may be cached for good
  const assets = fs.readdirSync(path.join(DIST, 'play/assets'));
  const legalCss = assets.filter(f => /\.css$/.test(f)), used = new Set(legalCss);
  for (const f of legalCss) for (const m of fs.readFileSync(path.join(DIST, 'play/assets', f), 'utf8').matchAll(/url\(\.\/([^)]+)\)/g)) used.add(m[1]);
  const linked = ['privacy.html', 'terms.html', 'security.html'].flatMap(f => [...fs.readFileSync(path.join(DIST, 'play', f), 'utf8').matchAll(/href="\.\/assets\/([^"]+)"/g)].map(m => m[1]));
  ok(assets.length > 0 && assets.every(f => /-[A-Za-z0-9_-]{8}\.[a-z0-9]+$/.test(f) && used.has(f) && /immutable/.test(headersFor('/play/assets/' + f)['Cache-Control'] || ''))
    && linked.length === 3 && linked.every(f => legalCss.includes(f)),
    `play/assets: the legal pages' ${assets.length} files (${legalCss.join(', ')} and the fonts it loads), each hashed, used and immutable`);
  for (const f of ['/site.js', '/core/quantl.js', '/layouts/zoom.js', '/fonts/KaTeX_Main-Regular.woff2', '/play/assets/' + legalCss[0]]) {
    const h = headersFor(f);
    ok(h['X-Content-Type-Options'] === 'nosniff' && h['Cache-Control'] && !h['Content-Security-Policy'] && JSON.stringify(Object.entries(h).sort()) === JSON.stringify(Object.entries(vercelHeadersFor(f)).sort()), `${f}: nosniff, ${h['Cache-Control']}, same on Vercel`);
  }
  const g = headersFor('/');
  ok(/max-age=\d{8,}/.test(g['Strict-Transport-Security']) && g['Cross-Origin-Opener-Policy'] === 'same-origin' && g['Cross-Origin-Resource-Policy'] === 'same-origin'
    && /^(no-referrer|same-origin|strict-origin|strict-origin-when-cross-origin)$/.test(g['Referrer-Policy']) && ['camera', 'microphone', 'geolocation', 'payment', 'usb'].every(f => g['Permissions-Policy'].includes(`${f}=()`)),
    'HSTS, COOP, CORP, Referrer-Policy and Permissions-Policy on every file');
  // the turn card follows the phone's tilt: the site's own pages may read the motion sensors, nothing else may
  const pp = (g['Permissions-Policy'] || '').split(/,\s*/);
  ok(pp.includes('accelerometer=(self)') && pp.includes('gyroscope=(self)') && pp.includes('magnetometer=()') && !pp.some(d => /^(accelerometer|gyroscope)=\*/.test(d)),
    'motion sensors: own pages only');
  // every file of the site's own a page loads carries a content hash, so a CDN that keeps plain names longer than our
  // Cache-Control (Cloudflare's Browser Cache TTL) can't serve a new page an old script (cache-refs.mjs)
  const unhashed = PAGES.flatMap(rel => unhashedRefs(DIST, rel, fs.readFileSync(path.join(DIST, rel), 'utf8')).map(b => `${rel}: ${b}`));
  ok(unhashed.length === 0, `every local script, stylesheet and font a page loads has a content hash${unhashed.length ? ` (${unhashed.length} without):\n        ` + unhashed.slice(0, 12).join('\n        ') : ''}`);
}

/* ---------- the server ---------- */
const port = await new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', DIST], { stdio: 'ignore' });
const BASE = `http://127.0.0.1:${port}/`;
for (let i = 0; i < 50; i++) { try { await fetch(BASE); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }

const COURSE = JSON.parse(fs.readFileSync(path.join(DIST, 'course.js'), 'utf8').replace(/^window\.COURSE = /, '').replace(/;\s*$/, ''));
let LESSONS = COURSE.chapters.flatMap(c => c.lessons).filter(l => l.status === 'ready').map(l => l.dir);
if (args.has('--quick')) LESSONS = LESSONS.slice(0, 2);

const PASSES = [
  { name: 'meta', headers: false, vp: { width: 1280, height: 640 } },
  { name: 'headers', headers: true, vp: { width: 1280, height: 640 } },
  { name: 'headers, phone', headers: true, vp: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, few: true },
];

const browser = await chromium.launch();
try {
  for (const pass of PASSES) {
    console.log(`\n== pass: ${pass.name}${pass.headers ? ' (header CSP and headers from _headers, by route interception)' : ' (meta CSP only: python sends no headers)'}`);
    const ctx = await browser.newContext({ viewport: { width: pass.vp.width, height: pass.vp.height }, isMobile: !!pass.vp.isMobile, hasTouch: !!pass.vp.hasTouch, deviceScaleFactor: pass.vp.deviceScaleFactor || 1 });
    // an upright phone that chose "Keep it upright" on the turn card (check-turn.mjs tests the card): these checks are of the upright layouts
    await ctx.addInitScript(() => { try { localStorage.setItem('quantl-keep-upright', '1'); } catch (e) {} });
    const problems = [];
    let where = '';
    const note = s => problems.push(`[${where}] ${s}`);
    await ctx.exposeBinding('__cspViolation', (src, v) => note(`CSP violation: ${v.directive} blocked ${v.blocked || '(inline)'} at ${v.source}:${v.line} "${v.sample}"`));
    await ctx.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', e => window.__cspViolation({ directive: e.effectiveDirective, blocked: e.blockedURI, source: e.sourceFile, line: e.lineNumber, sample: e.sample }), true);
    });
    const htmlSeen = new Set();
    if (pass.headers) {
      await ctx.route(u => u.href.startsWith(BASE), async route => {
        const res = await route.fetch();
        const url = new URL(route.request().url()).pathname;
        const extra = headersFor(url);
        if (/html/.test(res.headers()['content-type'] || '')) {
          htmlSeen.add(url);
          if (!extra['Content-Security-Policy']) note(`${url}: an HTML page with no CSP in _headers`);
        }
        await route.fulfill({ response: res, headers: { ...res.headers(), ...extra } });
      });
    }
    // Google's ad script (on the ad pages only) is answered by a stand-in that fills nothing: check-ads.mjs tests the slots
    if (ADS.on) await ctx.route(ADS_HOST, route => route.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.adsbygoogle = window.adsbygoogle || [];' }));
    const page = await ctx.newPage();
    const watch = p => {
      p.on('pageerror', e => note(`pageerror ${p.url()}: ${e.message}`));
      p.on('console', m => { if (m.type() === 'error' || /Content.Security.Policy|Permissions.Policy|X-Frame-Options/i.test(m.text())) note(`console.${m.type()} ${p.url()}: ${m.text().slice(0, 300)}`); });
      p.on('request', r => { const u = r.url(); if (ADS_HOST.test(u) && ADS.on && isAdPage(new URL(p.url()).pathname.slice(1).replace(/(^|\/)$/, '$1index.html'))) return; if (!u.startsWith(BASE) && !/^(data|blob|about):/.test(u)) note(`request to another origin: ${u}`); });
      p.on('response', r => { if (r.status() >= 400) note(`HTTP ${r.status()} ${r.url()}`); });
    };
    watch(page);
    ctx.on('page', p => { if (p !== page) watch(p); });
    const wait = ms => page.waitForTimeout(ms);
    const visit = async (label, fn) => {
      if (SCOPE.skip(pass.name, label)) return;
      where = label;
      const before = problems.length;
      try { await fn(); } catch (e) { note(`${e.message.split('\n')[0]}`); }
      ok(problems.length === before, `${label}${problems.length > before ? ':\n        ' + problems.slice(before).join('\n        ') : ''}`);
      SCOPE.done(pass.name, label, problems.length === before);
    };
    // the game's own document: the shell's frame when the game's ads are on, else the page itself
    // (the frame only: a top-level play/game.html would mean the game had left the shell)
    const G = () => {
      if (!(ADS.on && ADS.game)) return page;
      const f = page.frames().find(f => f.parentFrame() && /\/play\/game(\.html)?$/.test(new URL(f.url()).pathname));
      if (!f) throw new Error(`the game is not in the shell's frame (top ${page.url()})`);
      return f;
    };
    const clickIf = async (sel, root = page) => { const l = root.locator(sel).first(); return !!(await l.count() && await l.isVisible() && await l.click({ timeout: 5000 }).then(() => true, () => false)); };

    // the home and its views; seeded progress so the progress bars (style attributes) and dots show
    await visit('home: views by click', async () => {
      await page.goto(BASE); await wait(3500);
      await page.evaluate(() => {
        const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
        localStorage.setItem('quantl:daily:v1', JSON.stringify({ v: 1, attempts: [{ id: 1, date: day, started_at: Date.now() - 6e4, finished_at: Date.now(), time_ms: 42170, input_type: 'mouse', status: 'solved', ranked: true, introMs: 6640 }] }));
        localStorage.setItem('lesson-v1:drawing-conclusions', JSON.stringify({ i: 12, guesses: {} }));
        localStorage.setItem('lesson-v1:conditional-statements', JSON.stringify({ i: 5, guesses: {} }));
      });
      await page.reload(); await wait(3500);
      await page.click('.zm-learn'); await wait(3000);
      await page.click('[data-zoom-key="geometry"] .zm-tg'); await wait(3000);
      await page.click('[data-zoom-key="ch-1"] .zm-tg'); await wait(3000);
      // select a few lessons on the chapter's ruler: each shows its panel, with its thumbnail (the ruler
      // holds every point of the course; only this chapter's lessons are on it, the rest are .off; a click on the
      // selected one would open it)
      for (const i of [0, 1, 3]) { const pt = page.locator('.zm-pt.lsn:not(.off)').nth(i); if (await pt.count() && await pt.getAttribute('aria-pressed') !== 'true') { await pt.locator('> *').first().click({ timeout: 5000 }).catch(() => pt.click({ timeout: 5000 })); await wait(1200); } }
      if (await page.locator('.zm-mode button').count()) { await page.locator('.zm-mode button[data-m="teach"]').click(); await wait(600); await page.locator('.zm-mode button[data-m="learn"]').click(); await wait(600); }
      await page.goBack(); await wait(3000); await page.goBack(); await wait(3000); await page.goBack(); await wait(3000);
    });
    await visit('home: deep links', async () => {
      for (const h of ['#/learn', '#/learn/geometry', '#/learn/geometry/1', '#/learn/geometry/2', '#/learn/geometry/3', '#/learn/nowhere']) { await page.goto('about:blank'); await page.goto(BASE + h); await wait(2600); }
    });
    await visit('home: a lesson guide from its panel, then its back links', async () => {
      await page.goto(BASE + '#/learn/geometry/1'); await wait(3000);
      await page.locator('.zm-mode button[data-m="teach"]').click(); await wait(1500); // the guide button shows in teach mode
      const g = page.locator('.zm-guide').first();
      if (!(await g.count())) return note('no guide link on the chapter view');
      await g.click();
      await page.waitForURL(/\/learn\/[^/]+\/guide\.html$/, { timeout: 15000 }); await wait(2500);
      await page.locator('.guide-back a').nth(1).click(); await wait(3000);   // All lessons: the course at this chapter
      await page.goto(BASE + 'learn/01-1-drawing-conclusions/guide.html'); await wait(1500);
      await page.locator('.guide-back a').first().click(); await wait(2500); // Back to the lesson
    });
    await visit('home → lesson → back', async () => {
      await page.goto(BASE + '#/learn/geometry/1'); await wait(3000);
      await page.locator('.zm-ol').click();
      await page.waitForURL(/\/learn\/[^/]+\/\?mode=/, { timeout: 15000 }); await wait(2500);
      await page.click('#quantl-home'); await wait(3000);
    });

    // the game card: each button wipes the home with the zero matrix, then opens its version
    for (const [i, where] of [[0, 'play/v1/'], [1, 'play/']]) {
      await visit(`home: "Try version ${i + 1}" → ${where}`, async () => {
        await page.goto(BASE); await wait(3500);
        await page.locator('.zm-game .zm-play').nth(i).click(); await wait(500);
        if (!(await page.evaluate(() => document.querySelectorAll('#stage > svg[data-q-overlay]').length).catch(() => 0))) note('no zero matrix after the click');
        await page.waitForURL(BASE + where, { timeout: 15000 }); await wait(3000);
      });
    }
    // version 2, the Daily: How to play, today's puzzle solved with the sound on, its rank and Play again for practice
    // after it; then, with the save cleared, a run given up
    await visit('game: play/ (How to play, a solve, its rank and Play again, a run given up)', async () => {
      // the home's visit saved a solve of today's puzzle (one try a day), so start from no run
      await page.goto(BASE + 'play/'); await G().evaluate(() => localStorage.removeItem('quantl:daily:v1'));
      await page.goto(BASE + 'play/'); await wait(3000);
      if (await clickIf('#howBtn', G())) { await wait(1200); await clickIf('#howX', G()); await wait(800); } else note('no How to play button');
      await clickIf('#mute', G()); await wait(300); await clickIf('#mute', G());
      if (!(await solvePuzzle(G(), page))) note('could not solve the puzzle in the game');
      await wait(4000); // the results draw in
      if (!(await G().evaluate(() => /Play again for practice/.test((document.getElementById('again') || {}).textContent || '') && /#\d[\d,]* of \d/.test(document.getElementById('results').textContent)))) note('no rank or no "Play again for practice" on the results');
      await page.goto(BASE + 'play/'); await wait(3000);
      if (!(await G().evaluate(() => /Play again for practice/.test((document.getElementById('start') || {}).textContent || '')))) note('no "Play again for practice" on the home after today\'s run');
      await G().evaluate(() => localStorage.removeItem('quantl:daily:v1'));
      await page.goto(BASE + 'play/'); await wait(3000);
      await startPuzzle(G()); await wait(800);
      await G().click('#giveup'); await wait(400); await G().click('#giveYes'); await wait(3000);
      if (!(await G().evaluate(() => /You gave up/.test(document.getElementById('results').textContent)))) note('the run given up did not end at its results');
    });
    // version 1, the original game (play/v1/, never framed): a round or two with the sound on, a teaser with its music, More
    await visit('game version 1: play/v1/ (a round played)', async () => {
      await page.goto(BASE + 'play/v1/'); await wait(4000);
      await page.waitForFunction(() => { const b = document.getElementById('primary'); return b && !b.disabled; }, null, { timeout: 30000 });
      await page.click('#primary'); await wait(1500); // Start
      await clickIf('#mute'); await wait(300); await clickIf('#mute');
      const box = await page.locator('#stage').boundingBox();
      let submitted = 0;
      for (let k = 0; k < 14 && submitted < 2; k++) {
        const inp = page.locator('#controls input[type=text], #controls input:not([type])').first();
        if (await inp.count() && await inp.isEditable()) await inp.fill('2');
        for (const r of await page.locator('#controls input[type=range]').all()) await r.focus().then(() => page.keyboard.press('ArrowRight'));
        await page.mouse.move(box.x + box.width * 0.4, box.y + box.height * 0.5); await page.mouse.down();
        await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.45, { steps: 8 }); await page.mouse.up();
        await wait(800);
        const label = await page.evaluate(() => { const b = document.getElementById('primary'); return b && !b.disabled ? b.textContent.trim() : null; });
        if (label) { if (/Submit/.test(label)) submitted++; await page.click('#primary'); }
        await wait(2200);
      }
      if (submitted < 1) note('could not submit an answer in version 1');
    });
    // version 1's end screen, a finished day seeded: its rank and Play again for practice (inline, hashed in the CSP), pressed
    await visit('game version 1: play/v1/ (a finished day: its rank, Play again)', async () => {
      await page.goto(BASE + 'play/v1/?debug'); await wait(2500);
      await page.evaluate(() => {
        const app = window.__quantl.app, d = new Date(), p = n => String(n).padStart(2, '0'), day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
        const tasks = app.tasks.map(t => t.id);
        localStorage.setItem('quantl:day:' + day, JSON.stringify({ v: 1, day, fmt: 3, tasks, active: null, rounds: tasks.map((task, i) => ({ task, score: [80, 75, 60, 90, 40, 70][i], answer: null, timedOut: true })) }));
      });
      await page.goto(BASE + 'play/v1/?debug'); await wait(2500);
      await clickIf('#primary'); // See your results
      await page.waitForFunction(() => !!document.getElementById('quantl-v1-rank'), null, { timeout: 30000 }).catch(() => note('no rank on the end screen'));
      if (!(await clickIf('#quantl-v1-again'))) note('no Play again for practice on the end screen');
      await wait(3000);
      if (!(await page.evaluate(() => document.getElementById('primary')?.textContent.trim() === 'Start'))) note('Play again did not open a fresh start screen');
      await page.evaluate(() => Object.keys(localStorage).filter(k => /^quantl:(day|v1:run):/.test(k)).forEach(k => localStorage.removeItem(k)));
    });
    await visit('game version 1: play/v1/?teasers (a teaser opened, with its music)', async () => {
      const music = [];
      const onReq = r => { if (/\/play\/v1\/music\/.+\.mp3$/.test(r.url())) music.push(r.url()); };
      page.on('request', onReq);
      await page.goto(BASE + 'play/v1/?teasers'); await wait(3500);
      await page.locator('#stage a').first().click({ timeout: 10000 }); await wait(3000);
      const box = await page.locator('#stage').boundingBox();
      for (let k = 0; k < 4; k++) {
        await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.6); await wait(1200);
        const label = await page.evaluate(() => { const b = document.getElementById('primary'); return b && !b.disabled && b.offsetParent ? b.textContent.trim() : null; });
        if (label) { await page.click('#primary'); await wait(1800); }
      }
      page.off('request', onReq);
      // the reason version 1's policy has connect-src 'self'
      if (!music.length) note('the teaser fetched no music: check whether connect-src is still needed');
    });
    await visit('game version 1: play/v1/?more', async () => {
      await page.goto(BASE + 'play/v1/?more'); await wait(4000);
      for (let k = 0; k < 3; k++) {
        const label = await page.evaluate(() => { const b = document.getElementById('primary'); return b && !b.disabled && b.offsetParent ? b.textContent.trim() : null; });
        if (label) { await page.click('#primary'); await wait(2500); }
      }
    });
    if (ADS.on && ADS.game) await visit('game: play/game.html alone (the framed game, no ads)', async () => { await page.goto(BASE + 'play/game.html'); await wait(3000); });
    if (!pass.few) for (const f of ['privacy.html', 'terms.html', 'security.html']) await visit(`game: play/${f}`, async () => { await page.goto(BASE + 'play/' + f); await wait(800); });

    // every lesson: the chooser, a few beats in each mode, and the guide
    for (const dir of pass.few ? LESSONS.slice(0, 1) : LESSONS) {
      await visit(`lesson ${dir}`, async () => {
        const u = `${BASE}learn/${dir}/`;
        await page.goto(u); await wait(1500);
        await page.click('#chooser button[data-mode="learn"]', { timeout: 10000 });
        await page.waitForFunction(() => window.player && window.player.started, null, { timeout: 15000 }); await wait(1500);
        for (const mode of ['learn', 'teach']) {
          await page.goto(`${u}?mode=${mode}`);
          await page.waitForFunction(() => window.player && window.player.started, null, { timeout: 15000 }); await wait(1500);
          for (let k = 0; k < 4; k++) {
            if (pass.vp.hasTouch) await clickIf('#next'); else await page.keyboard.press('ArrowRight');
            await wait(1300);
            // a question or an exploration: touch the figure (an option label, else the middle of the
            // stage), so the widget's input path runs too
            if (await page.evaluate(() => /asking|exploring/.test(document.body.dataset.mode))) {
              const opt = page.locator('#labels .lbl:visible').first();
              if (await opt.count()) await opt.click({ timeout: 3000 }).catch(() => {});
              else { const b = await page.locator('#stage').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
              await wait(800);
              if (pass.vp.hasTouch) await clickIf('#next'); else await page.keyboard.press('ArrowRight');
              await wait(1000);
            }
          }
        }
        // switch mode from the label, once the beat is done
        await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 10000 }).catch(() => {});
        await clickIf('#mode-label'); await wait(1000);
        // the lesson summary: its cards show each part as a data: JPEG still, which the page's policy must allow
        if (await page.evaluate(() => !!(window.player && window.player.summary && window.player.summary.button))) {
          await page.evaluate(() => window.player.summary.button.click()); await wait(2500);
          const im = await page.evaluate(() => { const q = [...document.querySelectorAll('.qs-card img')]; return { n: q.length, bad: q.filter(i => !(i.complete && i.naturalWidth > 0)).length }; });
          if (im.bad) note(`summary: ${im.bad} of ${im.n} card images did not load`);
        }
      });
      if (!pass.few) await visit(`guide  ${dir}`, async () => {
        await page.goto(`${BASE}learn/${dir}/guide.html`); await wait(1500);
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await wait(800);
      });
    }

    if (pass.headers) {
      const missing = [...htmlSeen].filter(u => !headersFor(u)['Content-Security-Policy']);
      ok(htmlSeen.size > 0 && missing.length === 0, `every HTML response carried a header CSP (${htmlSeen.size} URLs${missing.length ? '; missing: ' + missing.join(', ') : ''})`);
      if (!pass.few) {
        // another origin frames the site: frame-ancestors and X-Frame-Options must stop it
        where = 'framing';
        const fctx = await browser.newContext();
        await fctx.route(u => u.href.startsWith(BASE), async route => { const res = await route.fetch(); await route.fulfill({ response: res, headers: { ...res.headers(), ...headersFor(new URL(route.request().url()).pathname) } }); });
        await fctx.route('http://framer.test/', route => route.fulfill({ contentType: 'text/html', body: `<iframe src="${BASE}"></iframe><iframe src="${BASE}play/"></iframe><iframe src="${BASE}learn/${LESSONS[0]}/"></iframe><iframe src="${BASE}play/game.html"></iframe><iframe src="${BASE}play/v1/"></iframe>` }));
        const fp = await fctx.newPage();
        await fp.goto('http://framer.test/'); await fp.waitForTimeout(3000);
        const loaded = [];
        for (const f of fp.frames().slice(1)) { const t = await f.evaluate(() => document.title).catch(() => null); if (t) loaded.push(`${f.url()} ("${t}")`); }
        ok(fp.frames().length === 6 && loaded.length === 0, `another origin can't frame the home, the game (play/, play/game.html and version 1 at play/v1/) or a lesson${loaded.length ? ': framed ' + loaded.join(', ') : ''}`);
        await fctx.close();
      }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}

/* ---------- check-site.mjs: everything still works ---------- */
if (!args.has('--no-site') && SCOPE.site()) {
  console.log('\n== check-site.mjs');
  const r = spawnSync(process.execPath, [path.join(TOOLS, 'check-site.mjs'), path.join(process.env.TMPDIR || '/tmp', 'security-site')], { stdio: 'inherit' });
  ok(r.status === 0, 'check-site.mjs passes');
  SCOPE.siteDone(r.status === 0);
}
console.log(fails.length ? `\n${fails.length} FAILED:\n${fails.join('\n')}` : '\nall security checks passed');
process.exitCode = fails.length ? 1 : 0;
