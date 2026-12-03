// Browser check for the 'constructions' home theme: screenshots + overlap / clipping / scroll checks.
import { chromium } from '../../shared/test/helpers.mjs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
const here = path.dirname(new URL(import.meta.url).pathname);
const out = process.argv[2] || path.join(here, '../playground/shots-constructions');
fs.mkdirSync(out, { recursive: true });
const url = (f) => pathToFileURL(path.join(here, '../playground/playground.html')).href + `?theme=constructions&frame=${f}`;
const cases = [
  ['laptop', 1280, 800, 'laptop'], ['phone', 390, 844, 'phone'], ['board', 1700, 1000, 'board'],
  ['w360', 360, 800, 'phone'], ['w700', 760, 900, 'laptop'], ['w900', 1000, 900, 'laptop'],
];
const browser = await chromium.launch();
try {
  for (const teach of [false, true]) for (const [name, w, h, frame] of cases) {
    if (teach && !['laptop', 'phone', 'board'].includes(name)) continue;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await page.addInitScript((t) => { try { localStorage.setItem('lesson-mode', t ? 'teach' : 'learn'); } catch (e) {} }, teach);
    await page.goto(url(frame));
    await page.waitForSelector('.th-constructions svg');
    await page.waitForTimeout(500);
    const res = await page.evaluate(() => {
      const issues = [];
      const dev = document.getElementById('device');
      const root = document.querySelector('.th-constructions');
      const dr = dev.getBoundingClientRect();
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) issues.push('page h-scroll');
      if (dev.scrollWidth > dev.clientWidth + 1) issues.push(`device h-scroll ${dev.scrollWidth}>${dev.clientWidth}`);
      document.querySelectorAll('.th-constructions svg').forEach((svg, si) => {
        const sr = svg.getBoundingClientRect();
        const texts = [...svg.querySelectorAll('text')].map((t) => ({ t, b: t.getBBox(), s: t.textContent.slice(0, 24) }));
        for (const o of texts) {
          const fs = parseFloat(getComputedStyle(o.t).fontSize);
          if (fs < 13.99) issues.push(`svg${si} small font ${fs} "${o.s}"`);
          const r = o.t.getBoundingClientRect();
          if (r.left < dr.left - 1 || r.right > dr.right + 1) issues.push(`svg${si} text clipped "${o.s}"`);
        }
        const inset = 1.5;
        for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i].b, b = texts[j].b;
          if (a.x + a.width - inset > b.x && b.x + b.width - inset > a.x && a.y + a.height - inset * 3 > b.y && b.y + b.height - inset * 3 > a.y)
            issues.push(`svg${si} text overlap "${texts[i].s}" / "${texts[j].s}"`);
        }
        const geoms = [...svg.querySelectorAll('path,rect,circle')].filter((g) => !g.matches('.hit,.rayhit,.tint,.dotb,.badge,[fill="#fff"],[fill="#aaa"]') && g.getTotalLength);
        for (const o of texts) {
          const bx = { x: o.b.x + 1, y: o.b.y + o.b.height * 0.2, r: o.b.x + o.b.width - 1, b: o.b.y + o.b.height * 0.8 };
          for (const g of geoms) {
            if (g.closest('text')) continue;
            let len = 0; try { len = g.getTotalLength(); } catch (e) { continue; }
            let hitp = false;
            for (let d = 0; d <= len && !hitp; d += 3) { const p = g.getPointAtLength(d); if (p.x > bx.x && p.x < bx.r && p.y > bx.y && p.y < bx.b) hitp = true; }
            if (hitp) { issues.push(`svg${si} stroke through text "${o.s}" (${g.getAttribute('class')})`); break; }
          }
        }
      });
      const board = innerWidth >= 1500;
      const need = board ? 56 : 44;
      document.querySelectorAll('.th-constructions a.part,.th-constructions a.gd').forEach((a) => {
        const h = a.querySelector('.hit,.rayhit');
        if (!h) return;
        const r = h.getBoundingClientRect();
        const sc = dr.width / dev.offsetWidth;
        if (h.classList.contains('rayhit')) return;
        if (r.height / sc < need - 1 && !a.classList.contains('gd')) issues.push(`target small ${Math.round(r.width)}x${Math.round(r.height)} ${a.dataset.dir}`);
        if (a.classList.contains('gd') && r.height / sc < need - 1) issues.push(`guide target small ${Math.round(r.height)}`);
      });
      return { issues: [...new Set(issues)], W: root.clientWidth };
    });
    const tag = `${name}${teach ? '-teach' : ''}`;
    // full device screenshot (scroll area expanded)
    await page.evaluate(() => { const d = document.getElementById('device'); d.style.height = 'auto'; d.style.overflow = 'visible'; const b = document.querySelector('.boardwrap'); if (b) { b.style.height = 'auto'; } });
    await page.screenshot({ path: path.join(out, `${tag}.png`), fullPage: true });
    console.log(tag, 'W=' + res.W, errs.length ? 'ERRORS ' + errs.join('|') : 'no errors', res.issues.length ? '\n  ' + res.issues.join('\n  ') : 'ok');
    await ctx.close();
  }
} finally { await browser.close(); }
