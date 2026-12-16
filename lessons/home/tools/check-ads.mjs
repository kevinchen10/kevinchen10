// Checks the ad slots (home/site/ads.js; docs/superpowers/specs/2026-12-13-ads-design.md) in a browser.
// Builds the site with the test config (tools/fixtures/ads-test.json), serves dist/quantl with
// python3 -m http.server, answers Google's hosts with a stand-in for adsbygoogle.js, and rebuilds the
// site without ads at the end.
//   node lessons/home/tools/check-ads.mjs [--no-build]
// Prints an ok/FAIL line per check; exits 1 if any fails.
import path from 'node:path';
import net from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
import { startPuzzle, playMoves, solvePuzzle, screen } from './daily-solve.mjs';

const TOOLS = path.dirname(new URL(import.meta.url).pathname);
const REPO = path.resolve(TOOLS, '../../..');
const DIST = path.join(REPO, 'dist/quantl');
const NO_BUILD = process.argv.includes('--no-build');
const build = (...a) => {
  const r = spawnSync(process.execPath, [path.join(TOOLS, 'build-site.mjs'), '--no-lessons', ...a], { encoding: 'utf8' });
  if (r.status !== 0) { console.error(r.stdout.slice(-3000), r.stderr.slice(-3000)); throw new Error(`build-site.mjs ${a.join(' ')} failed`); }
};
if (!NO_BUILD) build('--ads', path.join(TOOLS, 'fixtures/ads-test.json'));

