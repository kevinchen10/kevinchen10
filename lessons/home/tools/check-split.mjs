// Checks the "split" layout on every screen, both views: node check-split.mjs <outdir> [frames...]
import path from 'node:path';
import { chromium } from '../../shared/test/helpers.mjs';
const [,, out = '/tmp/split', ...only] = process.argv;
const pg = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../playground/playground.html');
const frames = only.length ? only : ['laptop', 'winlaptop', 'phone', 'board'];
const b = await chromium.launch();
const errs = [];
const over = async (p, f, tag) => {
  const m = await p.evaluate(() => { const d = document.getElementById('device'); return { sh: d.scrollHeight, ch: d.clientHeight, sw: d.scrollWidth, cw: d.clientWidth }; });
  const line = `${f}/${tag}: scrollHeight ${m.sh} clientHeight ${m.ch} scrollWidth ${m.sw} clientWidth ${m.cw}`;
  console.log(line);
  if (m.sw > m.cw) errs.push(`${line}: horizontal overflow`);
  if (f !== 'phone' && m.sh > m.ch) errs.push(`${line}: vertical overflow`);
};
for (const f of frames) {
  const p = await b.newPage({ viewport: { width: 1700, height: 1200 } });
  p.on('pageerror', e => errs.push(`${f}: ${e.message}`));
  p.on('console', m => m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text()) && errs.push(`${f}: ${m.text()}`));
  await p.goto(`file://${pg}?layout=split&frame=${f}`);
  const dev = p.locator('#device');
  await p.waitForTimeout(1000); await dev.screenshot({ path: `${out}-${f}-home-early.png` });
  await p.waitForTimeout(3000);
  await dev.screenshot({ path: `${out}-${f}-home.png` });
  if (f === 'phone') {
    await p.evaluate(() => { document.getElementById('device').scrollTop = 9999; });
    await dev.screenshot({ path: `${out}-${f}-home-bottom.png` });
    await p.evaluate(() => { document.getElementById('device').scrollTop = 0; });
  }
  await over(p, f, 'home');
  await p.locator('#device .sp-row.is-soon').first().click();
  await p.waitForTimeout(500);
  await p.locator('#device [data-id=geometry] .sp-name').click();
  await p.waitForTimeout(450); await dev.screenshot({ path: `${out}-${f}-travel.png` });
  await p.waitForTimeout(3600);
  await dev.screenshot({ path: `${out}-${f}-course.png` });
  await over(p, f, 'course ch1');
  if (f === 'phone') {
    await p.evaluate(() => { document.getElementById('device').scrollTop = 9999; });
    await dev.screenshot({ path: `${out}-${f}-course-bottom.png` });
    await p.evaluate(() => { document.getElementById('device').scrollTop = 0; });
  }
  // chapter 2 via swap, teach mode, then the intro chapter
  await p.locator('#device .sp-ch[data-ch="2"]').click();
  await p.waitForTimeout(1900);
  await p.locator('#device [data-mode=teach]').click();
  await p.waitForTimeout(300);
  await dev.screenshot({ path: `${out}-${f}-course-ch2-teach.png` });
  await over(p, f, 'course ch2');
  await p.locator('#device .sp-ch[data-ch="0"]').click();
  await p.waitForTimeout(1900);
  await dev.screenshot({ path: `${out}-${f}-course-ch0.png` });
  await p.locator('#device .sp-ch[data-ch="3"]').click();
  await p.waitForTimeout(1900);
  await dev.screenshot({ path: `${out}-${f}-course-ch3.png` });
  await p.locator('#device [data-mode=learn]').click();
  await p.locator('#device .sp-ch[data-ch="1"]').click();
  await p.waitForTimeout(1900);
  // open a lesson (matrix), then back home
  await p.locator('#device .sp-tile.is-done').first().click();
  await p.waitForTimeout(900); await dev.screenshot({ path: `${out}-${f}-wipe.png` });
  await p.waitForTimeout(3500);
  await dev.screenshot({ path: `${out}-${f}-after-lesson.png` });
  await p.locator('#device [data-back]').click();
  await p.waitForTimeout(450); await dev.screenshot({ path: `${out}-${f}-back-travel.png` });
  await p.waitForTimeout(3500);
  await dev.screenshot({ path: `${out}-${f}-home-again.png` });
  await over(p, f, 'home again');
  await p.close();
}
await b.close();
console.log(errs.length ? errs.join('\n') : 'no errors');
