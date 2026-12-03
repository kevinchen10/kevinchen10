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

// Chrome behaviours added after review: phones, focus and keys, first screen, teaching-mode scale.
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);

// ---------------------------------------------------------------- review fixes
const rect = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, sel);
const overlap = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
const LONG = 'Tap the best place for the donkey to stand so that it is the same distance from each pile.';

test('phones: a two-line direction never runs under the mode label', async () => {
  for (const vp of [VIEWPORTS.phone, VIEWPORTS.phone360]) {
    const { ctx, page } = await openPage(browser, FIX_T, vp);
    await waitMode(page, 0, 'done');
    await page.evaluate((t) => { document.getElementById('direction').textContent = t; }, LONG);
    const d = await rect(page, '#direction'), l = await rect(page, '#mode-label');
    assert.ok(d.b - d.t > 40, 'the direction wraps to two lines');
    assert.equal(overlap(d, l), false, `direction ${JSON.stringify(d)} vs label ${JSON.stringify(l)} at ${vp.width}`);
    await ctx.close();
  }
});

test('space continues after clicking the back zone', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await toGuess(page);
  await setDraft(page, 1);
  await page.keyboard.press('Space');
  await waitMode(page, 1, 'done');
  await page.mouse.click(1280 - 30, 300);
  await page.waitForFunction(() => +document.body.dataset.beat === 2);
  await page.mouse.click(30, 300);
  await waitMode(page, 1, 'asking');
  await setDraft(page, 1);
  await page.keyboard.press('Space');
  await waitMode(page, 1, 'done'); // it continued; it did not go back to beat 0
  await ctx.close();
});

test('space continues after clicking the mode label, and the mode stays', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  await page.click('#mode-label');
  await page.waitForFunction(() => document.body.dataset.lessonMode === 'teach' && document.body.dataset.mode === 'done');
  await page.keyboard.press('Space');
  await waitMode(page, 1, 'asking');
  assert.equal(await page.evaluate(() => document.body.dataset.lessonMode), 'teach');
  await ctx.close();
});

test('a keyboard user can still press the focused zone with Enter', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop150);
  await waitMode(page, 0, 'done');
  await page.evaluate(() => document.getElementById('mode-label').focus());
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.body.dataset.lessonMode === 'teach');
  await ctx.close();
});

test('phones: the subtitle band spans nearly the full width', async () => {
  for (const vp of [VIEWPORTS.phone, VIEWPORTS.phone360]) {
    const { ctx, page } = await openPage(browser, FIX, vp);
    await waitMode(page, 0, 'done');
    await page.evaluate((t) => { document.getElementById('caption').textContent = t + ' ' + t; }, LONG);
    const c = await rect(page, '#caption');
    assert.ok(c.l <= 10 && vp.width - c.r <= 10, `caption ${c.l}..${c.r} at ${vp.width}`);
    // a tap on the subtitle band over the next zone still reaches the zone
    const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y).closest('button').id, [vp.width - 10, c.t + 8]);
    assert.equal(hit, 'next');
    await ctx.close();
  }
});

test('the resume prompt sits below a two-line direction on a phone', async () => {
  const { ctx, page } = await openPage(browser, FIX_T, VIEWPORTS.phone, () => { try { localStorage.setItem('lesson-v1:fixture-lesson', JSON.stringify({ i: 2, guesses: {} })); } catch (e) {} });
  await page.waitForSelector('.resume');
  const r = await rect(page, '.resume');
  const dirBottom = await page.evaluate(() => { const d = document.getElementById('direction'); const cs = getComputedStyle(d); return parseFloat(cs.top) + 2 * parseFloat(cs.lineHeight); });
  assert.ok(r.t >= dirBottom, `resume top ${r.t} vs two-line direction bottom ${dirBottom}`);
  await ctx.close();
});

