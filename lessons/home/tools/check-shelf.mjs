// Screenshots the 'shelf' playground theme. Usage: node check-shelf.mjs <outdir>
import { chromium, root } from '../../shared/test/helpers.mjs';
import { pathToFileURL } from 'node:url';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || '.';
const url = (f) => pathToFileURL(join(here, '../playground/playground.html')).href + `?theme=shelf&frame=${f}`;
const browser = await chromium.launch();
const errors = [];
try {
  for (const [f, w, h] of [['laptop', 1280, 800], ['phone', 390, 844], ['board', 1280, 800]]) {
    for (const mode of ['learn', 'teach']) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      page.on('pageerror', e => errors.push(f + ': ' + e.message));
      page.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|Failed to load resource/.test(m.text())) errors.push(f + ': ' + m.text()); });
      await page.addInitScript((m) => { try { localStorage.setItem('lesson-mode', m); } catch (e) {} }, mode);
      await page.goto(url(f));
      await page.waitForTimeout(3200);
      const sx = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (sx > 0) errors.push(`${f}: page scrolls sideways by ${sx}`);
      await page.screenshot({ path: join(out, `shelf-${f}-${mode}.png`), fullPage: true });
      await ctx.close();
    }
  }
} finally { await browser.close(); }
console.log(errors.length ? errors.join('\n') : 'no errors');
