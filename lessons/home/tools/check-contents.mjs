import { chromium } from '../../shared/test/helpers.mjs';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || '/tmp/claude-0/-home-user-kevinchen10/42703705-225b-5bd9-8796-dada6a0c3ad8/scratchpad';
const url = (f) => pathToFileURL(join(here, '../playground/playground.html')).href + '?theme=contents&frame=' + f;
const browser = await chromium.launch();
try {
  const runs = [['laptop', 1280, 800], ['phone', 390, 844], ['board', 1280, 800]];
  for (const [f, w, hh] of runs) {
    const page = await browser.newPage({ viewport: { width: w, height: hh } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(url(f));
    await page.waitForTimeout(3200);
    await page.screenshot({ path: `${out}/contents-${f}-top.png` });
    await page.screenshot({ path: `${out}/contents-${f}-full.png`, fullPage: true });
    const hs = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    // jump to chapter 2, teach mode
    await page.click('.th-contents .jump button:nth-of-type(3)');
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `${out}/contents-${f}-ch2.png` });
    await page.evaluate(() => document.querySelector('.th-contents .modes button:last-child').click());
    await page.waitForTimeout(100);
    await page.screenshot({ path: `${out}/contents-${f}-ch2-teach.png` });
    const ov = await page.evaluate(() => [...document.querySelectorAll('.th-contents .entry')].filter(e => e.scrollWidth > e.clientWidth + 1).length);
    console.log(f, 'errors', errors, 'hscroll', hs, 'overflowEntries', ov);
    await page.close();
  }
} finally { await browser.close(); }