test('chooser: the zones are not tabbable, a mode button has focus, and Enter picks it', async () => {
  const { ctx, page } = await openPage(browser, FIX_Q, VIEWPORTS.laptop150);
  await page.waitForFunction(() => document.activeElement && document.activeElement.dataset && document.activeElement.dataset.mode);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.mode), 'teach');
  const seen = new Set();
  for (let k = 0; k < 6; k++) { await page.keyboard.press('Tab'); seen.add(await page.evaluate(() => document.activeElement.id || document.activeElement.dataset.mode || document.activeElement.tagName)); }
  for (const id of ['back', 'next', 'mode-label']) assert.equal(seen.has(id), false, `${id} must not take focus on the first screen`);
  await page.evaluate(() => document.querySelector('#chooser button[data-mode="learn"]').focus());
  await page.keyboard.press('Enter');
  await waitMode(page, 0, 'done');
  assert.equal(await page.evaluate(() => document.body.dataset.lessonMode), 'learn');
  assert.equal(await page.evaluate(() => document.getElementById('next').inert), false, 'zones work once the lesson starts');
  await ctx.close();
});

test('chooser: the last-used mode has focus, and Page Down picks the focused one', async () => {
  const { ctx, page } = await openPage(browser, FIX_Q, VIEWPORTS.laptop150, () => { try { localStorage.setItem('lesson-mode', 'learn'); } catch (e) {} });
  await page.waitForFunction(() => document.activeElement && document.activeElement.dataset && document.activeElement.dataset.mode);
  assert.equal(await page.evaluate(() => document.activeElement.dataset.mode), 'learn');
  await page.keyboard.press('PageDown');
  await waitMode(page, 0, 'done');
  assert.equal(await page.evaluate(() => document.body.dataset.lessonMode), 'learn');
  await ctx.close();
});

test('?mode= never flashes the first screen before boot', async () => {
  const { ctx, page } = await openPage(browser, FIX_T, VIEWPORTS.laptop150, () => {
    document.addEventListener('DOMContentLoaded', () => { window.__chooserAtParse = getComputedStyle(document.getElementById('chooser')).display; });
  });
  await waitMode(page, 0, 'done');
  assert.equal(await page.evaluate(() => window.__chooserAtParse), 'none');
  await ctx.close();
});

test('teach mode scales glyphs by 1.25 as well', async () => {
  const scale = async (file) => {
    const { ctx, page } = await openPage(browser, file, VIEWPORTS.laptop150);
    await waitMode(page, 0, 'done');
    const s = await page.evaluate(() => { const m = window.__glyph.el.getAttribute('transform').match(/scale\(([-\d.]+)/); return parseFloat(m[1]); });
    await ctx.close();
    return s;
  };
  const a = await scale(FIX), b = await scale(FIX_T);
  assert.ok(Math.abs(b / a - 1.25) < 0.01, `glyph scale ${a} -> ${b}`);
});

test('learning mode keeps figures below the mode label', async () => {
  const { ctx, page } = await openPage(browser, FIX, VIEWPORTS.laptop125);
  await waitMode(page, 0, 'done');
  const top = await page.evaluate(() => Math.min(window.scene.cam.toScreen([0, 0])[1], window.scene.cam.toScreen([100, 60])[1]));
  const l = await rect(page, '#mode-label');
  assert.ok(top >= l.b - 4, `figure top ${top} vs label bottom ${l.b}`);
  await ctx.close();
});

test('with no words given, say() shows the beat\'s guide text', async () => {
  for (const [file, want] of [[FIX, 'learn after'], [FIX_T, 'teach after']]) {
    const { ctx, page } = await openPage(browser, file, VIEWPORTS.laptop150);
    await waitMode(page, 0, 'done');
    await page.evaluate(() => { player.goTo(5); });
    await waitMode(page, 5, 'done');
    assert.equal(await text(page, file === FIX ? '#caption' : '#direction'), want);
    await ctx.close();
  }
});

test('the fixture guess box is placed below the direction line in teaching mode', async () => {
  const { ctx, page } = await openPage(browser, FIX_T, VIEWPORTS.laptop150);
  await toGuess(page);
  const box = await page.evaluate(() => window.__fixtureWidget.mobs[0].el.getBoundingClientRect().top);
  const d = await rect(page, '#direction');
  assert.ok(box >= d.b, `box top ${box} vs direction bottom ${d.b}`);
  await ctx.close();
});

test('teaching mode enlarges the check word under the chevron', async () => {
  const fs = async (file) => {
    const { ctx, page } = await openPage(browser, file, VIEWPORTS.laptop150);
    await waitMode(page, 0, 'done');
    const s = await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('#next .check')).fontSize));
    await ctx.close();
    return s;
  };
  assert.equal(await fs(FIX), 15);
  assert.equal(await fs(FIX_T), 18);
});
