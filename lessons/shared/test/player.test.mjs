import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, VIEWPORTS, openPage, buildFixture } from './helpers.mjs';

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

test('continue advances', async () => {
  const { ctx, page, errors } = await openPage(browser, FIX, VIEWPORTS.laptop150, clearStore);
  await waitMode(page, 0, 'done');
  await clickNext(page);
  await page.waitForFunction(() => +document.body.dataset.beat === 1);
  assert.equal((await state(page)).beat, 1);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('guess locks until a draft exists, then reads Check', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150, clearStore);
  await toGuess(page);
  assert.deepEqual(await nextBtn(page), { disabled: true, text: '' });
  await setDraft(page, 1);
  assert.deepEqual(await nextBtn(page), { disabled: false, text: 'check' });
  await clickNext(page);
  await waitMode(page, 1, 'done');
  assert.equal((await nextBtn(page)).text, '');
  assert.equal(await page.evaluate(() => document.getElementById('caption').textContent.includes('revealed 1')), true);
  await ctx.close();
});

test('fast clicks stop at guess', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150, clearStore);
  await page.waitForFunction(() => document.body.dataset.mode === 'running');
  for (let k = 0; k < 5; k++) await clickNext(page);
  await waitMode(page, 1, 'asking');
  assert.equal((await nextBtn(page)).disabled, true);
  await ctx.close();
});

test('back clears guess', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150, clearStore);
  await toGuess(page);
  await setDraft(page, 1);
  await clickNext(page);
  await waitMode(page, 1, 'done');
  await clickNext(page);
  await waitMode(page, 2, 'done');
  await page.evaluate(() => document.getElementById('back').click());
  await waitMode(page, 1, 'asking');
  assert.equal(await page.evaluate(() => window.__fixtureWidget.draft), undefined);
  assert.equal((await nextBtn(page)).disabled, true);
  await ctx.close();
});

test('resize keeps guess', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150, clearStore);
  await toGuess(page);
  await setDraft(page, 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  await waitMode(page, 1, 'asking');
  assert.equal(await page.evaluate(() => window.__fixtureWidget.draft), 1);
  assert.deepEqual(await nextBtn(page), { disabled: false, text: 'check' });
  await ctx.close();
});

test('storage blocked: starts at beat 1 with no errors', async () => {
  const block = () => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  };
  const { ctx, page, errors } = await openPage(browser, FIX, VIEWPORTS.phone, block);
  await waitMode(page, 0, 'done');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('resume offers to pick up where you left off', async () => {
  // each test gets a fresh browser context, so storage starts empty without clearing it
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop125);
  await toGuess(page);
  await setDraft(page, 1);
  await clickNext(page);
  await waitMode(page, 1, 'done');
  await clickNext(page);
  await waitMode(page, 2, 'done');
  await page.reload();
  await page.waitForSelector('.resume button[data-act="resume"]');
  // both choices are key buttons: a black face and a base under it
  const keys = await page.evaluate(() => [...document.querySelectorAll('.resume button')].map((b) => [b.classList.contains('k'), !!b.querySelector('.kf .face .fr'), !!b.querySelector('.kf .base'), getComputedStyle(b.querySelector('.fr')).fill, b.querySelector('.base').getAttribute('d') || '']));
  for (const k of keys) { assert.deepEqual(k.slice(0, 4), [true, true, true, 'rgb(0, 0, 0)']); assert.match(k[4], /^M/); }
  await page.click('.resume button[data-act="resume"]');
  await waitMode(page, 2, 'done');
  assert.equal(await page.locator('.resume').count(), 0);
  await ctx.close();
});

test('arrow keys: right continues, left goes back', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150, clearStore);
  await waitMode(page, 0, 'done');
  await page.keyboard.press('ArrowRight');
  await waitMode(page, 1, 'asking');
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction(() => +document.body.dataset.beat === 0);
  await ctx.close();
});

async function toPathBeat(page) {
  await page.waitForFunction(() => window.player && document.body.dataset.mode);
  await page.evaluate(() => { window.player.goTo(3); }); // don't await: the beat waits for a guess
  await waitMode(page, 3, 'asking');
}

test('drag clamps: dragging past the end and releasing outside the window gives the path length', async () => {
  const { ctx, page, errors } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await toPathBeat(page);
  const h = await page.locator('[role="slider"]').boundingBox();
  const x = h.x + h.width / 2, y = h.y + h.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 300, y + 10, { steps: 5 });
  await page.mouse.move(1400, y + 400, { steps: 5 });
  await page.mouse.up();
  assert.equal(await page.evaluate(() => window.__pm.draft), 100);
  await page.mouse.move(x, y, { steps: 3 });
  assert.equal(await page.evaluate(() => window.__pm.draft), 100, 'no drag after release');
  assert.equal((await nextBtn(page)).disabled, false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('arrow keys move a focused marker one step at a time', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await toPathBeat(page);
  await page.evaluate(() => window.__pm.setDraft(10));
  await page.focus('[role="slider"]');
  for (let k = 0; k < 3; k++) await page.keyboard.press('ArrowRight');
  assert.equal(await page.evaluate(() => window.__pm.draft), 13);
  assert.equal(+await page.evaluate(() => document.body.dataset.beat), 3, 'arrow keys did not navigate');
  await ctx.close();
});

test('tapping the path moves the marker there', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.phone);
  await toPathBeat(page);
  const p = await page.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); const s = window.scene.cam.toScreen([80, 0]); return [r.left + s[0], r.top + s[1]]; });
  await page.mouse.click(p[0], p[1]);
  const v = await page.evaluate(() => window.__pm.draft);
  assert.ok(Math.abs(v - 80) < 1.5, `tap set ${v}`);
  await ctx.close();
});