const port = await new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', DIST], { stdio: 'ignore' });
const BASE = `http://127.0.0.1:${port}/`;
for (let i = 0; i < 50; i++) { try { await fetch(BASE); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }

const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log(`${cond ? '  ok  ' : '  FAIL'} ${msg}`); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// the stand-in for Google's script: on each push it fills the next empty <ins> as the real one does
// (an inline <style>, an iframe from an ad host, a nested script and an image beacon), and records it
const STUB = `(function () {
  var q = window.adsbygoogle || [];
  var npa = q.requestNonPersonalizedAds ? 1 : 0;
  window.__adStub = window.__adStub || [];
  function next() {
    var ins = [].slice.call(document.querySelectorAll('ins.adsbygoogle')).filter(function (i) { return !i.getAttribute('data-adsbygoogle-status'); })[0];
    if (!ins) return;
    ins.setAttribute('data-adsbygoogle-status', 'done');
    var st = document.createElement('style'); st.textContent = 'ins.adsbygoogle iframe{border:0}'; document.head.appendChild(st);
    var f = document.createElement('iframe');
    f.src = 'https://googleads.g.doubleclick.net/pagead/ads?slot=' + ins.getAttribute('data-ad-slot') + '&npa=' + npa;
    f.width = parseInt(ins.style.width, 10); f.height = parseInt(ins.style.height, 10);
    ins.appendChild(f);
    var s = document.createElement('script'); s.src = 'https://pagead2.googlesyndication.com/pagead/js/nested.js'; document.head.appendChild(s);
    new Image().src = 'https://tpc.googlesyndication.com/sodar/beacon.gif';
    window.__adStub.push({ slot: ins.getAttribute('data-ad-slot'), npa: npa });
  }
  for (var i = 0; i < q.length; i++) next();
  window.adsbygoogle = { push: next, requestNonPersonalizedAds: q.requestNonPersonalizedAds, length: 0 };
})();`;
// the privacy page says where ads show, the game included (the spec's extension)
{
  const priv = (await import('node:fs')).readFileSync(path.join(DIST, 'play/privacy.html'), 'utf8');
  ok(priv.includes("The home page, the daily game (version 2) and the teacher's guides show ads from Google") && /The lessons and version 1 of the game never show ads/.test(priv)
    && /neither the home page nor the game shows any while a device is in Teach mode/.test(priv),
    'privacy page: names the home, the game (version 2) and the guides as showing ads; lessons and version 1 never; none in Teach mode');
}
const GIF = Buffer.from('R0lGODlhAQABAAAAACwAAAAAAQABAAA=', 'base64');

const browser = await chromium.launch();
const UP = { width: 390, height: 844 };
const LAPTOP = { viewport: { width: 1366, height: 768 } };
const PHONE = { viewport: UP, screen: UP, isMobile: true, hasTouch: true };
const PHONE_SIDE = { viewport: { width: 844, height: 390 }, screen: UP, isMobile: true, hasTouch: true };
const problems = [];   // CSP violations, page errors and console errors, over every page
// a fresh browser context: { gameDone, mode, blockStorage, blockAds, delayAds, noticeSeen }
async function open(url, opts = {}, ctxOpts = LAPTOP) {
  const ctx = await browser.newContext(ctxOpts);
  const requests = [];
  ctx.on('request', r => requests.push(r.url()));
  await ctx.route(/^https:\/\/pagead2\.googlesyndication\.com\//, async route => {
    const u = route.request().url();
    if (/adsbygoogle\.js/.test(u)) {
      if (opts.blockAds) return route.abort('blockedbyclient');
      if (opts.delayAds) await sleep(opts.delayAds);
      return route.fulfill({ status: 200, contentType: 'text/javascript', body: STUB });
    }
    return route.fulfill({ status: 200, contentType: 'text/javascript', body: 'window.__nested = (window.__nested || 0) + 1;' });
  });
  await ctx.route(/^https:\/\/googleads\.g\.doubleclick\.net\//, route => route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><body style="margin:0;background:#2a2a2a;color:#aaa;font:14px sans-serif">ad</body>' }));
  await ctx.route(/^https:\/\/tpc\.googlesyndication\.com\//, route => route.fulfill({ status: 200, contentType: 'image/gif', body: GIF }));
  await ctx.exposeBinding('__csp', (src, v) => problems.push(`[${url}] CSP violation: ${v}`));
  await ctx.addInitScript(o => {
    document.addEventListener('securitypolicyviolation', e => window.__csp(`${e.effectiveDirective} blocked ${e.blockedURI || '(inline)'}`), true);
    try { localStorage.setItem('quantl-keep-upright', '1'); } catch (e) {}
    if (o.noticeSeen) try { localStorage.setItem('qa-notice', '2026-12-14'); } catch (e) {}
    if (o.mode) try { localStorage.setItem('lesson-mode', o.mode); } catch (e) {}
    if (o.gameDone) try {
      // today's puzzle (the New York date) given up: done, as a solve would be
      const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
      localStorage.setItem('quantl:daily:v1', JSON.stringify({ v: 1, attempts: [{ id: 1, date: day, started_at: Date.now() - 6e4, finished_at: Date.now(), time_ms: null, input_type: 'mouse', status: 'gave_up', ranked: true, introMs: 0 }] }));
    } catch (e) {}
    if (o.blockStorage) Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError'); } });
  }, { noticeSeen: opts.noticeSeen !== false, mode: opts.mode, gameDone: opts.gameDone, blockStorage: opts.blockStorage });
  const page = await ctx.newPage();
  page.on('pageerror', e => problems.push(`[${url}] pageerror: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error' && !(opts.blockAds && /ERR_BLOCKED_BY_CLIENT|Failed to load resource/.test(m.text()))) problems.push(`[${url}] console: ${m.text().slice(0, 200)}`); });
  await page.goto(BASE + url);
  await page.waitForTimeout(opts.wait ?? 4000);
  return { ctx, page, requests };
}
const foreign = reqs => reqs.filter(u => !u.startsWith(BASE) && !/^(data|blob|about):/.test(u));
const scriptLoads = reqs => reqs.filter(u => /adsbygoogle\.js/.test(u)).length;
// the shown slots: [{name, top, left, bottom, w, h, filled, label}] (by getClientRects, not offsetParent: that is null for a fixed slot)
const slots = page => page.evaluate(() => [...document.querySelectorAll('.qa-slot')].filter(s => s.getClientRects().length > 0 && getComputedStyle(s).display !== 'none' && !s.hidden).map(s => {
  const r = s.getBoundingClientRect(), f = s.querySelector('iframe');
  return { name: s.dataset.slot, top: r.top, left: r.left, bottom: r.bottom, w: r.width, h: r.height, filled: !!f, src: f ? f.src : '', label: (s.querySelector('.qa-label') || {}).textContent || '' };
}));
const stub = page => page.evaluate(() => window.__adStub || []);
const viewH = page => page.evaluate(() => document.getElementById('stage') ? document.getElementById('stage').clientHeight : innerHeight);

try {
  // lessons carry nothing
  for (const l of ['03-2-the-protractor-postulate', '09-3-triangles', '17-6-coordinate-proofs']) {
    const { ctx, page, requests } = await open(`learn/${l}/?mode=learn`, { wait: 3000 });
    const n = await page.evaluate(() => document.querySelectorAll('.qa-slot, ins.adsbygoogle').length);
    ok(foreign(requests).length === 0 && !requests.some(u => /\/ads\.js/.test(u)) && n === 0, `lesson ${l}: no ad code, no request to another host${foreign(requests).length ? ': ' + foreign(requests).join(' ') : ''}`);
    await ctx.close();
  }

  // the landing view before today's game is done: nothing
  {
    const { ctx, page, requests } = await open('');
    ok(scriptLoads(requests) === 0 && (await slots(page)).length === 0, 'landing, game not done: no ad request, no slot');
    await ctx.close();
  }

  // the landing view once today's game is done: a slot under the Daily Math Game; nothing moves when it fills
  {
    const { ctx, page, requests } = await open('', { gameDone: true, delayAds: 1500, wait: 4300 });
    const rect = sel => page.evaluate(s => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? [r.top, r.left, r.width, r.height].map(Math.round).join(',') : ''; }, sel);
    const before = [await rect('.zm-game'), await rect('.zm-learn')];
    const pending = await slots(page);
    await page.waitForTimeout(2500);
    const after = [await rect('.zm-game'), await rect('.zm-learn')];
    const s = await slots(page), st = await stub(page);
    const game = await page.evaluate(() => document.querySelector('.zm-game').getBoundingClientRect().bottom);
    ok(s.length === 1 && s[0].name === 'game' && s[0].filled && s[0].label === 'Advertisement' && s[0].top >= game + 39 && s[0].bottom <= await viewH(page)
      && JSON.stringify(st) === JSON.stringify([{ slot: '2222222222', npa: 1 }]) && scriptLoads(requests) === 1,
      `landing, game done: a filled slot under the game, generic (${JSON.stringify(s)} ${JSON.stringify(st)})`);
    ok(pending.length === 1 && JSON.stringify(before) === JSON.stringify(after), `landing: nothing moves when the ad fills (${before} → ${after})`);

    // to a chapter, and back: each view its own slot, no new requests
    await page.evaluate(() => { location.hash = '#/learn/geometry/9'; }); await page.waitForTimeout(4500);
    const ch = await slots(page);
    await page.goBack(); await page.waitForTimeout(4500);
    const back = await slots(page);
    ok(ch.length === 1 && ch[0].name === 'chapter' && back.length === 1 && back[0].name === 'game' && back[0].filled && scriptLoads(requests) === 1 && (await stub(page)).length === 2,
      `history back shows the game slot (chapter: ${JSON.stringify(ch.map(x => x.name))}, back: ${JSON.stringify(back.map(x => x.name))}, pushes ${(await stub(page)).length})`);
    await ctx.close();
  }

  // a chapter view on a laptop: under the card, clear of "Start lesson"; the same ad as chapters change; resizing
  {
    const { ctx, page, requests } = await open('#/learn/geometry/9');
    const s = await slots(page), st = await stub(page);
    const ol = await page.evaluate(() => document.querySelector('.q-view .zm-ol')?.getBoundingClientRect().bottom ?? NaN);
    ok(s.length === 1 && s[0].name === 'chapter' && s[0].filled && s[0].w === 728 && s[0].top >= ol + 39 && s[0].bottom <= await viewH(page) && JSON.stringify(st) === JSON.stringify([{ slot: '1111111111', npa: 1 }]),
      `chapter 9: a filled 728×90 slot at least 40px under "Start lesson", on screen (${JSON.stringify(s)}, start lesson bottom ${ol})`);
    await page.evaluate(() => { const f = document.querySelector('.qa-slot iframe'); if (f) f.__tag = 1; });
    await page.evaluate(() => { location.hash = '#/learn/geometry/10'; }); await page.waitForTimeout(4500);
    const same = await page.evaluate(() => { const f = document.querySelector('.qa-slot iframe'); return !!(f && f.__tag === 1); });
    ok(same && (await stub(page)).length === 1 && (await slots(page)).length === 1, 'chapter 9 → 10: the same ad, no new request');
    await page.setViewportSize({ width: 1366, height: 520 }); await page.waitForTimeout(1200);
    const small = await slots(page);
    await page.setViewportSize({ width: 1366, height: 768 }); await page.waitForTimeout(1200);
    const big = await slots(page);
    const still = await page.evaluate(() => { const f = document.querySelector('.qa-slot iframe'); return !!(f && f.__tag === 1); });
    ok(small.length === 0 && big.length === 1 && still && (await stub(page)).length === 1 && scriptLoads(requests) === 1, `resize hides and restores (520 tall: ${small.length} shown; 768: ${big.length}, same ad: ${still})`);
    await ctx.close();
  }
  {
    const { ctx, page, requests } = await open('#/learn/geometry/9', {}, { viewport: { width: 1280, height: 540 } });
    ok((await slots(page)).length === 0 && scriptLoads(requests) === 0, 'a laptop too short for the slot (1280×540): no slot, no request');
    await ctx.close();
  }
  {
    const { ctx, page, requests } = await open('#/learn/geometry/9', {}, PHONE_SIDE);
    ok((await slots(page)).length === 0 && scriptLoads(requests) === 0, 'a phone held sideways: no slot, no request');
    await ctx.close();
  }
  {
    const { ctx, page } = await open('#/learn/geometry/9', {}, PHONE);
    const ol = await page.evaluate(() => { const r = document.querySelector('.q-view .zm-ol')?.getBoundingClientRect(); return r ? r.bottom : NaN; });
    await page.evaluate(() => { const s = document.querySelector('.qa-slot'); if (s) s.scrollIntoView(); }); await page.waitForTimeout(600);
    const s = await slots(page);
    ok(s.length === 1 && s[0].filled && s[0].w === 320 && (await stub(page)).length === 1, `an upright phone: a 320×100 slot below the card, reached by scrolling (${JSON.stringify(s)}, start lesson bottom ${ol})`);
    await ctx.close();
  }
  // the course view (#/learn): the same slot, under "Open Geometry", the same ad as the chapter views (one request)
  {
    const { ctx, page, requests } = await open('#/learn');
    const s = await slots(page);
    const open_ = await page.evaluate(() => document.querySelector('.q-view .zm-open')?.getBoundingClientRect().bottom ?? NaN);
    ok(s.length === 1 && s[0].name === 'chapter' && s[0].filled && s[0].w === 728 && s[0].top >= open_ + 39 && s[0].bottom <= await viewH(page) && JSON.stringify(await stub(page)) === JSON.stringify([{ slot: '1111111111', npa: 1 }]),
      `course view: a filled 728×90 slot at least 40px under "Open Geometry", on screen (${JSON.stringify(s)}, button bottom ${open_})`);
    await page.evaluate(() => { const f = document.querySelector('.qa-slot iframe'); if (f) f.__tag = 1; });
    await page.evaluate(() => { location.hash = '#/learn/geometry/3'; }); await page.waitForTimeout(4500);
    await page.evaluate(() => { location.hash = '#/learn'; }); await page.waitForTimeout(4500);
    const same = await page.evaluate(() => { const f = document.querySelector('.qa-slot iframe'); return !!(f && f.__tag === 1); });
    ok(same && (await stub(page)).length === 1 && scriptLoads(requests) === 1 && (await slots(page)).length === 1, 'course view → chapter 3 → course view: the same ad, one request');
    await page.evaluate(() => window.QuantLAds && window.QuantLAds.mode('teach')); await page.waitForTimeout(300);
    ok((await page.evaluate(() => document.querySelectorAll('.qa-slot').length)) === 0, 'Learn → Teach on the course view removes the slot');
    await ctx.close();
  }
  {
    const { ctx, page } = await open('#/learn', {}, PHONE);
    await page.evaluate(() => { const s = document.querySelector('.qa-slot'); if (s) s.scrollIntoView(); }); await page.waitForTimeout(600);
    const s = await slots(page);
    const open_ = await page.evaluate(() => document.querySelector('.q-view .zm-open')?.getBoundingClientRect().bottom ?? NaN);
    ok(s.length === 1 && s[0].filled && s[0].w === 320 && s[0].top >= open_ + 39, `course view, upright phone: a 320×100 slot below "Open Geometry" (${JSON.stringify(s)}, button bottom ${open_})`);
    await ctx.close();
  }

  // Teach mode: nothing on the home; switching to Teach removes the slot
  {
    const a = await open('', { mode: 'teach', gameDone: true });
    const b = await open('#/learn/geometry/9', { mode: 'teach' });
    ok(scriptLoads(a.requests) + scriptLoads(b.requests) === 0 && (await slots(a.page)).length + (await slots(b.page)).length === 0, 'Teach: no ad request and no slot on the landing or a chapter');
    await a.ctx.close(); await b.ctx.close();
    const { ctx, page } = await open('#/learn/geometry/9');
    const had = (await slots(page)).length;
    await page.locator('.q-view .zm-mode button[data-m="teach"]').first().click(); await page.waitForTimeout(1200);
    ok(had === 1 && (await page.evaluate(() => document.querySelectorAll('.qa-slot').length)) === 0, `Learn → Teach on a chapter removes the slot (had ${had})`);
    await ctx.close();
  }

  // the guides: after the guide, before the section heading nearest the middle, and a rail on wide screens;
  // generic in Learn, personalized allowed in Teach; none printed
  const GUIDE = 'learn/09-3-triangles/guide.html';
  const midInfo = page => page.evaluate(() => {
    const g = document.getElementById('guide'), m = document.querySelector('.qa-slot[data-slot="guideMid"]');
    if (!g || !m) return null;
    const secs = [...g.querySelectorAll(':scope > section')].slice(1);
    const gr = g.getBoundingClientRect(), mid = gr.top + gr.height / 2;
    const want = secs.reduce((b, s) => (Math.abs(s.getBoundingClientRect().top - mid) < Math.abs(b.getBoundingClientRect().top - mid) ? s : b), secs[0]);
    const r = m.getBoundingClientRect(), ins = m.querySelector('ins');
    return { parent: m.parentElement === g, before: m.nextElementSibling === want, id: want && want.id, w: ins ? parseInt(ins.style.width, 10) : 0, h: ins ? parseInt(ins.style.height, 10) : 0, gap: want.getBoundingClientRect().top - r.bottom };
  });
  const sortStub = st => JSON.stringify([...st].sort((a, b) => a.slot.localeCompare(b.slot)));
  for (const [mode, npa] of [['learn', 1], ['teach', 0]]) {
    const { ctx, page } = await open(GUIDE, { mode, wait: 4500 });
    const s = await slots(page), st = await stub(page);
    const after = await page.evaluate(() => { const m = document.getElementById('guide'), s = document.querySelector('.qa-slot[data-slot="guide"]'); return !!(m && s && m.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING && s.getBoundingClientRect().top >= m.getBoundingClientRect().bottom); });
    const names = s.map(x => x.name).sort().join(',');
    ok(names === 'guide,guideMid' && s.every(x => x.filled && x.label === 'Advertisement') && after && sortStub(st) === JSON.stringify([{ slot: '3333333333', npa }, { slot: '6666666666', npa }]),
      `guide, ${mode}: a filled slot after the guide and one in the middle, npa=${npa}, no rail at 1366 (${names}; ${JSON.stringify(st)})`);
    const mi = await midInfo(page);
    ok(!!mi && mi.parent && mi.before && mi.w === 728 && mi.h === 90 && mi.gap >= 24, `guide, ${mode}: the middle slot is 728×90, between sections, right before the one nearest the middle (${JSON.stringify(mi)})`);
    if (mode === 'learn') {
      await page.emulateMedia({ media: 'print' });
      ok(await page.evaluate(() => [...document.querySelectorAll('.qa-slot')].every(e => getComputedStyle(e).display === 'none')), 'guide, printed: no slot');
    }
    await ctx.close();
  }
  {
    const { ctx, page } = await open(GUIDE, { wait: 4500 }, PHONE);
    const mi = await midInfo(page);
    ok(!!mi && mi.before && mi.w === 300 && mi.h === 250, `guide, phone: the middle slot is 300×250 (${JSON.stringify(mi)})`);
    await ctx.close();
  }
  // the rail: fixed in the right margin, 160×600 from 1400 px, 300×600 from 1700 px; none narrower; one request across resizes
  const railInfo = page => page.evaluate(() => {
    const r = document.querySelector('.qa-slot[data-slot="guideRail"]'), g = document.getElementById('guide');
    if (!r || getComputedStyle(r).display === 'none') return null;
    const b = r.getBoundingClientRect(), gb = g.getBoundingClientRect(), ins = r.querySelector('ins');
    return { w: ins ? parseInt(ins.style.width, 10) : 0, h: ins ? parseInt(ins.style.height, 10) : 0, clear: b.left >= gb.right + 8, inside: b.right <= innerWidth - 4 && b.bottom <= innerHeight, fixed: getComputedStyle(r).position === 'fixed', filled: !!r.querySelector('iframe') };
  });
  {
    const { ctx, page, requests } = await open(GUIDE, { wait: 4500 }, { viewport: { width: 1400, height: 900 } });
    const a = await railInfo(page);
    await page.evaluate(() => window.scrollBy(0, 1500)); await page.waitForTimeout(300);
    const a2 = await railInfo(page);
    ok(!!a && a.w === 160 && a.h === 600 && a.clear && a.inside && a.fixed && a.filled && JSON.stringify(a) === JSON.stringify(a2), `guide at 1400×900: a 160×600 rail beside the column, staying put as the page scrolls (${JSON.stringify(a)})`);
    await page.evaluate(() => { const f = document.querySelector('.qa-slot[data-slot="guideRail"] iframe'); if (f) f.__tag = 1; });
    await page.setViewportSize({ width: 1399, height: 900 }); await page.waitForTimeout(800);
    const none = await railInfo(page);
    await page.setViewportSize({ width: 1400, height: 900 }); await page.waitForTimeout(800);
    const back = await page.evaluate(() => { const f = document.querySelector('.qa-slot[data-slot="guideRail"] iframe'); return !!(f && f.__tag === 1); });
    const rails = (await stub(page)).filter(x => x.slot === '7777777777').length;
    ok(none === null && back && rails === 1 && scriptLoads(requests) === 1, `guide rail: gone at 1399, back at 1400 with the same ad, one request (${rails})`);
    await page.emulateMedia({ media: 'print' });
    ok(await page.evaluate(() => getComputedStyle(document.querySelector('.qa-slot[data-slot="guideRail"]')).display === 'none'), 'guide rail, printed: none');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(GUIDE, { wait: 4500 }, { viewport: { width: 1700, height: 900 } });
    const a = await railInfo(page);
    ok(!!a && a.w === 300 && a.h === 600 && a.clear && a.inside && a.filled, `guide at 1700×900: a 300×600 rail (${JSON.stringify(a)})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(GUIDE, { wait: 4500 }, { viewport: { width: 1399, height: 900 } });
    ok((await railInfo(page)) === null && !(await stub(page)).some(x => x.slot === '7777777777'), 'guide at 1399×900: no rail, no rail request');
    await ctx.close();
  }

  // storage blocked, an ad blocker, the notice
  {
    const { ctx, page } = await open('', { blockStorage: true, noticeSeen: false });
    const notice = await page.evaluate(() => !!document.querySelector('.qa-notice'));
    await page.evaluate(() => { location.hash = '#/learn/geometry/9'; }); await page.waitForTimeout(4500);
    const s = await slots(page);
    ok(s.length === 1 && s[0].filled && notice, `storage blocked: the notice and the chapter's slot still show (notice ${notice}, slots ${s.length})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open('#/learn/geometry/9', { blockAds: true });
    const left = await page.evaluate(() => document.querySelectorAll('.qa-slot, .qa-label').length);
    ok(left === 0, `ad blocker: the slot and its label are gone (${left} left)`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open('', { noticeSeen: false });
    const n = await page.evaluate(() => { const n = document.querySelector('.qa-notice'); return n ? { text: n.textContent, href: n.querySelector('a')?.getAttribute('href') } : null; });
    await page.locator('.qa-notice button').click(); await page.waitForTimeout(300);
    await page.reload(); await page.waitForTimeout(3000);
    const again = await page.evaluate(() => !!document.querySelector('.qa-notice'));
    ok(!!n && /now shows ads/.test(n.text) && n.href === 'play/privacy.html' && !again, `the notice: shown once with the privacy link, gone after Close (${JSON.stringify(n)}, again ${again})`);
    await ctx.close();
  }
  {
    // it never stands in the way: clicks pass through all but its link and button, and it goes with the landing view
    const { ctx, page } = await open('', { noticeSeen: false });
    const through = await page.evaluate(() => { const n = document.querySelector('.qa-notice'); if (!n) return 'no notice'; const r = n.getBoundingClientRect(); const t = n.querySelector('span').getBoundingClientRect(); const hit = document.elementFromPoint(r.left + 4, r.top + 3); return n.contains(hit) ? 'blocks' : 'passes'; });
    const ch = await open('#/learn/geometry/9', { noticeSeen: false });
    const onChapter = await ch.page.evaluate(() => !!document.querySelector('.qa-notice'));
    await page.evaluate(() => { location.hash = '#/learn/geometry/9'; }); await page.waitForTimeout(3000);
    const left = await page.evaluate(() => !!document.querySelector('.qa-notice'));
    ok(through === 'passes' && !onChapter && !left, `the notice: clicks pass through it, none on a chapter view, gone on leaving the landing (${through}, chapter ${onChapter}, after leaving ${left})`);
    await ch.ctx.close(); await ctx.close();
  }

  /* ---------------- the game: a framed window with side rails (laptop) or a strip above it (phone) ---------------- */
  {
    const gameFrame = page => page.frames().find(f => /\/play\/game\.html/.test(f.url()));
    const frameRect = page => page.evaluate(() => { const f = document.getElementById('qg-frame'); if (!f) return null; const r = f.getBoundingClientRect(); return { top: r.top, left: r.left, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; });
    const stripH = page => page.evaluate(() => { const s = document.querySelector('.qa-strip'); return s ? s.getBoundingClientRect().height : -1; });
    // plays today's puzzle through: starts it and solves it with the keyboard, to the results
    const playThrough = (f, page) => solvePuzzle(f, page).catch(e => { console.log('    ' + e.message.split('\n')[0]); return false; });
    for (const [vw, vh, rw] of [[1100, 700, 160], [1600, 900, 300]]) {
      const { ctx, page, requests } = await open('play/', {}, { viewport: { width: vw, height: vh } });
      const s = (await slots(page)).sort((a, b) => a.left - b.left), fr = await frameRect(page);
      ok(s.length === 2 && s.every(x => x.name === 'gameRail' && x.w === rw && x.filled && x.label === 'Advertisement' && x.bottom <= vh && x.top >= 0)
        && fr && fr.left >= s[0].left + rw + 16 && fr.right <= s[1].left - 16 && fr.top >= 0 && fr.bottom <= vh && fr.w >= vw - 2 * (rw + 64)
        && scriptLoads(requests) === 1 && (await stub(page)).length === 2 && !!gameFrame(page),
        `game ${vw}×${vh}: a ${rw}×600 rail each side, the game framed between them (${JSON.stringify(s.map(x => [x.left, x.top, x.w]))}, frame ${JSON.stringify(fr)})`);
      await ctx.close();
    }
    for (const [vw, vh] of [[1099, 700], [1100, 659]]) {
      const { ctx, page, requests } = await open('play/', {}, { viewport: { width: vw, height: vh } });
      const fr = await frameRect(page);
      ok((await slots(page)).length === 0 && scriptLoads(requests) === 0 && fr && fr.left === 0 && fr.top === 0 && fr.w === vw && fr.h === vh,
        `game ${vw}×${vh}: no rails, no ad request, the game fills the window (${JSON.stringify(fr)})`);
      await ctx.close();
    }
    // the phone strip at the start, folded in a round, back on the results; one ad for the visit
    // and a laptop run beside it: the rails stay, never asked again
    const phone = (async () => {
      const { ctx, page, requests } = await open('play/', {}, PHONE);
      const s0 = await slots(page), fr0 = await frameRect(page), f = gameFrame(page);
      if (!f) { ok(false, 'game, phone: the shell frames play/game.html'); return ctx.close(); }
      ok(s0.length === 1 && s0[0].name === 'gameStrip' && s0[0].w === 320 && s0[0].filled && fr0 && fr0.top >= s0[0].bottom + 40 && fr0.bottom <= UP.height + 1,
        `game, phone, start screen: the 320×50 strip above the game, 40 px clear of it (${JSON.stringify(s0.map(x => [x.top, x.bottom, x.w]))}, frame ${JSON.stringify(fr0)})`);
      const puzzle = await startPuzzle(f).catch(() => null);
      await sleep(1000); // the fold
      const inRound = await screen(f), h = await stripH(page), fr1 = await frameRect(page);
      ok(!!puzzle && inRound === 'play' && h === 0 && fr1.top === 0 && fr1.h === UP.height, `game, phone, playing the puzzle: the strip folded to 0 px, the game takes the screen (${inRound}, ${h}, ${JSON.stringify(fr1)})`);
      const done = !!puzzle && await playMoves(f, page, puzzle).catch(() => false); await sleep(1500);
      const s2 = await slots(page);
      ok(done && s2.length === 1 && s2[0].name === 'gameStrip' && s2[0].filled && scriptLoads(requests) === 1 && (await stub(page)).length === 1,
        `game, phone: the full game in the frame reaches the results, the same strip back (one request) (done ${done}, ${JSON.stringify(s2.map(x => x.name))}, pushes ${(await stub(page)).length})`);
      await ctx.close();
    })();
    const laptop = (async () => {
      const { ctx, page, requests } = await open('play/', {});
      const f = gameFrame(page);
      if (!f) { ok(false, 'game, laptop: the shell frames play/game.html'); return ctx.close(); }
      const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
      await f.evaluate(() => { window.__keys = []; document.addEventListener('keydown', e => window.__keys.push(e.key)); });
      await page.keyboard.press('5');
      const keys = await f.evaluate(() => window.__keys);
      ok(focused === 'qg-frame' && keys.includes('5'), `game, laptop: the frame has the focus, keys reach the game (${focused}, ${JSON.stringify(keys)})`);
      const done = await playThrough(f, page);
      const s = await slots(page);
      ok(done && s.length === 2 && s.every(x => x.filled) && scriptLoads(requests) === 1 && (await stub(page)).length === 2,
        `game, laptop: the full game in the frame reaches the results, the rails stay, never asked again (done ${done}, pushes ${(await stub(page)).length})`);
      await ctx.close();
    })();
    await Promise.all([phone, laptop]);
    {
      // "Learn" leaves the frame: the whole window goes to the home's Learn view
      const { ctx, page } = await open('play/', {});
      await (gameFrame(page) || page.mainFrame()).click('#quantl-learn', { timeout: 5000 }).catch(() => {});
      await page.waitForURL(u => /#\/learn$/.test(String(u)), { timeout: 8000 }).catch(() => {});
      ok(page.url() === BASE + '#/learn', `game: "Learn" opens the home in the top window (${page.url()})`);
      await ctx.close();
    }
    {
      const { ctx, page, requests } = await open('play/', { mode: 'teach' }, { viewport: { width: 1600, height: 900 } });
      const fr = await frameRect(page);
      ok((await slots(page)).length === 0 && scriptLoads(requests) === 0 && fr && fr.w === 1600 && fr.h === 900, `game, Teach: no ad request, the game fills the window (${JSON.stringify(fr)})`);
      await ctx.close();
    }
    {
      const { ctx, page, requests } = await open('play/game.html', {}, { viewport: { width: 1600, height: 900 } });
      ok(foreign(requests).length === 0 && !requests.some(u => /\/ads\.js/.test(u)) && (await page.evaluate(() => document.querySelectorAll('.qa-slot, ins.adsbygoogle, iframe').length)) === 0
        && await screen(page.mainFrame()) === 'home', 'play/game.html alone: the game, with no ad code and no request to another host');
      await ctx.close();
    }
    {
      // version 1, the original game (play/v1/): never framed, no ad code, no request to another host; its links stay in the window
      const { ctx, page, requests } = await open('play/v1/', {}, { viewport: { width: 1600, height: 900 } });
      const v1 = await page.evaluate(() => ({ ads: document.querySelectorAll('.qa-slot, ins.adsbygoogle, iframe').length, start: [...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Start'),
        top: window.top === window, targets: [...document.querySelectorAll('a[href]')].filter(a => a.target === '_top').length, learn: document.getElementById('quantl-learn')?.getAttribute('href') }));
      ok(foreign(requests).length === 0 && !requests.some(u => /\/ads\.js/.test(u)) && v1.ads === 0 && v1.start && v1.top && v1.targets === 0 && v1.learn === '../../#/learn',
        `play/v1/ (version 1): the original game on its own page, with no ad code and no request to another host (${JSON.stringify(v1)})`);
      await ctx.close();
    }
    {
      // the game reads no query: the shell frames play/game.html as it is, and links out of the game leave the frame
      const { ctx, page } = await open('play/?teasers', {});
      const f = gameFrame(page);
      const out = f ? await f.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.target)) : [];
      ok(!!f && /\/play\/game\.html$/.test(f.url()) && out.length > 0 && out.every(t => t === '_top'),
        `play/?teasers: the frame opens game.html, no query passed on; the game's ${out.length} links open in the whole window (${f && f.url()} ${JSON.stringify(out)})`);
      await ctx.close();
    }
    {
      // headers: only play/game.html may be framed, and only by the site itself
      const fs = await import('node:fs');
      const rules = fs.readFileSync(path.join(DIST, '_headers'), 'utf8').split(/\n\n+/).map(b => b.split('\n').filter(l => l && !l.startsWith('#'))).filter(b => b.length)
        .map(([p, ...h]) => [p.trim(), Object.fromEntries(h.map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }))]);
      const eff = url => Object.assign({}, ...rules.filter(([p]) => p.endsWith('*') ? url.startsWith(p.slice(0, -1)) : url === p).map(([, h]) => h));
      const g = eff('/play/game.html'), g2 = eff('/play/game');
      const others = ['/', '/index.html', '/play/', '/play/index.html', '/play/privacy.html', '/play/terms', '/learn/09-3-triangles/', '/learn/09-3-triangles/guide.html', '/ads.js', '/play/assets/x.js', '/play/v1/', '/play/v1/index.html', '/play/v1/music/smooth-ride/1-glass-garden.mp3'].map(u => [u, eff(u)]);
      const bad = others.filter(([, h]) => h['X-Frame-Options'] !== 'DENY' || (h['Content-Security-Policy'] && !/frame-ancestors 'none'/.test(h['Content-Security-Policy']))).map(([u]) => u);
      ok([g, g2].every(h => h['X-Frame-Options'] === 'SAMEORIGIN' && /frame-ancestors 'self'/.test(h['Content-Security-Policy'] || '') && !/googlesyndication|https:(?!\/\/)/.test(h['Content-Security-Policy']))
        && bad.length === 0, `_headers: play/game.html framed by the site only (SAMEORIGIN, frame-ancestors 'self', no ad hosts); every other page DENY ${bad.length ? 'NOT: ' + bad.join(' ') : ''}`);
      // an unknown address: with X-Frame-Options off /*, the hosts must not fall back to the home (with its ads) there,
      // so a root 404.html, with no ad code, answers it
      const nf = fs.existsSync(path.join(DIST, '404.html')) ? fs.readFileSync(path.join(DIST, '404.html'), 'utf8') : '';
      ok(/href="\/"/.test(nf) && !/ads\.js|adsbygoogle|googlesyndication|<iframe/.test(nf) && eff('/404.html')['X-Frame-Options'] === 'DENY',
        `404.html: unknown addresses get a page with no ads and a link home, not the home (${nf ? 'present' : 'missing'})`);
    }
  }

  ok(problems.length === 0, `no CSP violations, page errors or console errors${problems.length ? ':\n        ' + problems.slice(0, 15).join('\n        ') : ''}`);
} finally {
  await browser.close();
  server.kill();
  if (!NO_BUILD) build();
}
if (fails.length) { console.log(`\n${fails.length} FAILED`); process.exit(1); }
console.log('\nall ad checks passed');
