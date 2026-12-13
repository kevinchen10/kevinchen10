import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, openPage, buildFixture, noHScroll } from './helpers.mjs';

let browser;
before(async () => {
  buildFixture();
  browser = await chromium.launch();
});
after(async () => { await browser.close(); });

const FIX = 'test/fixture/index.html?mode=learn';
const FIX_T = 'test/fixture/index.html?mode=teach';
const FIX_Q = 'test/fixture/index.html';
const state = (page) => page.evaluate(() => ({ beat: +document.body.dataset.beat, mode: document.body.dataset.mode }));
const waitMode = (page, beat, mode) => page.waitForFunction(([b, m]) => +document.body.dataset.beat === b && document.body.dataset.mode === m, [beat, mode], { timeout: 5000 });
const nextBtn = (page) => page.evaluate(() => { const b = document.getElementById('next'); return { disabled: b.getAttribute('aria-disabled') === 'true', text: b.innerText.trim() }; });
const clickNext = (page) => page.evaluate(() => document.getElementById('next').click());
const setDraft = (page, v) => page.evaluate((x) => window.__fixtureWidget.setDraft(x), v);
const clearStore = () => { try { localStorage.clear(); } catch (e) {} };

async function toGuess(page) {
  await waitMode(page, 0, 'done');
  await clickNext(page);
  await waitMode(page, 1, 'asking');
}

// ---------------------------------------------------------------- video-player chrome and modes
const vis = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; }, sel);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);

