import { chromium } from '../../shared/test/helpers.mjs';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || '/tmp/claude-0/-home-user-kevinchen10/42703705-225b-5bd9-8796-dada6a0c3ad8/scratchpad';
const url = (t, f) => pathToFileURL(join(here, '../playground/playground.html')).href + `?front=frontpage&theme=${t}&frame=${f}`;
const browser = await chromium.launch();
try {
  for (const t of ['contents', 'constructions']) {
    for (const [f, w, hh] of [['laptop', 1280, 800], ['phone', 390, 844], ['board', 1280, 800]]) {
      const page = await browser.newPage({ viewport: { width: w, height: hh } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) errors.push(m.text()); });
      await page.goto(url(t, f));
      await page.waitForTimeout(7000);
      await page.screenshot({ path: `${out}/fp-${t}-${f}-top.png` });
      await page.screenshot({ path: `${out}/fp-${t}-${f}-full.png`, fullPage: true });
      const info = await page.evaluate(() => {
        const q = s => document.querySelector(s)?.getBoundingClientRect();
        const dev = document.getElementById('device');
        const pf = q('.fr-frontpage .pfoot'), lf = q('.fr-frontpage .lfoot');
        const btn = q('.fr-frontpage .play .btn'), cont = q('.fr-frontpage .learn .btn');
        return { hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth, devH: dev.scrollWidth > dev.clientWidth + 1,
          playBottom: pf && Math.round(pf.bottom), learnBottom: lf && Math.round(lf.bottom), btnH: btn && Math.round(btn.height), contH: cont && Math.round(cont.height), contTop: cont && Math.round(cont.top), btnTop: btn && Math.round(btn.top) };
      });
      console.log(t, f, 'errors', errors, info);
      if (t === 'contents' && f !== 'laptop') {
        await page.evaluate(() => { document.getElementById('device').scrollTop = 560; });
        await page.waitForTimeout(400);
        await page.screenshot({ path: `${out}/fp-${t}-${f}-mid.png` });
        await page.evaluate(() => { document.getElementById('device').scrollTop = 0; });
        await page.click('.fr-frontpage .hd .nav:last-of-type');
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `${out}/fp-${t}-${f}-scrolled.png` });
      }
      await page.close();
    }
  }
} finally { await browser.close(); }
