// The lesson summary (src/summary.js): its data check, opening at the end, the quiet return from a part,
// Teach mode, the button, keys, reduced motion, and buttons that never overlap.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { chromium, root, VIEWPORTS, openPage, noHScroll } from './helpers.mjs';

const FIX = 'test/fixture-summary';
let browser;
before(async () => { execFileSync('node', [join(root, 'build.mjs'), join(root, FIX)], { stdio: 'pipe' }); browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

// ---------------------------------------------------------------- the data check, without a browser
const load = () => {
  const ctx = { window: {} }; ctx.window.window = ctx.window;
  vm.runInNewContext(readFileSync(join(root, 'src/summary.js'), 'utf8'), ctx);
  vm.runInNewContext(readFileSync(join(root, FIX, 'summary.js'), 'utf8'), ctx);
  return ctx.window;
};
const BEATS = ['quote', 'one', 'two', 'three', 'four', 'end'].map((id) => ({ id }));

test('validate: the fixture data fits its lesson', () => {
  const w = load();
  assert.equal(w.QSummary.validate(w.LESSON_SUMMARY, BEATS).join(" | "), "");
});
test('validate: names each problem', () => {
  const w = load(), d = w.LESSON_SUMMARY, v = (patch) => w.QSummary.validate(Object.assign(JSON.parse(JSON.stringify(d)), patch), BEATS).join(' | ');
  assert.match(v({ keep: ['one'] }), /keep: 2 to 4/);
  assert.match(v({ parts: [{ title: 'x', beat: 'one' }, { title: 'y', beat: 'nope' }, { title: 'z', beat: 'three' }, { title: 'w', beat: 'four' }] }), /"nope"/);
  assert.match(v({ parts: [{ title: 'x', beat: 'two' }, { title: 'y', beat: 'one' }, { title: 'z', beat: 'three' }, { title: 'w', beat: 'four' }] }), /out of lesson order|first step after the quote/);
  assert.match(v({ guesses: [{ beat: 'two', q: 'q', opts: { a: 'A' }, right: 'z' }] }), /right key "z"/);
  assert.equal(v({ guesses: [{ beat: 'two', q: 'q', opts: { a: 'A', b: 'B' }, right: ['a', 'b'] }] }), '', 'a beat where more than one answer is right');
  assert.match(v({ guesses: [{ beat: 'two', q: 'q', opts: { a: 'A', b: 'B' }, right: ['a', 'z'] }] }), /right key "z"/);
  assert.match(v({ guesses: [{ beat: 'two', q: 'q', opts: { a: 'A' }, right: [] }] }), /right key/);
  assert.match(v({ key: '<span class="c-red">x</span>' }), /unknown color class c-red/);
  assert.match(v({ key: '<span data-fly="nowhere">x</span>' }), /data-fly="nowhere"/);
  assert.match(v({ hero: Object.assign({}, d.hero, { steps: [['missing', 'draw', 0, 100]] }) }), /no element data-a="missing"/);
  assert.match(v({ hero: Object.assign({}, d.hero, { steps: [['dot', 'draw', 0, 100]] }) }), /"dot" draws but has no pathLength/);
  assert.match(v({ hero: Object.assign({}, d.hero, { end: 5000 }) }), /hero.end/);
  assert.match(v({ hero: Object.assign({}, d.hero, { steps: [['dot', 'move', 0, 100]] }) }), /"dot" moves but needs data-from/);
  assert.match(v({ parts: d.parts.map((p, i) => (i === 1 ? Object.assign({}, p, { still: 'nope' }) : p)) }), /still "nope"/);
});

// ---------------------------------------------------------------- in the lesson
async function open(vp, mode, init) {
  const o = await openPage(browser, `${FIX}/index.html?mode=${mode}`, vp, init || (() => { try { localStorage.clear(); } catch (e) { /* ignore */ } }));
  await o.page.waitForFunction(() => window.player && window.player.summary);
  return o;
}
// play to the last step (with a guess of 'b' on the asking step, unless told otherwise)
const toEnd = (page, guess = 'b') => page.evaluate((g) => { const p = window.player; if (g) p.state.two = Object.assign(p.state.two || {}, { guess: g }); p.goTo(p.beats.length - 1); }, guess);
const shown = (page) => page.waitForFunction(() => { const s = document.getElementById('summary'); return s && !s.hidden; }, null, { timeout: 8000 });
const running = (page) => page.evaluate(() => document.getElementById('summary').getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);

test('a beat where more than one answer is right: any of them counts as right in the ledger and the chips', async () => {
  const { ctx, page, errors } = await open(VIEWPORTS.laptop125, 'learn');
  await page.evaluate(() => { window.LESSON_SUMMARY.guesses[0].right = ['a', 'b']; });
  await toEnd(page); await shown(page);
  const s = await page.evaluate(() => ({ chips: [...document.querySelectorAll('.qs-chip')].map((c) => c.className), score: document.querySelector('.qs-score').textContent, truth: document.querySelector('.qs-ledger .t').textContent }));
  assert.deepEqual(s.chips, ['qs-chip right']);
  assert.match(s.score, /^1 of 1 right/);
  assert.equal(s.truth, '');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('opens by itself when the last step ends, with the intro, and shows the guess in Learn mode', async () => {
  const { ctx, page, errors } = await open(VIEWPORTS.laptop125, 'learn');
  await toEnd(page); await shown(page);
  assert.ok(await running(page) > 5, 'the intro is playing');
  const s = await page.evaluate(() => ({
    title: document.querySelector('.qs h2').textContent, cards: document.querySelectorAll('.qs-card').length,
    chips: [...document.querySelectorAll('.qs-chip')].map((c) => c.className), ledger: !!document.querySelector('.qs-ledger'),
    mine: document.querySelector('.qs-ledger .g').textContent, truth: document.querySelector('.qs-ledger .t').textContent,
    focus: document.activeElement && document.activeElement.className,
  }));
  assert.equal(s.title, 'Fixture Summary Lesson');
  assert.equal(s.cards, 4);
  assert.deepEqual(s.chips, ['qs-chip wrong'], 'one wrong guess, on the card of its part');
  assert.ok(s.ledger); assert.equal(s.mine, 'The square made of four straws'); assert.equal(s.truth, 'The triangle made of three straws');
  assert.equal(s.focus, 'qs-close', 'focus moves to the way back');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('a flying word stays hidden until its flight starts, then lands in the formula', async () => {
  const { ctx, page, errors } = await open(VIEWPORTS.laptop125, 'learn');
  await toEnd(page); await shown(page);
  const early = await page.evaluate(() => [...document.querySelectorAll('.qs-fly .qs-word')].map((w) => getComputedStyle(w).opacity));
  assert.ok(early.length >= 2, 'the fixture flies two words');
  assert.deepEqual(early, early.map(() => '0'), 'before the flight, the copies are invisible');
  await page.waitForFunction(() => [...document.querySelectorAll('.qs-fly .qs-word')].some((w) => getComputedStyle(w).opacity === '1'), null, { timeout: 8000 });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the next lesson: a card at the end when the site names one, none when it does not', async () => {
  const withNext = () => { try { localStorage.clear(); } catch (e) { /* ignore */ }
    new MutationObserver((ms, o) => { const a = document.getElementById('app'); if (a) { a.dataset.nextHref = '../next-one/'; a.dataset.nextTitle = 'Lines & <Planes>'; o.disconnect(); } }).observe(document, { childList: true, subtree: true }); };
  const a = await open(VIEWPORTS.laptop125, 'learn', withNext);
  await toEnd(a.page); await shown(a.page);
  const n = await a.page.evaluate(() => { const x = document.querySelector('.qs-next'); return x && { text: x.querySelector('span').textContent, href: x.querySelector('a').getAttribute('href') }; });
  assert.deepEqual(n, { text: 'Next: Lines & <Planes>', href: '../next-one/' });
  await a.ctx.close();
  const b = await open(VIEWPORTS.laptop125, 'learn');
  await toEnd(b.page); await shown(b.page);
  assert.equal(await b.page.evaluate(() => !!document.querySelector('.qs-next')), false);
  assert.deepEqual(a.errors.concat(b.errors), []);
  await b.ctx.close();
});

test('the guesses ledger fits a phone: long questions and answers wrap inside the summary', async () => {
  for (const vp of [VIEWPORTS.phone, VIEWPORTS.phone360, VIEWPORTS.laptop125]) {
    const { ctx, page, errors } = await open(vp, 'learn');
    await toEnd(page); await shown(page);
    await page.evaluate(() => document.querySelector('.qs-body').click());
    await page.evaluate(() => document.querySelector('.qs-ledger').scrollIntoView());
    const r = await page.evaluate(() => {
      const box = document.querySelector('.qs-body').getBoundingClientRect();
      const cells = [...document.querySelectorAll('.qs-ledger td, .qs-ledger button')].filter((c) => c.getBoundingClientRect().width > 0);
      const out = cells.filter((c) => { const b = c.getBoundingClientRect(); return b.right > box.right - 8 + 0.5 || b.left < box.left - 0.5 || c.scrollWidth > c.clientWidth + 1; }).map((c) => c.className || c.tagName);
      return { out, q: document.querySelector('.qs-ledger .q').getBoundingClientRect().width, w: box.width };
    });
    assert.deepEqual(r.out, [], `${vp.width}: ledger cells outside the summary or cut off`);
    assert.ok(r.q >= Math.min(260, r.w * 0.6), `${vp.width}: the question has room to read (${Math.round(r.q)} px of ${Math.round(r.w)})`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('Teach mode: the same summary without guesses', async () => {
  const { ctx, page, errors } = await open(VIEWPORTS.laptop125, 'teach');
  await toEnd(page); await shown(page);
  const s = await page.evaluate(() => ({ sub: document.querySelector('.qs-sub').textContent, chips: document.querySelectorAll('.qs-chip').length, ledger: !!document.querySelector('[data-a="ledger"]') }));
  assert.deepEqual(s, { sub: 'Summary', chips: 0, ledger: false });
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('a card opens its part; coming back to the end, the summary returns as it was, with no intro', async () => {
  const { ctx, page, errors } = await open(VIEWPORTS.phone, 'learn');
  await toEnd(page); await shown(page);
  await page.evaluate(() => { document.querySelector('.qs-body').scrollTop = 200; });
  const kept = await page.evaluate(() => document.querySelector('.qs-body').scrollTop);
  await page.evaluate(() => document.querySelectorAll('.qs-card')[2].click()); // a click skips the intro first
  await page.evaluate(() => document.querySelectorAll('.qs-card')[2].click());
  await page.waitForFunction(() => document.getElementById('summary').hidden && window.player.beats[window.player.i].id === 'three');
  await page.waitForTimeout(400);
  await page.evaluate(() => window.player.goTo(window.player.beats.length - 1));
  await shown(page); await page.waitForTimeout(150);
  assert.equal(await running(page), 0, 'no intro');
  assert.equal(await page.evaluate(() => document.querySelector('.qs-body').scrollTop), kept, 'same place');
  // and the next time it plays the intro again
  await page.keyboard.press('Escape'); await page.waitForFunction(() => document.getElementById('summary').hidden);
  await page.click('#summary-btn'); await shown(page);
  assert.ok(await running(page) > 5, 'the button plays the intro');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('while open, the lesson keys do nothing; Escape and "Back to the lesson" close it', async () => {
  const { ctx, page } = await open(VIEWPORTS.laptop125, 'learn');
  await page.waitForFunction(() => window.player.mode === 'done');
  await page.click('#summary-btn'); await shown(page);
  const i0 = await page.evaluate(() => window.player.i);
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('PageDown'); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.player.i), i0, 'the lesson did not move');
  await page.click('.qs-close'); await page.waitForFunction(() => document.getElementById('summary').hidden);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'summary-btn', 'focus returns to the button');
  await ctx.close();
});

test('reduced motion: the summary appears with no movement', async () => {
  const ctx = await browser.newContext({ viewport: { width: 1093, height: 530 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(`file://${join(root, FIX)}/index.html?mode=learn`);
  await page.waitForFunction(() => window.player && window.player.summary);
  await toEnd(page); await shown(page);
  assert.equal(await running(page), 0);
  await ctx.close();
});

// Teaching mode's direction line sits in the top-left corner, where the summary button is: the line starts clear of the
// button, and the camera's top inset stays below as many lines as the direction may have (phones 2, else 1), so the figure
// never runs under it either. Checked with the direction's whole box (its full width, its lines), at every size, and with the
// site's link home in the top row too (built by home/tools/build-site.mjs: #quantl-home and its style).
const SITE_LINK = () => {
  try { localStorage.clear(); } catch (e) { /* ignore */ }
  new MutationObserver((ms, o) => {
    const app = document.getElementById('app');
    if (!app || !document.head) return;
    o.disconnect();
    const st = document.createElement('style');
    st.textContent = '#quantl-home{position:absolute;top:10px;right:calc(var(--zone) + 8px);z-index:21;width:68px;min-height:32px;display:inline-flex;align-items:center;justify-content:center;font-size:15px}'
      + '#mode-label{right:calc(var(--zone) + 8px + 68px)}@media (max-width: 699px){#quantl-home{right:calc(var(--zone) + 4px)}#mode-label{right:calc(var(--zone) + 4px + 68px)}}';
    document.head.appendChild(st);
    const a = document.createElement('a'); a.id = 'quantl-home'; a.href = '#'; a.textContent = 'QuantL';
    app.insertBefore(a, app.firstChild);
  }).observe(document, { childList: true, subtree: true });
};
test('teaching mode: the direction line starts clear of the summary button, and the figure stays below the line', async () => {
  const bad = [];
  for (const site of [false, true]) for (const [name, vp] of Object.entries(VIEWPORTS)) {
    const { ctx, page, errors } = await open(vp, 'teach', site ? SITE_LINK : undefined);
    await page.evaluate(() => window.player.goTo(1));
    await page.waitForFunction(() => +document.body.dataset.beat === 1 && window.player.mode === 'done');
    const r = await page.evaluate(() => {
      const box = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
      const d = document.getElementById('direction'), cs = getComputedStyle(d), lh = parseFloat(cs.lineHeight);
      const lines = window.scene.size.w < 700 ? 2 : 1, db = box(d);
      db.b = db.t + lines * lh;
      const p = window.scene.cam.toScreen([10, 6]), stageTop = document.getElementById('stage').getBoundingClientRect().top;
      return { dir: db, btn: box(document.getElementById('summary-btn')), label: box(document.getElementById('mode-label')),
        home: document.getElementById('quantl-home') ? box(document.getElementById('quantl-home')) : null,
        insetTop: stageTop + window.scene.baseInsets.top, figTop: p[1] + stageTop, text: d.textContent };
    });
    const over = (a, b) => b && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
    const at = `${name}${site ? ' (site)' : ''}`;
    if (r.text !== 'Watch one.') bad.push(`${at}: direction says ${JSON.stringify(r.text)}`);
    if (over(r.dir, r.btn)) bad.push(`${at}: direction ${JSON.stringify(r.dir)} under the summary button ${JSON.stringify(r.btn)}`);
    if (over(r.dir, r.label)) bad.push(`${at}: direction under the mode label`);
    if (over(r.dir, r.home)) bad.push(`${at}: direction under the link home`);
    if (r.insetTop < r.dir.b) bad.push(`${at}: camera top inset ${r.insetTop} above the direction's bottom ${r.dir.b}`);
    if (r.figTop < r.dir.b - 1) bad.push(`${at}: figure top ${r.figTop} above the direction's bottom ${r.dir.b}`);
    if (r.dir.r - r.dir.l < 150) bad.push(`${at}: direction only ${Math.round(r.dir.r - r.dir.l)} px wide`);
    for (const e of errors) bad.push(`${at}: ${e}`);
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});

test('buttons never overlap, and nothing scrolls sideways, at every size, in both modes, summary open or not', async () => {
  const bad = [];
  for (const [name, vp] of Object.entries(VIEWPORTS)) for (const mode of ['learn', 'teach']) {
    const { ctx, page } = await open(vp, mode);
    await page.waitForFunction(() => window.player.mode === 'done');
    const check = async (where) => {
      const o = await page.evaluate(() => {
        const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('[hidden]') && e.offsetParent !== null; };
        const bs = [...document.querySelectorAll('button, a, .zone')].filter(vis).filter((e) => !e.closest('#chooser'));
        const out = [];
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
          if (bs[i].contains(bs[j]) || bs[j].contains(bs[i])) continue;
          // what shows of each: its box clipped to the summary's scrolling body when it is inside it
          const clip = (e) => { const r = e.getBoundingClientRect(), sc = e.closest('.qs-body'); if (!sc) return r; const c = sc.getBoundingClientRect(); return { left: Math.max(r.left, c.left), right: Math.min(r.right, c.right), top: Math.max(r.top, c.top), bottom: Math.min(r.bottom, c.bottom) }; };
          const a = clip(bs[i]), b = clip(bs[j]);
          const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left), iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          // the side zones run the full height under everything else; only the summary's own buttons must stay off them
          const zone = bs[i].classList.contains('zone') || bs[j].classList.contains('zone');
          if (zone && !(bs[i].id === 'summary-btn' || bs[j].id === 'summary-btn')) continue;
          if (ix > 1 && iy > 1) out.push(`${bs[i].id || bs[i].className}|${bs[j].id || bs[j].className}`);
        }
        return out;
      });
      for (const x of o) bad.push(`${name} ${mode} ${where}: ${x}`);
      if (!(await noHScroll(page))) bad.push(`${name} ${mode} ${where}: scrolls sideways`);
    };
    await check('lesson');
    await page.click('#summary-btn'); await shown(page); await page.evaluate(() => document.querySelector('.qs-body').click());
    for (const f of [0, 0.5, 1]) { await page.evaluate((f) => { const b = document.querySelector('.qs-body'); b.scrollTop = (b.scrollHeight - b.clientHeight) * f; }, f); await check(`summary ${f}`); }
    await ctx.close();
  }
  assert.deepEqual(bad, []);
});