test('chooser shows without ?mode', async () => {
  const { ctx, page, errors } = await openPage(browser, FIX_Q, VIEWPORTS.laptop150);
  await page.waitForSelector('#chooser button[data-mode="teach"]');
  assert.equal(await vis(page, '#chooser'), true);
  assert.equal(await vis(page, '#chooser button[data-mode="teach"]'), true);
  assert.equal(await vis(page, '#chooser button[data-mode="learn"]'), true);
  assert.equal(await page.evaluate(() => document.body.dataset.lessonMode || ''), '', 'no mode assumed');
  assert.equal(await page.evaluate(() => document.querySelector('#chooser h1').textContent.trim()), 'Fixture Lesson');
  assert.equal(await page.evaluate(() => document.body.dataset.mode || ''), '', 'lesson has not started');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the mode choices are key buttons that drop onto their base and spring back in 80 ms', async () => {
  const { ctx, page, errors } = await openPage(browser, FIX_Q, VIEWPORTS.laptop150);
  await page.waitForSelector('#chooser .k[data-mode="learn"] .kf .base[d]');
  const k = '#chooser .k[data-mode="learn"]';
  const look = await page.evaluate((s) => { const b = document.querySelector(s); return [getComputedStyle(b.querySelector('.fr')).fill, getComputedStyle(b).getPropertyValue('--d').trim(), b.querySelector('.base').getAttribute('d')]; }, k);
  assert.equal(look[0], 'rgb(0, 0, 0)', 'pure black face');
  assert.equal(look[1], '8px');
  assert.match(look[2], /^M/);
  const box = await page.locator(k).boundingBox();
  await page.mouse.move(box.x + 30, box.y + 30); await page.mouse.down(); await page.waitForTimeout(80);
  assert.deepEqual(await page.evaluate((s) => [getComputedStyle(document.querySelector(s + ' .kl')).translate, getComputedStyle(document.querySelector(s + ' .face')).translate], k), ['0px 8px', '0px 8px']);
  await page.mouse.up();
  await page.waitForFunction(() => window.player && document.body.dataset.mode);
  await page.waitForTimeout(200); // the spring's clean-up (80 ms + 40 ms) has run
  assert.equal(await page.evaluate((s) => getComputedStyle(document.querySelector(s + ' .kl')).translate, k), 'none');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('a remembered mode still shows the chooser', async () => {
  const { ctx, page } = await openPage(browser, FIX_Q, VIEWPORTS.laptop150, () => { try { localStorage.setItem('lesson-mode', 'teach'); } catch (e) {} });
  await page.waitForSelector('#chooser');
  assert.equal(await vis(page, '#chooser'), true);
  assert.equal(await page.evaluate(() => document.body.dataset.lessonMode || ''), '');
  await ctx.close();
});

test('choosing a mode starts the lesson and remembers the choice', async () => {
  const { ctx, page } = await openPage(browser, FIX_Q, VIEWPORTS.laptop150);
  await page.click('#chooser button[data-mode="learn"]');
  await waitMode(page, 0, 'done');
  assert.equal(await vis(page, '#chooser'), false);
  assert.equal(await page.evaluate(() => document.body.dataset.lessonMode), 'learn');
  assert.equal(await page.evaluate(() => localStorage.getItem('lesson-mode')), 'learn');
  await ctx.close();
});

test('?mode=teach skips the chooser and shows the direction line, not subtitles', async () => {
  const { ctx, page, errors } = await openPage(browser, FIX_T, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  assert.equal(await vis(page, '#chooser'), false);
  assert.equal(await page.evaluate(() => document.body.dataset.lessonMode), 'teach');
  assert.equal(await text(page, '#direction'), 'Watch the line.');
  assert.equal(await vis(page, '#direction'), true);
  assert.equal(await vis(page, '#caption'), false);
  assert.equal(await text(page, '#caption'), '');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('?mode=learn shows subtitles at the bottom, not the direction line', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  assert.equal(await text(page, '#caption'), 'beat one: a line draws on');
  assert.equal(await vis(page, '#direction'), false);
  const r = await page.evaluate(() => { const b = document.getElementById('caption').getBoundingClientRect(); return { top: b.top, bottom: b.bottom, h: innerHeight }; });
  assert.ok(r.top > r.h / 2 && r.bottom <= r.h, 'subtitle sits over the bottom of the stage');
  await ctx.close();
});

test('the stage fills the window: no top bar, no bottom button bar', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  const b = await page.locator('#stage').boundingBox();
  assert.deepEqual([b.x, b.y, b.width, b.height], [0, 0, 1280, 630]);
  assert.equal(await page.locator('header, footer').count(), 0);
  await ctx.close();
});

test('next and back zones are edge strips: 64 px on a laptop, 48 px on a phone', async () => {
  for (const [vp, w] of [[VIEWPORTS.laptop150, 64], [VIEWPORTS.phone, 48]]) {
    const { ctx, page } = await openPage(browser, FIX, vp);
    const n = await page.locator('#next').boundingBox();
    const b = await page.locator('#back').boundingBox();
    assert.deepEqual([n.x + n.width, n.y, n.width, n.height], [vp.width, 0, w, vp.height], 'next zone');
    assert.deepEqual([b.x, b.y, b.width, b.height], [0, 0, w, vp.height], 'back zone');
    await ctx.close();
  }
});

test('Page Down continues and Page Up goes back', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  await page.keyboard.press('PageDown');
  await waitMode(page, 1, 'asking');
  await setDraft(page, 1);
  await page.keyboard.press('PageDown');
  await waitMode(page, 1, 'done');
  await page.keyboard.press('PageDown');
  await page.waitForFunction(() => +document.body.dataset.beat === 2);
  await page.keyboard.press('PageUp');
  await waitMode(page, 1, 'asking');
  await page.keyboard.press('PageUp');
  await page.waitForFunction(() => +document.body.dataset.beat === 0);
  await ctx.close();
});

test('Space and Enter continue', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  await page.keyboard.press('Space');
  await waitMode(page, 1, 'asking');
  await setDraft(page, 1);
  await page.keyboard.press('Enter');
  await waitMode(page, 1, 'done');
  await ctx.close();
});

test('clicking the next zone and the back zone moves through the lesson', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  await page.mouse.click(1280 - 30, 300);
  await waitMode(page, 1, 'asking');
  await page.mouse.click(30, 300);
  await page.waitForFunction(() => +document.body.dataset.beat === 0);
  await ctx.close();
});

test('locked zone ignores taps', async () => {
  const { ctx, page } = await openPage(browser, FIX_T, VIEWPORTS.phone);
  await toGuess(page);
  assert.equal((await nextBtn(page)).disabled, true);
  await page.touchscreen.tap(390 - 20, 400);
  await page.touchscreen.tap(390 - 20, 300);
  await page.waitForTimeout(250);
  assert.deepEqual(await state(page), { beat: 1, mode: 'asking' });
  assert.equal(await text(page, '#direction'), 'Tap the box.', 'the direction still says what to do');
  await ctx.close();
});

