import { chromium } from '../../shared/test/helpers.mjs';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const pg = pathToFileURL(join(here, '../playground/playground.html')).href;
const out = process.argv[2] || '.';
const browser = await chromium.launch();
try {
  for (const [frame, w, h] of [['laptop', 1280, 800], ['phone', 390, 844], ['board', 1280, 800]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: frame === 'phone' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    await page.goto(`${pg}?theme=timeline&frame=${frame}`);
    await page.waitForTimeout(6500);
    await page.screenshot({ path: `${out}/timeline-${frame}.png`, fullPage: false });
    if (frame !== 'phone') {
      await page.hover('.th-timeline .seg >> nth=11');
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${out}/timeline-${frame}-hover.png`, fullPage: false });
      await page.focus('.th-timeline .seg[aria-current]');
      await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${out}/timeline-${frame}-key.png`, fullPage: false });
      await page.click('.th-timeline .seg >> nth=20');
      await page.waitForTimeout(800);
      await page.screenshot({ path: `${out}/timeline-${frame}-coming.png`, fullPage: false });
    } else {
      await page.tap('.th-timeline .seg >> nth=12');
      await page.waitForTimeout(800);
      await page.evaluate(() => document.querySelector('.th-timeline .row.sel').scrollIntoView());
      await page.screenshot({ path: `${out}/timeline-phone-tap.png` });
    }
    const hs = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    const seg = await page.evaluate(() => { const r = document.querySelector('.th-timeline .seg').getBoundingClientRect(); return [r.width, r.height]; });
    console.log(frame, 'errors', errors, 'hscroll', hs, 'seg', seg);
    await ctx.close();
  }
} finally { await browser.close(); }
