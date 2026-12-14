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
  ok(priv.includes("The home page, the daily game and the teacher's guides show ads from Google") && !/the game never/i.test(priv) && /neither the home page nor the game shows any while a device is in Teach mode/.test(priv),
    'privacy page: names the home, the game and the guides as showing ads; lessons never; none in Teach mode');
}
const GIF = Buffer.from('R0lGODlhAQABAAAAACwAAAAAAQABAAA=', 'base64');

const browser = await chromium.launch();
const UP = { width: 390, height: 844 };
const LAPTOP = { viewport: { width: 1366, height: 768 } };
const PHONE = { viewport: UP, screen: UP, isMobile: true, hasTouch: true };
const PHONE_SIDE = { viewport: { width: 844, height: 390 }, screen: UP, isMobile: true, hasTouch: true };
const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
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
      const d = new Date(), p = n => String(n).padStart(2, '0');
      const day = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
      localStorage.setItem(`quantl:day:${day}`, JSON.stringify({ v: 1, day, fmt: 3, rounds: Array.from({ length: 6 }, () => ({ score: 80 })) }));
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
// the shown slots: [{name, top, left, bottom, w, h, filled, label}]
const slots = page => page.evaluate(() => [...document.querySelectorAll('.qa-slot')].filter(s => s.offsetParent !== null && getComputedStyle(s).display !== 'none' && !s.hidden).map(s => {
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

  // the guides: after the guide; generic in Learn, personalized allowed in Teach; not printed
  for (const [mode, npa] of [['learn', 1], ['teach', 0]]) {
    const { ctx, page } = await open('learn/09-3-triangles/guide.html', { mode, wait: 4500 });
    const s = await slots(page), st = await stub(page);
    const after = await page.evaluate(() => { const m = document.getElementById('guide'), s = document.querySelector('.qa-slot'); return !!(m && s && m.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING && s.getBoundingClientRect().top >= m.getBoundingClientRect().bottom); });
    ok(s.length === 1 && s[0].filled && s[0].label === 'Advertisement' && after && JSON.stringify(st) === JSON.stringify([{ slot: '3333333333', npa }]), `guide, ${mode}: a filled slot after the guide, npa=${npa} (${JSON.stringify(st)})`);
    if (mode === 'learn') {
      await page.emulateMedia({ media: 'print' });
      ok(await page.evaluate(() => getComputedStyle(document.querySelector('.qa-slot')).display === 'none'), 'guide, printed: no slot');
    }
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

  ok(problems.length === 0, `no CSP violations, page errors or console errors${problems.length ? ':\n        ' + problems.slice(0, 15).join('\n        ') : ''}`);
} finally {
  await browser.close();
  server.kill();
  if (!NO_BUILD) build();
}
if (fails.length) { console.log(`\n${fails.length} FAILED`); process.exit(1); }
console.log('\nall ad checks passed');