test('next zone reads check when a draft exists', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await toGuess(page);
  assert.equal(await page.locator('#next .check').innerText(), '');
  await setDraft(page, 1);
  assert.equal(await page.locator('#next .check').innerText(), 'check');
  assert.equal(await vis(page, '#next .check'), true);
  await clickNext(page);
  await waitMode(page, 1, 'done');
  assert.equal(await page.locator('#next .check').innerText(), '');
  await ctx.close();
});

test('T switches mode in place', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await toGuess(page);
  await setDraft(page, 1);
  assert.equal(await text(page, '#caption'), 'beat two: make a guess');
  await page.keyboard.press('t');
  await page.waitForFunction(() => document.body.dataset.lessonMode === 'teach' && document.body.dataset.mode === 'asking');
  assert.deepEqual(await state(page), { beat: 1, mode: 'asking' });
  assert.equal(await text(page, '#direction'), 'Tap the box.');
  assert.equal(await text(page, '#caption'), '');
  assert.equal(await page.evaluate(() => window.__fixtureWidget.draft), 1, 'draft kept');
  assert.deepEqual(await nextBtn(page), { disabled: false, text: 'check' });
  await page.keyboard.press('T');
  await page.waitForFunction(() => document.body.dataset.lessonMode === 'learn' && document.body.dataset.mode === 'asking');
  assert.equal(await text(page, '#caption'), 'beat two: make a guess');
  assert.equal(await text(page, '#direction'), '');
  assert.equal(await page.evaluate(() => window.__fixtureWidget.draft), 1);
  assert.equal(await page.evaluate(() => localStorage.getItem('lesson-mode')), 'learn');
  await ctx.close();
});

test('the mode label switches mode too, and a committed guess survives', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await toGuess(page);
  await setDraft(page, 1);
  await clickNext(page);
  await waitMode(page, 1, 'done');
  await page.click('#mode-label');
  await page.waitForFunction(() => document.body.dataset.lessonMode === 'teach' && document.body.dataset.mode === 'done');
  assert.equal(await text(page, '#direction'), 'Revealed 1.');
  assert.equal(await page.evaluate(() => window.player.state.two.guess), 1);
  await ctx.close();
});

test('progress line grows with the beat', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  const frac = () => page.evaluate(() => { const p = document.querySelector('#progress i'); return parseFloat(p.style.width) / 100; });
  const f0 = await frac();
  assert.ok(Math.abs(f0 - 1 / 6) < 0.01, `beat 0 fraction ${f0}`);
  await page.keyboard.press('ArrowRight');
  await waitMode(page, 1, 'asking');
  const f1 = await frac();
  assert.ok(Math.abs(f1 - 2 / 6) < 0.01 && f1 > f0, `beat 1 fraction ${f1}`);
  const h = await page.evaluate(() => { const b = document.getElementById('progress').getBoundingClientRect(); return { h: b.height, bottom: b.bottom, w: b.width, vh: innerHeight, vw: innerWidth }; });
  assert.equal(h.h, 3); assert.equal(h.bottom, h.vh); assert.equal(h.w, h.vw);
  await ctx.close();
});

test('teach mode scales labels by 1.25', async () => {
  const size = async (file) => {
    const { ctx, page } = await openPage(browser, file, VIEWPORTS.laptop150);
    await waitMode(page, 0, 'done');
    const s = await page.evaluate(() => parseFloat(getComputedStyle(window.__lab.el).fontSize));
    await ctx.close();
    return s;
  };
  assert.equal(await size(FIX), 20);
  assert.equal(await size(FIX_T), 25);
});

test('the camera keeps figures clear of the zones and the subtitle band', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop125);
  await waitMode(page, 0, 'done');
  const r = await page.evaluate(() => {
    const a = window.scene.cam.toScreen([0, 0]), b = window.scene.cam.toScreen([100, 60]);
    const el = document.getElementById('caption').getBoundingClientRect();
    return { xs: [a[0], b[0]], ys: [a[1], b[1]], capTop: el.top, w: innerWidth };
  });
  for (const x of r.xs) assert.ok(x >= 64 && x <= r.w - 64, `x ${x} inside the zones`);
  for (const y of r.ys) assert.ok(y <= r.capTop + 4, `y ${y} above the subtitle band at ${r.capTop}`);
  await ctx.close();
});

