// node check-circles.mjs <outdir> : screenshots the 'circles' front (laptop, phone, board) with two Learn themes
import { chromium } from '../../shared/test/helpers.mjs';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] || '.';
const only = process.argv[3];
const url = (f, t) => pathToFileURL(join(here, '../playground/playground.html')).href + `?front=circles&theme=${t}&frame=${f}`;
const browser = await chromium.launch();
try {
  for (const t of ['contents', 'constructions']) for (const [f, w, h] of [['laptop', 1280, 800], ['phone', 390, 844], ['board', 1280, 800]]) {
    if (only && only !== f) continue;
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_/.test(m.text())) errors.push(m.text()); });
    await page.goto(url(f, t));
    await page.waitForTimeout(7000);
    await page.screenshot({ path: `${out}/circles-${t}-${f}.png`, fullPage: f === 'laptop' });
    if (f !== 'laptop') await page.evaluate(() => { const d = document.getElementById('device'); window.scrollTo(0, d.getBoundingClientRect().top + scrollY - 4); }); await page.waitForTimeout(300); await page.screenshot({ path: `${out}/circles-${t}-${f}-top.png` });
    if (f !== 'laptop') { await page.evaluate(() => { document.getElementById('device').scrollTop = 150; }); await page.waitForTimeout(300); await page.screenshot({ path: `${out}/circles-${t}-${f}-scrolled.png` }); await page.evaluate(() => { document.getElementById('device').scrollTop = 0; }); }
    const info = await page.evaluate(() => {
      const hs = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const dev = document.getElementById('device');
      const dh = dev.scrollWidth > dev.clientWidth + 1;
      // content boxes must sit inside their own circle and outside the other
      const fig = document.querySelector('.fr-circles .fr-fig').getBoundingClientRect();
      const sc = fig.width / document.querySelector('.fr-circles .fr-fig').offsetWidth;
      const rc = (c) => { const b = c.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2 }; };
      const P = rc(document.querySelector('.ring.p')), L = rc(document.querySelector('.ring.l'));
      const bad = [];
      for (const [cls, own, other] of [['.fr-p', P, L], ['.fr-l', L, P]]) {
        document.querySelectorAll(`.fr-circles ${cls} > *, .fr-circles ${cls} .fr-rg, .fr-circles ${cls} a, .fr-circles ${cls} .fr-row > *`).forEach(n => {
          const b = n.getBoundingClientRect(); if (!b.width) return;
          const pts = [[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]];
          for (const [x, y] of pts) {
            const di = Math.hypot(x - own.x, y - own.y), dd = Math.hypot(x - other.x, y - other.y);
            if (di > own.r - 4 || dd < other.r + 4) { bad.push(`${cls} ${n.className || n.tagName} ${n.textContent.slice(0, 16)} corner(${Math.round(x)},${Math.round(y)}) in=${Math.round(own.r - di)} out=${Math.round(dd - other.r)}`); break; }
          }
        });
      }
      const small = [...document.querySelectorAll('.fr-circles .fr-btn, .fr-circles .fr-links a, .fr-circles .fr-hd a')].map(a => { const b = a.getBoundingClientRect(); return Math.round(Math.min(b.width, b.height) / sc); });
      return { hs, dh, bad, minTarget: Math.min(...small), sc };
    });
    console.log(t, f, 'errors', errors, info);
    await page.close();
  }
} finally { await browser.close(); }
