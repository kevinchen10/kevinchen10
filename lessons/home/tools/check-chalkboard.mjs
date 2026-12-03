// Screenshots the 'chalkboard' playground layout on every screen, both views.
// Usage (from lessons/home/playground): node ../tools/check-chalkboard.mjs <outdir> [frames]
import { chromium } from '../../shared/test/helpers.mjs';
const [,, out = '/tmp/cb', only = 'laptop,winlaptop,phone,board'] = process.argv;
const SIZES = { laptop: [1280, 640], winlaptop: [1093, 530], phone: [390, 760], board: [1600, 900] };
const b = await chromium.launch();
const errs = [];
try {
  for (const frame of only.split(',')) {
    const [w, h] = SIZES[frame];
    const ctx = await b.newContext({ viewport: { width: w + 200, height: h + 300 } });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(`${frame}: ${e.message}`));
    p.on('console', m => { if (m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text())) errs.push(`${frame}: ${m.text()}`); });
    await p.goto(`file://${process.cwd()}/playground.html?layout=chalkboard&frame=${frame}`);
    const dev = p.locator('#device');
    const metrics = async (tag) => {
      const m = await p.evaluate(() => { const d = document.getElementById('device'); return { sh: d.scrollHeight, ch: d.clientHeight, sw: d.scrollWidth, cw: d.clientWidth, scale: d.style.transform }; });
      m.clip = await p.evaluate(() => [...document.querySelectorAll('#device .cb-pn, #device .cb-row, #device .cb-list, #device .cb-tab')].filter(e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).map(e => e.className + ':' + (e.dataset.id || e.dataset.dir || e.dataset.ch || '')));
      if (m.clip.length) console.log(`${frame} ${tag}: clipped ${m.clip.join(', ')}`);
      const bad = (frame !== 'phone' && m.sh > m.ch) || m.sw > m.cw;
      console.log(`${frame} ${tag}: scroll ${m.sh}/${m.ch} x ${m.sw}/${m.cw} ${m.scale}${bad ? '  <-- OVERFLOW' : ''}`);
    };
    await p.waitForTimeout(1000); await dev.screenshot({ path: `${out}-${frame}-home-mid.png` });
    await p.waitForTimeout(3000); await dev.screenshot({ path: `${out}-${frame}-home.png` });
    await metrics('home');
    if (frame === 'phone') await dev.screenshot({ path: `${out}-${frame}-home-full.png` }).catch(() => {});
    await p.locator('#device .cb-pn[data-id=geometry]').click();
    await p.waitForTimeout(600); await dev.screenshot({ path: `${out}-${frame}-travel.png` });
    await p.waitForTimeout(3000); await dev.screenshot({ path: `${out}-${frame}-course.png` });
    await metrics('course ch1');
    await p.locator('#device .cb-tab[data-ch="3"]').click();
    await p.waitForTimeout(2200); await dev.screenshot({ path: `${out}-${frame}-ch3.png` });
    await metrics('course ch3');
    await p.locator('#device .cb-tab[data-ch="1"]').click();
    await p.waitForTimeout(2200);
    await p.locator('#device .cb-mode [data-mode=teach]').click();
    await p.waitForTimeout(2200); await dev.screenshot({ path: `${out}-${frame}-teach.png` });
    await metrics('course teach');
    await p.locator('#device .cb-mode [data-mode=learn]').click();
    await p.waitForTimeout(2000);
    await p.locator('#device .cb-row:not(.coming)').nth(1).click();
    await p.waitForTimeout(1500); await dev.screenshot({ path: `${out}-${frame}-wipe.png` });
    await p.waitForTimeout(3000);
    await p.locator('#device .cb-back').click();
    await p.waitForTimeout(3500); await dev.screenshot({ path: `${out}-${frame}-back.png` });
    await ctx.close();
  }
} finally { await b.close(); }
console.log(errs.join('\n') || 'no errors');