test('teach mode keeps the direction line clear of figures', async () => {
  const { ctx, page } = await openPage(browser, FIX_T, VIEWPORTS.laptop125);
  await waitMode(page, 0, 'done');
  const r = await page.evaluate(() => {
    const a = window.scene.cam.toScreen([0, 0]), b = window.scene.cam.toScreen([100, 60]);
    const d = document.getElementById('direction').getBoundingClientRect();
    return { top: Math.min(a[1], b[1]), dirBottom: d.bottom, lines: Math.round(d.height / parseFloat(getComputedStyle(document.getElementById('direction')).lineHeight)), fs: parseFloat(getComputedStyle(document.getElementById('direction')).fontSize) };
  });
  assert.ok(r.top >= r.dirBottom - 4, `figure top ${r.top} below direction ${r.dirBottom}`);
  assert.equal(r.lines, 1);
  assert.ok(r.fs >= 24 && r.fs <= 28, `direction font ${r.fs}`);
  await ctx.close();
});

test('mode label sits in the top-right corner', async () => {
  const { ctx, page } = await openPage(browser, FIX_T, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  const b = await page.locator('#mode-label').boundingBox();
  assert.ok(b.y < 60 && b.x + b.width > 1280 - 200, `label at ${b.x},${b.y}`);
  assert.match(await text(page, '#mode-label'), /teach/i);
  await ctx.close();
});

test('sideways phone: the stage, zones, caption and mode label clear a 47 px notch on either side', async () => {
  const { ctx, page, errors } = await openPage(browser, FIX, VIEWPORTS.phoneSide);
  await waitMode(page, 0, 'done');
  await page.evaluate(() => { const s = document.documentElement.style; s.setProperty('--sal', '47px'); s.setProperty('--sar', '47px'); });
  await page.waitForTimeout(400); // the player rebuilds 150 ms after a resize
  const W = await page.evaluate(() => innerWidth); // the layout width: a sideways phone lays the lesson out wider than its screen
  const boxes = await page.evaluate(() => ['#stage', '#back', '#next', '#caption', '#mode-label', '#progress'].map((s) => {
    const e = document.querySelector(s); if (!e) return null;
    const b = e.getBoundingClientRect(); return b.width && b.height ? { s, l: b.left, r: b.right } : null;
  }).filter(Boolean));
  assert.ok(boxes.length >= 4, `found ${boxes.map((b) => b.s)}`);
  for (const b of boxes) assert.ok(b.l >= 47 - 0.5 && b.r <= W - 47 + 0.5, `${b.s} spans ${b.l}..${b.r}, inside 47..${W - 47}`);
  assert.ok(await noHScroll(page), 'no sideways scroll');
  assert.deepEqual(errors, []);
  await ctx.close();
});

// ---------------------------------------------------------------- phones held sideways
// A sideways phone is only 375-390 px tall, too short for the lessons' layouts. The page widens its layout viewport so the
// lesson lays out 530 px tall (the short laptop every lesson is checked at) and the phone scales it to fit the screen.
const vpOf = (page) => page.evaluate(() => ({ w: innerWidth, h: innerHeight, meta: document.querySelector('meta[name=viewport]').content }));
const settleVp = (page) => page.waitForTimeout(500); // a viewport change fires resize; the player rebuilds 150 ms later

test('sideways phone: the lesson lays out 530 px tall and the phone scales it to the screen', async () => {
  for (const vp of [VIEWPORTS.phoneSide, VIEWPORTS.phoneSideMini]) {
    const { ctx, page, errors } = await openPage(browser, FIX, vp);
    await waitMode(page, 0, 'done');
    await settleVp(page);
    const v = await vpOf(page);
    assert.ok(Math.abs(v.h - 530) <= 2, `${vp.width}x${vp.height}: layout height ${v.h}, meta "${v.meta}"`);
    assert.ok(Math.abs(v.w - vp.width * 530 / vp.height) <= 3, `${vp.width}x${vp.height}: layout width ${v.w}`);
    assert.ok(await noHScroll(page), 'no sideways scroll');
    const cap = await page.evaluate(() => { const r = document.getElementById('caption').getBoundingClientRect(); return { b: r.bottom, r: r.right, l: r.left }; });
    assert.ok(cap.l >= 0 && cap.r <= v.w && cap.b <= v.h, `caption inside the screen: ${JSON.stringify(cap)}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('sideways phone with the browser bar showing: the scale stops at 0.65 so words stay readable', async () => {
  const { ctx, page } = await openPage(browser, FIX, { ...VIEWPORTS.phoneSideMini, height: 320 });
  await waitMode(page, 0, 'done');
  await settleVp(page);
  const v = await vpOf(page);
  assert.ok(Math.abs(v.w - 812 / 0.65) <= 3, `layout width ${v.w}`);
  assert.ok(Math.abs(v.h - 320 / 0.65) <= 3, `layout height ${v.h}`);
  await ctx.close();
});

test('an upright phone and a laptop keep the device width', async () => {
  for (const vp of [VIEWPORTS.phone, VIEWPORTS.laptop125]) {
    const { ctx, page } = await openPage(browser, FIX, vp);
    await waitMode(page, 0, 'done');
    await settleVp(page);
    const v = await vpOf(page);
    assert.equal(v.w, vp.width, `${vp.width}x${vp.height}: layout width ${v.w}, meta "${v.meta}"`);
    await ctx.close();
  }
});

test('turning the phone sideways and back re-fits the lesson and keeps the beat', async () => {
  const { ctx, page, errors } = await openPage(browser, FIX, VIEWPORTS.phone);
  await waitMode(page, 0, 'done');
  await clickNext(page);
  await waitMode(page, 1, 'asking');
  await page.setViewportSize({ width: 844, height: 390 });
  await settleVp(page);
  let v = await vpOf(page);
  assert.ok(Math.abs(v.h - 530) <= 2, `sideways: layout height ${v.h}`);
  assert.equal((await state(page)).beat, 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await settleVp(page);
  v = await vpOf(page);
  assert.equal(v.w, 390, `upright again: layout width ${v.w}`);
  assert.equal((await state(page)).beat, 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// On Android a landscape tab can be narrower and shorter than the screen (a bar of navigation buttons down one side, a boxed-out
// camera cutout). The lesson must fit the window it really has, so Next and the caption's last line stay on screen.
const visible = (page) => page.evaluate(() => {
  const vv = window.visualViewport, n = document.getElementById('next').getBoundingClientRect(), c = document.getElementById('caption').getBoundingClientRect();
  return { vw: vv.width, vh: vv.height, nextR: n.right, capB: c.bottom, h: innerHeight };
});
test('sideways phone with a window narrower than its screen: Next and the caption stay on screen', async () => {
  for (const vp of [{ width: 732, height: 280, screen: { width: 360, height: 780 } }, { width: 867, height: 300, screen: { width: 412, height: 915 } }]) {
    const { ctx, page, errors } = await openPage(browser, FIX, { ...vp, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await waitMode(page, 0, 'done');
    await settleVp(page);
    const v = await visible(page);
    assert.ok(v.nextR <= v.vw + 1, `${vp.width}x${vp.height}: Next ends at ${v.nextR}, visible width ${v.vw}`);
    assert.ok(v.capB <= v.vh + 1, `${vp.width}x${vp.height}: caption ends at ${v.capB}, visible height ${v.vh}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('sideways phone with the browser bar showing: the lesson fits the window it has', async () => {
  for (const vp of [VIEWPORTS.phoneSideBar, VIEWPORTS.phoneSideMiniBar]) {
    const { ctx, page, errors } = await openPage(browser, FIX, vp);
    await waitMode(page, 0, 'done');
    await settleVp(page);
    const v = await visible(page);
    assert.ok(Math.abs(v.h - vp.height / 0.65) <= 3, `${vp.width}x${vp.height}: layout height ${v.h}`);
    assert.ok(v.nextR <= v.vw + 1 && v.capB <= v.vh + 1, `${vp.width}x${vp.height}: ${JSON.stringify(v)}`);
    assert.ok(await noHScroll(page), 'no sideways scroll');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('a small phone held sideways keeps the device width (it stays upright-sized, as the site asks of it)', async () => {
  const vp = { width: 667, height: 375, screen: { width: 375, height: 667 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
  const { ctx, page } = await openPage(browser, FIX, vp);
  await waitMode(page, 0, 'done');
  await settleVp(page);
  const v = await vpOf(page);
  assert.equal(v.w, 667, `667x375: layout width ${v.w}, meta "${v.meta}"`);
  await ctx.close();
});