test('widgets have geometry as soon as they are added (no frame where they cannot be hit)', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.phone);
  await page.waitForFunction(() => window.scene && window.W);
  const attrs = await page.evaluate(() => {
    const w = W.pathMarker(window.scene, [[0, 0], [100, 0]], { start: 10 });
    const out = { d: w.mobs[0].el.getAttribute('d'), cx: w.mobs[3].el.getAttribute('cx') };
    w.destroy();
    return out;
  });
  assert.ok(attrs.d && attrs.d.length > 4, `track has a path right away (${attrs.d})`);
  assert.ok(attrs.cx !== null, 'handle has a position right away');
  await ctx.close();
});

// ---------------------------------------------------------------- final-review fixes
test('a caption that changes length mid-beat does not rebuild the stage', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop125);
  await page.waitForFunction(() => document.body.dataset.mode === 'running');
  await page.evaluate(() => window.player.showSay('a very long caption '.repeat(30), undefined, true));
  await page.waitForTimeout(400);
  await page.evaluate(() => window.player.showSay('short', undefined, true));
  await page.waitForTimeout(300);
  // the 1.5 s draw-on must still be playing; a rebuild would have snapped it to its end
  assert.deepEqual(await state(page), { beat: 0, mode: 'running' });
  await ctx.close();
});

test('revealed widgets stay locked after the beat is rebuilt', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await toPathBeat(page);
  await page.evaluate(() => window.__pm.setDraft(70));
  await clickNext(page);
  await waitMode(page, 3, 'done');
  await page.evaluate(() => { window.player.goTo(5); });
  await waitMode(page, 5, 'done');
  assert.equal(await page.evaluate(() => window.__pm.locked), true);
  await ctx.close();
});

test('resume restores the guesses the learner committed', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop125);
  await toGuess(page);
  await setDraft(page, 1);
  await clickNext(page);
  await waitMode(page, 1, 'done');
  await clickNext(page);
  await waitMode(page, 2, 'done');
  await page.reload();
  await page.waitForSelector('.resume button[data-act="resume"]');
  // both choices are key buttons: a black face and a base under it
  const keys = await page.evaluate(() => [...document.querySelectorAll('.resume button')].map((b) => [b.classList.contains('k'), !!b.querySelector('.kf .face .fr'), !!b.querySelector('.kf .base'), getComputedStyle(b.querySelector('.fr')).fill, b.querySelector('.base').getAttribute('d') || '']));
  for (const k of keys) { assert.deepEqual(k.slice(0, 4), [true, true, true, 'rgb(0, 0, 0)']); assert.match(k[4], /^M/); }
  await page.click('.resume button[data-act="resume"]');
  await waitMode(page, 2, 'done');
  assert.equal(await page.evaluate(() => window.player.state.two && window.player.state.two.guess), 1);
  await ctx.close();
});

test('angle marker clamps to the nearer bound instead of wrapping', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await page.waitForFunction(() => window.player && document.body.dataset.mode);
  await page.evaluate(() => { window.player.goTo(4); });
  await waitMode(page, 4, 'asking');
  const h = await page.locator('[aria-label="Your guess: drag to set the angle"]').boundingBox();
  const toPx = (deg, r) => page.evaluate(([d, rr]) => { const rc = document.getElementById('stage').getBoundingClientRect(); const s = window.scene.cam.toScreen([rr * Math.cos(d * Math.PI / 180), rr * Math.sin(d * Math.PI / 180)]); return [rc.left + s[0], rc.top + s[1]]; }, [deg, r]);
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
  await page.mouse.down();
  const a = await toPx(5, 30); await page.mouse.move(a[0], a[1], { steps: 4 });
  const b = await toPx(-5, 30); await page.mouse.move(b[0], b[1], { steps: 4 });
  await page.mouse.move(1500, 900, { steps: 4 });
  await page.mouse.up();
  assert.equal(await page.evaluate(() => window.__am.draft), 120);
  await ctx.close();
});

test('a double-click on Continue advances one beat and lets it play', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await toGuess(page);
  await setDraft(page, 1);
  await clickNext(page);
  await waitMode(page, 1, 'done');
  await page.dblclick('#next');
  await page.waitForTimeout(150);
  assert.deepEqual(await state(page), { beat: 2, mode: 'running' });
  await ctx.close();
});

test('arrow keys still navigate after clicking Continue with the mouse', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  await page.click('#next');
  await waitMode(page, 1, 'asking');
  await setDraft(page, 1);
  await page.click('#next');
  await waitMode(page, 1, 'done');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => +document.body.dataset.beat === 2);
  await ctx.close();
});

