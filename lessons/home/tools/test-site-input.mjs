// Untrusted-input test for the built QuantL home (dist/quantl, from build-site.mjs), in a real browser
// served by python3 -m http.server. Drives every attack case and asserts, for each one:
//   - window.__pwned is never set (every payload tries to set it);
//   - no page errors (uncaught exceptions) and no console errors;
//   - no markup from data in the DOM: no on* attributes, no injected tags, no img that is not an
//     inline raster image, no javascript: links, no new inline scripts;
//   - the home still renders (one view, the doors or a line), no overlay left blocking clicks,
//     and a canonical URL for whatever hash was asked for.
// Suites: crafted hashes (on load and live), corrupted localStorage, poisoned course data and
// thumbnails, navigation (where links go, the guide opening in place), the zero-matrix overlay.
//   node lessons/home/tools/test-site-input.mjs [section numbers, e.g. 3 4]   (all by default; rebuild first if dist is stale:
//   node lessons/home/tools/build-site.mjs --no-lessons)
// Exit code 1 on any failure. One browser at a time; generous timeouts.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
import { adsOn, stubGoogle } from './ads-stub.mjs';

const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const DIST = path.join(REPO, 'dist/quantl');
const ADS_ON = adsOn(DIST);
if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('no dist/quantl: run node lessons/home/tools/build-site.mjs --no-lessons'); process.exit(2); }
for (const [src, out] of [['lessons/home/site/site.js', 'site.js'], ['lessons/home/playground/core/quantl.js', 'core/quantl.js'], ['lessons/home/playground/layouts/zoom.js', 'layouts/zoom.js']]) {
  if (fs.readFileSync(path.join(REPO, src), 'utf8') !== fs.readFileSync(path.join(DIST, out), 'utf8')) console.warn(`WARNING: dist/quantl/${out} differs from ${src}: dist is stale, rebuild it`);
}

