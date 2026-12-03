// Checks the "sequence" layout at every screen: node check-sequence.mjs <outdir> [frames...]
import path from 'node:path';
import { chromium } from '../../shared/test/helpers.mjs';
const [,, out = '/tmp/seq', ...only] = process.argv;
const pg = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../playground/playground.html');
const frames = only.length ? only : ['laptop', 'winlaptop', 'phone', 'board'];
const b = await chromium.launch();
const errs = [];
for (const f of frames) {
  const p = await b.newPage({ viewport: { width: 1700, height: 1200 } });
  p.on('pageerror', e => errs.push(`${f}: ${e.message}`));
  p.on('console', m => m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text()) && errs.push(`${f}: ${m.text()}`));
  await p.goto(`file://${pg}?layout=sequence&frame=${f}`);
  const dev = p.locator('#device');
  const scroll = async (tag) => {
    const s = await dev.evaluate(d => ({ sh: d.scrollHeight, ch: d.clientHeight, sw: d.scrollWidth, cw: d.clientWidth }));
    console.log(`${f} ${tag}: scrollH ${s.sh}/${s.ch} scrollW ${s.sw}/${s.cw}`);
    if (s.sw > s.cw) errs.push(`${f} ${tag}: horizontal scroll`);
    if (f !== 'phone' && s.sh > s.ch) errs.push(`${f} ${tag}: vertical scroll ${s.sh} > ${s.ch}`);
  };
  await p.waitForTimeout(4000);
  await dev.screenshot({ path: `${out}-${f}-home.png` }); await scroll('home');
  if (f === 'phone') await dev.screenshot({ path: `${out}-${f}-home-full.png` });
  // select a coming-soon course
  await p.locator('#device .sq-tk').nth(3).click();
  await p.waitForTimeout(1600);
  await dev.screenshot({ path: `${out}-${f}-home-soon.png` }); await scroll('home-soon');
  await p.locator('#device .sq-tk').nth(3).click(); // second click: toast + shake
  await p.locator('#device .sq-tk').nth(1).click();
  await p.waitForTimeout(1600);
  await p.locator('#device .sq-open').click();
  await p.waitForTimeout(500); await dev.screenshot({ path: `${out}-${f}-travel.png` });
  await p.waitForTimeout(3000);
  await dev.screenshot({ path: `${out}-${f}-course.png` }); await scroll('course');
  await p.locator('#device .sq-seg').nth(2).click();
  await p.waitForTimeout(1800);
  await p.locator('#device .sq-mode button[data-m=teach]').click();
  await p.waitForTimeout(1800);
  await dev.screenshot({ path: `${out}-${f}-course-ch2-teach.png` }); await scroll('course-ch2');
  await p.locator('#device .sq-mode button[data-m=learn]').click();
  await p.locator('#device .sq-seg').nth(1).click();
  await p.waitForTimeout(1800);
  await p.locator('#device .sq-lr').nth(2).click();
  await p.waitForTimeout(1300); await dev.screenshot({ path: `${out}-${f}-wipe.png` });
  await p.waitForTimeout(3500);
  await p.locator('#device .sq-back').click();
  await p.waitForTimeout(3500);
  await dev.screenshot({ path: `${out}-${f}-back-home.png` }); await scroll('back-home');
  await p.close();
}
await b.close();
console.log(errs.length ? errs.join('\n') : 'no errors');
