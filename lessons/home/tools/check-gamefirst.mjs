import { chromium } from '../../shared/test/helpers.mjs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || '/tmp/claude-0/-home-user-kevinchen10/42703705-225b-5bd9-8796-dada6a0c3ad8/scratchpad';
const url = (f, t) => pathToFileURL(join(here, '../playground/playground.html')).href + `?front=gamefirst&theme=${t}&frame=${f}`;
const browser = await chromium.launch();
try {
  for (const t of ['contents', 'constructions']) for (const [f, w, h] of [['laptop', 1280, 800], ['phone', 390, 844], ['board', 1280, 800]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_|frontpage|circles/.test(m.text())) errors.push(m.text()); });
    await page.goto(url(f, t));
    await page.waitForTimeout(7000);
    await page.screenshot({ path: `${out}/gf-${t}-${f}-top.png` });
    if (t === 'contents') await page.screenshot({ path: `${out}/gf-${t}-${f}-full.png`, fullPage: true });
    const hs = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    console.log(t, f, 'errors', errors, 'hscroll', hs);
    await page.close();
  }
} finally { await browser.close(); }