const port = await new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', DIST], { stdio: 'ignore' });
const BASE = `http://127.0.0.1:${port}/`;
for (let i = 0; i < 100; i++) { try { await fetch(BASE); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }

/* ---------------- payloads ---------------- */
const P = '<img src=x onerror=window.__pwned=1>';
const PAYLOADS = [
  P,
  '"><svg onload=window.__pwned=1>',
  "'><iframe src=javascript:top.__pwned=1></iframe>",
  '<script>window.__pwned=1</script>',
  '<x-pwn id=pwn>x</x-pwn>',
  '</span></button><img src=x onerror=window.__pwned=1>',
  '${window.__pwned=1}',
  'javascript:window.__pwned=1',
  '<details open ontoggle=window.__pwned=1>',
  '&lt;img src=x onerror=window.__pwned=1&gt;',
];
const PALL = PAYLOADS.join(' ');

/* ---------------- harness ---------------- */
const fails = [];
let passes = 0;
const ok = (cond, msg) => { if (cond) passes++; else { fails.push(msg); console.log(`  FAIL ${msg}`); } };
const browser = await chromium.launch();
const TIMEOUT = 45000;
const ONLY = new Set(process.argv.slice(2).map(Number).filter(Boolean));
const run = n => !ONLY.size || ONLY.has(n);

/** A fresh context and page, with error collection and an optional init script. */
async function open({ reduced = true, init = null, routes = null, viewport = { width: 1280, height: 640 } } = {}) {
  const ctx = await browser.newContext({ viewport, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  ctx.setDefaultTimeout(TIMEOUT); ctx.setDefaultNavigationTimeout(TIMEOUT);
  if (routes) await routes(ctx);
  // nothing may ever load from another origin
  const foreign = [];
  await ctx.route(url => !url.href.startsWith(BASE) && !url.href.startsWith('data:'), r => { foreign.push(r.request().url()); return r.abort(); });
  // with ads on, Google's ad hosts are the one allowed exception, stubbed (ads-stub.mjs)
  if (ADS_ON) await stubGoogle(ctx);
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage();
  const errors = [], consoleErrors = [], navs = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('request', r => { if (r.isNavigationRequest() && r.frame() === page.mainFrame()) navs.push(r.url()); });
  page.on('dialog', d => { errors.push(`dialog: ${d.message()}`); d.dismiss(); });
  return { ctx, page, errors, consoleErrors, navs, foreign };
}

/** Everything a case asserts about the page as it stands. */
const inspect = () => {
  const bad = [];
  for (const el of document.querySelectorAll('*')) {
    for (const a of el.attributes) if (/^on/i.test(a.name)) bad.push(`<${el.tagName.toLowerCase()} ${a.name}>`);
    const t = el.tagName.toLowerCase();
    if (['iframe', 'object', 'embed', 'x-pwn', 'details', 'form', 'base', 'frame', 'frameset'].includes(t)) bad.push(`<${t}>`);
    if (t === 'script' && !el.src && !(window.__inlineScripts || []).includes(el.textContent)) bad.push('new inline <script>');
    if (t === 'img' && !/^data:image\/(jpeg|png|webp);base64,/.test(el.getAttribute('src') || '')) bad.push(`<img src=${(el.getAttribute('src') || '').slice(0, 40)}>`);
    if ((t === 'a' || t === 'area') && /^\s*(javascript|data|vbscript):/i.test(el.getAttribute('href') || '')) bad.push('script link');
    if (/^(use|image|a)$/.test(t) && /^\s*javascript:/i.test(el.getAttribute('href') || el.getAttribute('xlink:href') || '')) bad.push('svg script link');
  }
  if (document.getElementById('pwn')) bad.push('#pwn');
  const toast = document.getElementById('toast');
  if (toast && toast.children.length) bad.push('toast has elements');
  const views = [...document.querySelectorAll('#stage > .q-view')].map(v => v.className.replace('q-view q-view-', ''));
  return {
    pwned: window.__pwned !== undefined || window.top.__pwned !== undefined,
    polluted: ({}).polluted !== undefined || ({}).guess !== undefined || ({}).i !== undefined || ({}).v !== undefined || ({}).ranked !== undefined || Object.prototype.hasOwnProperty.call(Object.prototype, 'attempts'),
    bad,
    views,
    overlays: document.querySelectorAll('#stage > svg, #stage svg[data-q-overlay]').length,
    hash: location.hash,
    route: window.__site ? window.__site.route : null,
    doors: !!document.querySelector('.zm-learn') && !!document.querySelector('.zm-game'),
    cards: document.querySelectorAll('.zm-gr .q-cards > g').length,
    status: (document.querySelector('.zm-game') && document.querySelector('.zm-game').getAttribute('aria-label') || '').replace(/^The Daily Math Game, No\. \d+: /, ''),
    versions: [...document.querySelectorAll('.zm-game .zm-play')].map(b => b.textContent.trim()).join('|'),
    line: document.querySelectorAll('.zm-pt').length,
    // the ruler's own state: a chapter point is selected on the course, a lesson point in a chapter
    ruler: (t => (t ? (t.classList.contains('chp') ? 'course' : 'chapter') : null))(document.querySelector('.zm-rv .zm-pt[aria-pressed="true"]')),
    hiddenRules: [...document.querySelectorAll('[data-rule]')].filter(r => r.style.visibility === 'hidden').length,
  };
};
const CANON = /^(|#\/learn|#\/learn\/geometry|#\/learn\/geometry\/\d{1,3})$/;
const viewOfHash = h => (h === '' ? 'home' : h === '#/learn' ? 'learn' : h === '#/learn/geometry' ? 'course' : 'chapter');
// The view shown. One ruler serves the course and its chapters and zooms between them in place, so its
// element keeps the class of the route it was made for: then the ruler's selection says which of the two
// is shown (check() also holds it to the route). Anywhere else the element's class is the view.
const RULER = new Set(['course', 'chapter']);
const viewNow = s => (s.views.length === 1 && RULER.has(s.views[0]) && s.ruler ? s.ruler : s.views[0]);

/** The standard assertions for one case. */
async function check(o, tag, { expect = null, allowConsole = false } = {}) {
  const s = await o.page.evaluate(inspect);
  ok(!s.pwned, `${tag}: no window.__pwned`);
  ok(!s.polluted, `${tag}: Object.prototype not polluted`);
  ok(s.bad.length === 0, `${tag}: no markup from data in the DOM ${s.bad.length ? JSON.stringify(s.bad.slice(0, 5)) : ''}`);
  ok(o.errors.length === 0, `${tag}: no page errors ${o.errors.length ? JSON.stringify(o.errors.slice(0, 3)) : ''}`);
  if (!allowConsole) ok(o.consoleErrors.length === 0, `${tag}: no console errors ${o.consoleErrors.length ? JSON.stringify(o.consoleErrors.slice(0, 3)) : ''}`);
  ok(o.foreign.length === 0, `${tag}: no requests to other origins ${o.foreign.length ? JSON.stringify(o.foreign.slice(0, 3)) : ''}`);
  ok(s.views.length === 1, `${tag}: exactly one view (${s.views.join('+')})`);
  ok(s.overlays === 0 && s.hiddenRules === 0, `${tag}: no overlay or hidden rule left (${s.overlays}, ${s.hiddenRules})`);
  ok(CANON.test(s.hash), `${tag}: canonical URL (${s.hash.slice(0, 60)})`);
  if (s.views.length === 1 && RULER.has(s.views[0])) ok(s.ruler && (!s.route || s.route.view === s.ruler), `${tag}: the ruler shows the route (${s.ruler}, route ${s.route && s.route.view})`);
  if (s.views.length === 1) ok(viewNow(s) === viewOfHash(s.hash), `${tag}: view ${viewNow(s)} matches URL ${s.hash.slice(0, 40)}`);
  if (viewNow(s) === 'home') ok(s.doors && (s.cards === 4 || s.cards === 1) && /^(Play today's puzzle|Solved in \d+:\d\d\.\d|You gave up today|You left today's puzzle unsolved)$/.test(s.status.trim()) && s.versions === 'Try version 1|Try version 2',
    `${tag}: home renders (doors ${s.doors}, ${s.cards} cards, status "${s.status.trim().slice(0, 60)}", buttons "${s.versions.slice(0, 60)}")`);
  else ok(s.line > 0, `${tag}: number line renders (${s.line} points)`);
  if (expect) ok(viewNow(s) === expect.view && (expect.chapter === undefined || (s.route && s.route.chapter === expect.chapter)), `${tag}: lands on ${JSON.stringify(expect)} (got ${viewNow(s)} ${JSON.stringify(s.route)})`);
  o.errors.length = 0; o.consoleErrors.length = 0; o.foreign.length = 0;
  return s;
}
const settle = (o, ms = 700) => o.page.waitForTimeout(ms);
/** Remember the page's own inline scripts (if any), so only injected ones count. */
const baseline = o => o.page.evaluate(() => { window.__inlineScripts = [...document.scripts].filter(s => !s.src).map(s => s.textContent); });
async function load(o, url) {
  // via about:blank, so a URL that differs only in its hash is a fresh load, not a same-document move
  await o.page.goto('about:blank');
  // ?debug turns on site.js's test hook (window.__site); the site keeps the query in the URLs it writes
  if (url.startsWith(BASE) && !url.slice(BASE.length).startsWith('?')) url = BASE + '?debug' + url.slice(BASE.length);
  await o.page.goto(url, { waitUntil: 'load' });
  await baseline(o);
  await settle(o);
}

try {
  /* ================= 1. crafted hashes, on load ================= */
  if (run(1)) console.log('\n== 1. crafted hashes (on load)');
  const HASHES = [
    [`#${P}`], [`#/learn/${P}`], [`#/learn/geometry/${P}`], ['#/learn/geometry/"><svg onload=window.__pwned=1>'],
    [`#/learn/geometry/${encodeURIComponent(P)}`], [`#/learn/${encodeURIComponent('<script>window.__pwned=1</script>')}`],
    [`#/${encodeURIComponent(PALL)}/${encodeURIComponent(PALL)}`],
    ['#javascript:window.__pwned=1'], ['#/learn/geometry/javascript:window.__pwned=1'],
    ['#/__proto__', { view: 'home' }], ['#/learn/__proto__', { view: 'learn' }], ['#/learn/geometry/__proto__', { view: 'course' }],
    ['#/learn/constructor/toString', { view: 'learn' }], ['#/learn/geometry/constructor', { view: 'course' }], ['#/learn/geometry/hasOwnProperty', { view: 'course' }],
    ['#/learn/geometry/NaN', { view: 'course' }], ['#/learn/geometry/Infinity', { view: 'course' }], ['#/learn/geometry/-1', { view: 'course' }],
    ['#/learn/geometry/-0', { view: 'course' }], ['#/learn/geometry/0x1', { view: 'course' }], ['#/learn/geometry/1e0', { view: 'course' }],
    ['#/learn/geometry/1.5', { view: 'course' }], ['#/learn/geometry/%201', { view: 'course' }], ['#/learn/geometry/99999999999999999999', { view: 'course' }],
    ['#/learn/geometry/4', { view: 'chapter', chapter: 4 }], ['#/learn/geometry/999', { view: 'course' }], ['#/learn/geometry/001', { view: 'chapter', chapter: 1 }],
    ['#/learn/geometry/' + '9'.repeat(5000), { view: 'course' }], ['#/' + 'learn/'.repeat(20000), { view: 'learn' }], ['#' + 'x'.repeat(200000), { view: 'home' }],
    ['#/learn/geometry/%', { view: 'course' }], ['#/learn/geometry/%E0%A4%A', { view: 'course' }], ['#/learn/%F0%9F%98%80/1', { view: 'learn' }],
    ['#/learn/g%C3%A9om%C3%A9trie', { view: 'learn' }], ['#/LEARN/GEOMETRY/1', { view: 'home' }], ['#/learn//geometry///1', { view: 'chapter', chapter: 1 }],
    ['#/learn/geometry/1/2/3/4/5', { view: 'chapter', chapter: 1 }], ['#/learn/geometry/2?mode=teach', { view: 'course' }],
    ['#/learn/geometry/\u202e1', { view: 'course' }], ['#/learn/geometry/\uff11', { view: 'course' }], ['#/learn/geometry/\u0663', { view: 'course' }],
    ['#%00', { view: 'home' }], ['#/learn/geometry/%00', { view: 'course' }], ['#/learn/geometry/2/../../..', { view: 'chapter', chapter: 2 }],
    ['#/learn/geometry/1 onmouseover=window.__pwned=1', { view: 'course' }], ['#/learn/algebra-1', { view: 'learn' }],
    ['#/learn/geometry/0', { view: 'chapter', chapter: 0 }], ['#/learn/geometry/3', { view: 'chapter', chapter: 3 }],
    ['#/learn/geometry', { view: 'course' }], ['#/learn', { view: 'learn' }], ['#', { view: 'home' }],
  ];
  if (run(1)) {
    const o = await open();
    for (const [h, expect] of HASHES) {
      await load(o, BASE + h);
      await check(o, `hash ${JSON.stringify(h.slice(0, 50))}${h.length > 50 ? `… (${h.length})` : ''}`, { expect });
    }
    // a history entry whose saved route is not one of ours
    for (const state of [{ route: { view: '__proto__' } }, { route: { view: 'chapter', chapter: P, course: P } }, { route: { view: 'chapter', chapter: 99 } },
      { route: { view: 'course', chapter: '1' } }, { route: P }, { route: { view: 'constructor', chapter: 1 } }]) {
      await o.page.evaluate(s => history.replaceState(s, '', location.pathname + '#/learn/geometry'), state);
      await o.page.reload({ waitUntil: 'load' }); await baseline(o); await settle(o);
      await check(o, `history.state ${JSON.stringify(state).slice(0, 60)}`, { expect: { view: 'course' } });
    }
    console.log(`  ${HASHES.length} hashes and 6 history states driven`);
    await o.ctx.close();
  }

  /* ================= 2. crafted hashes, live (popstate, full motion) ================= */
  if (run(2)) {
    console.log('\n== 2. crafted hashes, changed on a live page (full motion)');
    const o = await open({ reduced: false });
    await load(o, BASE);
    await settle(o, 2500);
    const LIVE = [`#/learn/${P}`, '#/learn/geometry/0x1', '#/learn/geometry/__proto__', '#/learn/geometry/1', `#/learn/geometry/${encodeURIComponent(P)}`, '#' + 'y'.repeat(50000), '#/learn/geometry/2', '#/learn/geometry/NaN', '#/learn', '#javascript:window.__pwned=1'];
    for (const h of LIVE) {
      await o.page.evaluate(x => { location.hash = x; }, h);
      await settle(o, 4200);
      await check(o, `live hash ${JSON.stringify(h.slice(0, 40))}`);
    }
    // thirty changes at once: the router must not loop, and must end on the last one
    await o.page.evaluate(list => { for (const h of list) location.hash = h; }, [...HASHES.slice(0, 29).map(x => x[0].slice(0, 300)), '#/learn/geometry/2']);
    let s = null;
    for (let t = 0; t < 30; t++) { await settle(o, 1000); s = await o.page.evaluate(inspect); if (s.views.length === 1 && viewNow(s) === 'chapter' && s.route && s.route.chapter === 2 && !s.overlays) break; }
    await check(o, 'thirty hashes at once', { expect: { view: 'chapter', chapter: 2 } });
    ok(await o.page.evaluate(() => 1 + 1) === 2, 'page still responsive after the burst');
    await o.ctx.close();
  }

  /* ================= 3. corrupted localStorage ================= */
  if (run(3)) console.log('\n== 3. corrupted localStorage');
  const COURSE = JSON.parse(fs.readFileSync(path.join(DIST, 'course.js'), 'utf8').replace(/^window\.COURSE = /, '').replace(/;\s*$/, ''));
  const LESSONS = COURSE.chapters.flatMap(c => c.lessons);
  const slug = t => 'lesson-v1:' + String(t || 'lesson').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const lessonKeys = LESSONS.map(l => slug(l.title));
  const J = JSON.stringify;
  // each case: (day) -> [[key, raw string], ...]
  const allLessons = v => lessonKeys.map(k => [k, v]);
  // the game's save, 'quantl:daily:v1' = {v:1, attempts:[..]} (daily/src/solo.js); d is today's New York date
  const KEY = 'quantl:daily:v1';
  const run1 = (d, o = {}) => ({ id: 1, date: d, started_at: 1, finished_at: 2, time_ms: 42170, input_type: 'mouse', status: 'solved', ranked: true, introMs: 0, ...o });
  const save = (...attempts) => J({ v: 1, attempts });
  const STORAGE = {
    'malformed JSON everywhere': d => [[KEY, '{'], ['lesson-mode', '{'], ...allLessons('{"i":')],
    'JSON null / numbers / arrays': d => [[KEY, 'null'], ...lessonKeys.map((k, i) => [k, ['null', '123', '[]', '"x"', 'true', '[1,2]'][i % 6]])],
    'a JSON string payload': d => [[KEY, J(P)], ['lesson-mode', J(P)], ...allLessons(J(P))],
    'raw payload strings': d => [[KEY, P], ['lesson-mode', P], ...allLessons(P), [`quantl:${P}`, P], [`lesson-v1:${P}`, P]],
    'attempts is a string or an object': d => [[KEY, J({ v: 1, attempts: P })], ['quantl:daily:v2', J({ v: 1, attempts: { 0: run1(d), length: 1 } })]],
    'times as strings': d => [[KEY, save(run1(d, { time_ms: P }), run1(d, { id: 2, time_ms: '95' }), run1(d, { id: 3, time_ms: '' }), run1(d, { id: 4, time_ms: 'NaN' }), run1(d, { id: 5, time_ms: 'Infinity' }))]],
    'fields of every wrong type': d => [[KEY, save(run1(d, { time_ms: null }), run1(d, { status: true }), run1(d, { ranked: 'true' }), run1(d, { date: [d] }), run1(d, { status: ['solved'] }), 7, null, P)]],
    'negative, huge and infinite times': d => [[KEY, `{"v":1,"attempts":[${[-50, -1e308, 1e308, 0, '1e999', '-1e999', 864e5].map((t, i) => `{"id":${i + 1},"date":"${d}","status":"solved","ranked":true,"time_ms":${t}}`).join(',')}]}`]],
    'payloads in every run field': d => [[KEY, save(run1(d, { id: P, date: d, status: 'solved', input_type: P, started_at: P, finished_at: PALL, introMs: P, label: PALL, moves: [P] }))]],
    'a status that is not a status': d => [[KEY, save(run1(d, { status: P }), run1(d, { status: '__proto__' }), run1(d, { status: 'constructor' }), run1(d, { status: 'toString' }))]],
    'a huge attempts array': d => [[KEY, J({ v: 1, attempts: Array.from({ length: 20000 }, (_, i) => run1(d, { id: i + 1, time_ms: i * 37, input_type: P, ranked: i % 2 === 0 })) })]],
    'prototype-pollution shapes': d => [[KEY, `{"__proto__":{"v":1,"attempts":[{"date":"${d}","status":"solved","ranked":true,"time_ms":5000}],"polluted":1},"constructor":{"prototype":{"polluted":1}}}`],
      ...allLessons('{"__proto__":{"i":5,"polluted":1},"constructor":{"prototype":{"i":9}},"guesses":{"__proto__":{"guess":1}}}'),
      ['lesson-mode', '__proto__']],
    'runs with __proto__ entries': d => [[KEY, `{"v":1,"attempts":[{"__proto__":{"date":"${d}","status":"solved","ranked":true,"time_ms":5000}},{"date":"${d}","status":"gave_up","__proto__":{"ranked":true}},null]}`]],
    'wrong version, wrong day, practice only': d => [[KEY, J({ v: '1', attempts: [run1(d)] })], [KEY, save(run1(P), run1('2026-12-14'), run1(d + ' '), run1(d, { ranked: false }))]],
    'deeply nested JSON': d => [[KEY, '['.repeat(60000) + ']'.repeat(60000)], ...allLessons('{"i":' + '['.repeat(20000) + ']'.repeat(20000) + '}')],
    'an oversized save (2.5 MB)': d => [[KEY, '{"v":1,"attempts":"' + 'a'.repeat(2500000) + '"}']],
    'lesson i as a string or object': () => lessonKeys.map((k, i) => [k, J({ i: [P, '5', [5], { valueOf: 5 }, true, null][i % 6], guesses: P })]),
    'lesson i negative, NaN, infinite, fractional, huge': () => lessonKeys.map((k, i) => [k, ['{"i":-1}', '{"i":"NaN"}', '{"i":1e999}', '{"i":3.7}', '{"i":1e308}', '{"i":-1e999}', '{"i":0}'][i % 7]]),
    'lesson saves past the end': () => allLessons(J({ i: 99999, guesses: { [P]: P } })),
    'lesson-mode variants': () => [['lesson-mode', 'TEACH ']],
    'lesson-mode teach (guide buttons) with payload saves': d => [['lesson-mode', 'teach'], [KEY, save(run1(d, { input_type: P, label: P }))], ...allLessons(J({ i: 3, guesses: { a: P } }))],
    'other quantl keys poisoned': d => [['quantl:muted', P], [`quantl:day:${d}`, J({ v: 1, day: d, rounds: [{ score: 99, color: P }] })], ['quantl:stats', J({ played: P, streak: -1 })], [`quantl:daily:${P}`, P], ['quantl:', P]],
    'payloads in key names': () => PAYLOADS.map((p, i) => [`${i % 2 ? 'quantl:' : 'lesson-v1:'}${p}`, J({ i: 5, v: 1, attempts: [{ status: 'solved', time_ms: 50 }] })]),
    'everything at once': d => [[KEY, J({ v: 1, attempts: [{ status: 'x' }, run1(d, { time_ms: 1e308, input_type: PALL }), P, null, -3, run1(d, { id: 9, status: 'gave_up' })] })], ['lesson-mode', PALL], ...lessonKeys.map((k, i) => [k, i % 2 ? P : J({ i: i, guesses: P })]), ...PAYLOADS.map((p, i) => [`quantl:${i}`, p])],
  };
  const STORAGE_URLS = ['', '#/learn', '#/learn/geometry', '#/learn/geometry/1', '#/learn/geometry/2'];
  /** What the home's api makes of the stored data: always the right types and ranges. */
  const apiShape = P => {
    const a = window.__site.api, g = a.game, bad = [];
    if (!['new', 'done', 'abandoned'].includes(g.status)) bad.push('status');
    if (g.timeMs !== null && !(Number.isInteger(g.timeMs) && g.timeMs > 0 && g.timeMs < 864e5 && g.status === 'done')) bad.push(`timeMs ${JSON.stringify(g.timeMs)}`);
    if (!Number.isInteger(g.no) || typeof g.dateLabel !== 'string' || g.url !== 'play/') bad.push(`no, date or url ${JSON.stringify([g.no, g.dateLabel, g.url])}`);
    if ('rounds' in g || 'teasersUrl' in g || 'moreUrl' in g) bad.push('old fields');
    if (!['learn', 'teach'].includes(a.mode())) bad.push('mode');
    for (const c of window.COURSE.chapters) for (const l of c.lessons) {
      const p = a.progress(l.dir);
      if (p !== null && !(Number.isInteger(p.i) && p.i >= 1 && p.i <= p.beats)) bad.push(`progress ${l.dir} ${JSON.stringify(p)}`);
    }
    for (const k of ['__proto__', 'constructor', 'toString', P]) if (a.progress(k) !== null) bad.push(`progress(${k})`);
    return bad;
  };
  if (run(3)) {
    const o = await open();
    await load(o, BASE);
    const day = await o.page.evaluate(() => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date()));
    let n = 0;
    for (const [name, make] of Object.entries(STORAGE)) {
      n++;
      await load(o, BASE);
      const res = await o.page.evaluate(entries => { localStorage.clear(); const failed = []; for (const [k, v] of entries) { try { localStorage.setItem(k, v); } catch (e) { failed.push(k.slice(0, 30)); } } return failed; }, make(day));
      if (res.length) console.log(`  (${name}: storage refused ${res.join(', ')})`);
      for (const u of STORAGE_URLS) {
        await load(o, BASE + u);
        const s = await check(o, `storage "${name}" at ${u || 'home'}`);
        if (u === '') { const bad = await o.page.evaluate(apiShape, P); ok(bad.length === 0, `storage "${name}": api returns sane types ${JSON.stringify(bad).slice(0, 120)}`); }
        void s;
      }
    }
    // what the home makes of well-formed saves: only today's first run (ranked) counts, on the New York date
    const yesterday = new Date(Date.parse(day + 'T12:00:00Z') - 864e5).toISOString().slice(0, 10);
    const EXPECT = [
      ['a solve', [run1(day)], 'done', 42170, 'Solved in 0:42.1'],
      ['given up', [run1(day, { status: 'gave_up', time_ms: null })], 'done', null, 'You gave up today'],
      ['left', [run1(day, { status: 'abandoned', time_ms: null, finished_at: null })], 'abandoned', null, "You left today's puzzle unsolved"],
      ['given up, then a practice solve', [run1(day, { status: 'gave_up', time_ms: null }), run1(day, { id: 2, ranked: false, time_ms: 9000 })], 'done', null, 'You gave up today'],
      ['practice only', [run1(day, { ranked: false })], 'new', null, "Play today's puzzle"],
      ["yesterday's solve", [run1(yesterday)], 'new', null, "Play today's puzzle"],
      ['a broken solve, then a good one', [run1(day, { time_ms: 'x' }), run1(day, { id: 2, time_ms: 61949.6 })], 'done', 61950, 'Solved in 1:01.9'],
      ['a run with no id', [run1(day, { id: '1' }), run1(day, { id: 0 }), run1(day, { id: 2.5 })], 'new', null, "Play today's puzzle"],
    ];
    for (const [name, runs, status, timeMs, label] of EXPECT) {
      n++;
      await o.page.evaluate(([k, v]) => { localStorage.clear(); localStorage.setItem(k, v); }, [KEY, save(...runs)]);
      await load(o, BASE);
      const g = await o.page.evaluate(() => { const x = window.__site.api.game; return { status: x.status, timeMs: x.timeMs, label: (document.querySelector('.zm-game') && document.querySelector('.zm-game').getAttribute('aria-label') || '').replace(/^The Daily Math Game, No\. \d+: /, '') }; });
      ok(g.status === status && g.timeMs === timeMs && g.label === label, `storage "${name}": ${JSON.stringify(g)}`);
    }
    await o.ctx.close();
    // storage that throws or misbehaves
    const BROKEN = {
      'getItem throws': () => { Storage.prototype.getItem = () => { throw new Error('blocked'); }; Storage.prototype.setItem = () => { throw new Error('blocked'); }; },
      'localStorage itself throws': () => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } }); },
      'getItem returns objects': () => { Storage.prototype.getItem = () => ({ toString() { window.__pwned = 1; return '<img src=x onerror=window.__pwned=1>'; }, v: 1, i: 5 }); },
    };
    for (const [name, init] of Object.entries(BROKEN)) {
      n++;
      const b = await open({ init });
      for (const u of ['', '#/learn/geometry/1']) { await load(b, BASE + u); await check(b, `storage "${name}" at ${u || 'home'}`); }
      await b.ctx.close();
    }
    console.log(`  ${n} corrupted storage states, each at ${STORAGE_URLS.length} views (broken-storage states at 2)`);
  }

  /* ================= 4. poisoned course data and thumbnails ================= */
  if (run(4)) {
    console.log('\n== 4. payloads in every course string (titles, covers, quotes, toasts) and thumbnail');
    const C = JSON.parse(JSON.stringify(COURSE));
    let k = 0;
    const pl = () => PAYLOADS[k++ % PAYLOADS.length];
    for (const ch of C.chapters) {
      ch.title = `${ch.title} ${pl()}`;
      for (const l of ch.lessons) { l.title = `${pl()} ${l.title}`; l.quote = { text: pl(), who: pl() }; l.hook = pl(); }
    }
    // lessons whose folder names try to leave the site, or break out of an attribute
    C.chapters[1].lessons.push(
      { dir: '//evil.example/x', n: 7, title: 'off-site ' + P, beats: 5, status: 'ready', guide: true, quote: { text: P, who: P } },
      { dir: '"><img src=x onerror=window.__pwned=1>', n: 8, title: P, beats: 3, status: 'ready', guide: true, quote: null },
      { dir: 'javascript:window.__pwned=1', n: 9, title: P, beats: 3, status: 'ready', guide: true, quote: null },
      { dir: '__proto__', n: 10, title: P, beats: 3, status: 'ready', guide: true, quote: null },
    );
    const readyDirs = LESSONS.filter(l => l.status === 'ready').map(l => l.dir);
    const T = JSON.parse(fs.readFileSync(path.join(DIST, 'thumbs.js'), 'utf8').replace(/^window\.THUMBS = /, '').replace(/;\s*$/, ''));
    const evilThumbs = ['javascript:window.__pwned=1', 'x" onerror="window.__pwned=1', 'https://evil.example/t.png', 'data:image/svg+xml,<svg onload=window.__pwned=1>', 'data:text/html,<script>window.__pwned=1</script>', '//evil.example/t.png'];
    readyDirs.slice(0, evilThumbs.length).forEach((d, i) => { T[d] = evilThumbs[i]; });
    T['//evil.example/x'] = 'https://evil.example/t.png';
    const courseJs = `window.COURSE = ${JSON.stringify(C)};\n`;
    const thumbsJs = `window.THUMBS = ${JSON.stringify(T).replace(/^\{/, '{"__proto__":"javascript:window.__pwned=1","constructor":"javascript:window.__pwned=1",')};\n`;
    const routes = async ctx => {
      await ctx.route(/\/course\.js(\?.*)?$/, r => r.fulfill({ contentType: 'application/javascript', body: courseJs }));
      await ctx.route(/\/thumbs\.js(\?.*)?$/, r => r.fulfill({ contentType: 'application/javascript', body: thumbsJs }));
      await ctx.route(/\/learn\/[^#]*\/(\?.*)?$|guide\.html/, r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>stub</title><p>stub</p>' }));
    };
    const o = await open({ routes, init: () => { try { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('lesson-mode', 'teach'); } } catch (e) {} } });
    await load(o, BASE);
    await check(o, 'poisoned data: home');
    await load(o, BASE + '#/learn');
    // every course point: Geometry zooms, the others say "coming soon" (a toast) and show their covers line
    const nPts = await o.page.locator('.zm-pt').count();
    for (let i = nPts - 1; i >= 0; i--) {
      if (i === 1) continue;
      await o.page.locator('.zm-pt').nth(i).dispatchEvent('click'); await settle(o, 500);
    }
    await check(o, 'poisoned data: learn line, every course panel and toast');
    for (const ch of C.chapters) {
      if (typeof ch.n !== 'number') continue;
      await o.page.evaluate(n => window.__site.app.go({ view: 'course', course: 'geometry', chapter: n }, null, { transition: 'through' }), ch.n);
      await settle(o, 600);
      await check(o, `poisoned data: course panel for chapter ${ch.n}`, { expect: { view: 'course' } });
    }
    for (const ch of C.chapters) {
      if (typeof ch.n !== 'number') continue;
      await load(o, `${BASE}#/learn/geometry/${ch.n}`);
      const pts = await o.page.locator('.zm-pt').count();
      // select each lesson (a click on the one already selected would open it)
      for (let i = 0; i < pts; i++) {
        const pt = o.page.locator('.zm-pt').nth(i);
        if (await pt.getAttribute('aria-pressed') === 'true') continue;
        await pt.dispatchEvent('click'); await settle(o, 450);
      }
      await check(o, `poisoned data: chapter ${ch.n}, every lesson panel, quote and toast`, { expect: { view: 'chapter', chapter: ch.n } });
    }
    const shown = await o.page.evaluate(p => document.body.innerText.includes(p) || [...document.querySelectorAll('*')].some(e => (e.getAttribute('aria-label') || '').includes(p)), P);
    ok(shown, 'payload titles are shown as text (escaped, not dropped)');

    // lessons with off-site folder names: clicking them must not navigate anywhere
    await load(o, `${BASE}#/learn/geometry/1`);
    const before = o.navs.length;
    const EVIL = C.chapters[1].lessons.slice(-4).map(l => l.dir);
    // the ruler holds every point of the course (the chapters, then each chapter's lessons), so a
    // lesson is found by its key, not by its index; the dirs are payloads, so the key is a CSS string
    const cssStr = s => `"${s.replace(/[\\"]/g, '\\$&').replace(/\n/g, '\\a ')}"`;
    const ptOf = dir => o.page.locator(`.zm-pt[data-zoom-key=${cssStr(`l-${dir}`)}]`);
    const select = async dir => { if (await ptOf(dir).getAttribute('aria-pressed') !== 'true') { await ptOf(dir).dispatchEvent('click'); await settle(o, 600); } };
    for (const dir of EVIL) {
      const pt = ptOf(dir);
      const one = await pt.count() === 1;
      ok(one, `malformed folder ${JSON.stringify(dir)}: one point on the ruler`);
      if (!one) continue;
      ok(!(await pt.evaluate(t => t.classList.contains('off'))), `malformed folder ${JSON.stringify(dir)}: its point is live in chapter 1`);
      // the panel of the malformed lesson: its Guide, then its open button
      await select(dir);
      ok(await pt.getAttribute('aria-pressed') === 'true', `malformed folder ${JSON.stringify(dir)}: its point is selected`);
      const g = o.page.locator('.zm-panel .zm-guide');
      ok(await g.count() === 1 && await g.getAttribute('data-guide') === dir, `malformed folder ${JSON.stringify(dir)}: its panel is shown`);
      ok(await o.page.locator('.zm-panel .zm-ol').getAttribute('data-dir') === dir, `malformed folder ${JSON.stringify(dir)}: its open button is its own`);
      await g.dispatchEvent('click'); await settle(o, 400);
      await o.page.locator('.zm-panel .zm-ol').dispatchEvent('click'); await settle(o, 800);
      // and a second click on its point, which opens it
      await select(dir);
      await pt.dispatchEvent('click'); await settle(o, 800);
    }
    ok(o.navs.length === before, `no navigation for off-site or malformed lesson folders (${o.navs.slice(before).join(', ')})`);
    ok(o.page.url().startsWith(BASE), 'still on the site');
    ok(o.ctx.pages().length === 1, `no guide tab opened for a malformed folder (${o.ctx.pages().length} pages)`);
    await check(o, 'poisoned data: malformed lesson folders clicked');
    await o.ctx.close();
  }

  /* ================= 5. navigation: lesson links, the guide ================= */
  if (run(5) || run(6)) {
    console.log('\n== 5. navigation (full motion)');
    const routes = async ctx => {
      await ctx.route(/\/learn\/[^#]*\/(\?.*)?$/, r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>lesson stub</title><p>lesson</p>' }));
      await ctx.route(/guide\.html/, r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>guide stub</title><p>guide</p>' }));
    };
    const o = await open({ reduced: false, routes, init: () => { try { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', '1'); localStorage.setItem('lesson-mode', '<img src=x onerror=window.__pwned=1>'); } } catch (e) {} } });
    await load(o, `${BASE}#/learn/geometry/1`);
    await settle(o, 3000);
    await check(o, 'motion: chapter 1 with a payload lesson-mode');
    // a lesson opens at learn/<folder>/?mode=learn|teach on this site, whatever lesson-mode holds
    await o.page.locator('.zm-panel .zm-ol').first().click();
    await o.page.waitForURL(/\/learn\/[^#]+\/\?mode=/, { timeout: TIMEOUT }).catch(() => {});
    await o.page.waitForLoadState('load');
    const lessonUrl = o.page.url();
    ok(new RegExp(`^${BASE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}learn/[a-z0-9-]+/\\?mode=(learn|teach)$`).test(lessonUrl), `lesson link stays on the site with a fixed mode (${lessonUrl})`);
    ok(o.navs.every(u => u.startsWith(BASE)), 'every navigation is same-origin');
    // back: the home comes back without the zero matrix
    await o.page.goBack({ waitUntil: 'load' });
    await settle(o, 4500);
    await baseline(o);
    await check(o, 'motion: back from a lesson (bfcache or reload)', { expect: { view: 'chapter', chapter: 1 } });

    // the guide opens in this same page, like a lesson (a viewer that frames the site blocks new tabs), and back returns
    await o.page.evaluate(() => localStorage.setItem('lesson-mode', 'teach'));
    await load(o, `${BASE}#/learn/geometry/1`);
    await settle(o, 3000);
    await o.page.locator('.zm-panel .zm-guide').first().click();
    await o.page.waitForURL(/\/learn\/[a-z0-9-]+\/guide\.html$/, { timeout: TIMEOUT }).catch(() => {});
    await o.page.waitForLoadState('load');
    const gu = o.page.url();
    ok(/\/learn\/[a-z0-9-]+\/guide\.html$/.test(gu) && gu.startsWith(BASE), `guide opens in the same page, the lesson's own guide (${gu})`);
    ok(o.ctx.pages().length === 1, `no new tab for the guide (${o.ctx.pages().length} pages)`);
    ok(o.navs.every(u => u.startsWith(BASE)), 'every navigation is same-origin');
    await o.page.goBack({ waitUntil: 'load' });
    await settle(o, 4500);
    await baseline(o);
    await check(o, 'motion: after opening the guide');

    /* ================= 6. the zero-matrix overlay never stays ================= */
    console.log('\n== 6. the zero-matrix overlay (full motion)');
    const overlayAfter = async (tag, how, waitMs) => {
      await load(o, `${BASE}#/learn/geometry/1`);
      await settle(o, 3000);
      await o.page.evaluate(how => {
        const impl = {
          throws: () => { throw new Error('boom'); },
          rejects: () => Promise.reject(new Error('boom')),
          hangs: () => new Promise(() => {}),
          badurl: () => { location.assign('http://[not a url'); },
        };
        window.__site.api.open = impl[how];
      }, how);
      await o.page.locator('.zm-panel .zm-ol').first().click();
      await settle(o, 1200);
      const during = await o.page.evaluate(() => document.querySelectorAll('#stage > svg, #stage svg[data-q-overlay]').length);
      ok(during === 1, `${tag}: the overlay covers the stage while leaving (${during})`);
      await settle(o, waitMs);
      await check(o, `${tag}: overlay gone`, { allowConsole: true, expect: { view: 'chapter', chapter: 1 } });
      // and the page still works: a second click wipes and uncovers again
      await o.page.evaluate(() => { window.__site.api.open = () => Promise.resolve(); });
      await o.page.locator('.zm-panel .zm-ol').first().click();
      await settle(o, 6000);
      await check(o, `${tag}: still usable afterwards`, { allowConsole: true });
    };
    await overlayAfter('open() throws', 'throws', 5000);
    await overlayAfter('open() rejects', 'rejects', 5000);
    await overlayAfter('open() never settles', 'hangs', 16000);
    await overlayAfter('navigation to a bad URL throws', 'badurl', 5000);
    await o.ctx.close();

    // the game card's two buttons: each wipes with the zero matrix and asks the api for its own version; the
    // api goes to play/v1/ for version 1 only, and to play/ for anything else (a payload included)
    console.log('\n== 6b. the game buttons (full motion)');
    const gameRoutes = async ctx => { await ctx.route(/\/play\/(v1\/)?(\?.*)?$/, r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><title>game stub</title><p>game</p>' })); };
    const gq = await open({ reduced: false, routes: gameRoutes });
    for (const [i, want] of [[0, 1], [1, 2]]) {
      await load(gq, BASE); await settle(gq, 3000);
      await gq.page.evaluate(() => { window.__asked = []; window.__site.api.playGame = v => { window.__asked.push(v); return Promise.resolve(); }; });
      await gq.page.locator('.zm-game .zm-play').nth(i).click();
      await settle(gq, 900);
      const during = await gq.page.evaluate(() => document.querySelectorAll('#stage > svg[data-q-overlay]').length);
      await settle(gq, 5000);
      const asked = await gq.page.evaluate(() => window.__asked);
      ok(during === 1 && asked.length === 1 && asked[0] === want, `"Try version ${want}": the zero matrix covers the stage (${during}), then the api is asked for version ${want} (${JSON.stringify(asked)})`);
      await check(gq, `"Try version ${want}": overlay gone, home intact`);
    }
    for (const [v, where] of [[1, 'play/v1/'], [2, 'play/'], [null, 'play/'], ['1', 'play/'], [P, 'play/'], [{ valueOf: 1 }, 'play/'], [[1], 'play/']]) {
      await load(gq, BASE); await settle(gq, 1500);
      await gq.page.evaluate(v => { window.__site.api.playGame(v === null ? undefined : v); }, v);
      await gq.page.waitForURL(u => /\/play\//.test(u.pathname), { timeout: TIMEOUT }).catch(() => {});
      ok(gq.page.url() === BASE + where, `api.playGame(${JSON.stringify(v)}) goes to ${where} (${gq.page.url()})`);
      ok(gq.navs.every(u => u.startsWith(BASE)), 'every navigation is same-origin');
    }
    await gq.ctx.close();
  }
} catch (e) {
  fails.push(`harness: ${e.stack || e.message}`);
  console.log(`  FAIL harness: ${e.stack || e.message}`);
} finally {
  await browser.close();
  server.kill();
}

console.log(`\n${passes} checks passed, ${fails.length} failed`);
if (fails.length) { console.log(fails.map(f => `  - ${f}`).join('\n')); process.exit(1); }
