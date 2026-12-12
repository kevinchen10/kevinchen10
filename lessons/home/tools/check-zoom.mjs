// Checks the "zoom" layout at every screen, with mid-zoom frames: node check-zoom.mjs <outprefix> [frames...]
import path from 'node:path';
import { chromium } from '../../shared/test/helpers.mjs';
const [,, out = '/tmp/zm', ...only] = process.argv;
const pg = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../playground/playground.html');
const frames = only.length ? only : ['laptop', 'winlaptop', 'phone', 'phoneside', 'phonesidemini', 'board'];
// short frames (a phone held sideways): the course and chapter views may scroll down, as on an upright phone
const SHORT = new Set(['phone', 'phoneside', 'phonesidemini']);
const b = await chromium.launch();
const errs = [];
for (const f of frames) {
  const p = await b.newPage({ viewport: { width: 1700, height: 1200 } });
  p.on('pageerror', e => errs.push(`${f}: ${e.message}`));
  p.on('console', m => m.type() === 'error' && !/ERR_FILE_NOT_FOUND/.test(m.text()) && errs.push(`${f}: ${m.text()}`));
  await p.goto(`file://${pg}?layout=zoom&frame=${f}`);
  const dev = p.locator('#device');
  const shot = name => dev.screenshot({ path: `${out}-${f}-${name}.png` });
  const scroll = async (tag, phoneToo = false) => {
    const s = await dev.evaluate(d => ({ sh: d.scrollHeight, ch: d.clientHeight, sw: d.scrollWidth, cw: d.clientWidth }));
    console.log(`${f} ${tag}: scrollH ${s.sh}/${s.ch} scrollW ${s.sw}/${s.cw}`);
    if (s.sw > s.cw) errs.push(`${f} ${tag}: horizontal scroll`);
    if ((!SHORT.has(f) || phoneToo) && s.sh > s.ch) errs.push(`${f} ${tag}: vertical scroll ${s.sh} > ${s.ch}`);
  };
  // click, then grab frames about 0.3, 0.6 and 0.9 s in
  const zoomFrames = async (sel, name, mid = true) => {
    const t0 = Date.now();
    await p.locator(sel).first().click();
    if (mid) for (const t of [300, 600, 900]) {
      const w = t - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w);
      const ts = Date.now() - t0; await shot(`${name}-${t}`); console.log(`  ${name} frame ${t}: taken ${ts}-${Date.now() - t0} ms`);
    }
    await p.waitForTimeout(3200);
  };
  await p.waitForTimeout(4000);
  await shot('1-home'); await scroll('home', true);
  await zoomFrames('#device .zm-learn', 'z1-home-learn');
  await shot('2-learn'); await scroll('learn', true);
  await p.locator('#device [data-zoom-key="precalculus"] .zm-tg').click();
  await p.waitForTimeout(1500);
  await shot('2b-learn-soon');
  await zoomFrames('#device [data-zoom-key="geometry"] .zm-tg', 'z2-learn-course');
  await shot('3-course'); await scroll('course');
  await zoomFrames('#device [data-zoom-key="ch-1"] .zm-tg', 'z3-course-chapter');
  await shot('4-chapter'); await scroll('chapter');
  await p.locator('#device .zm-mode button[data-m=teach]').click();
  await p.locator('#device .zm-pt.lsn:not(.off)').nth(6).locator('.zm-tg').click();
  await p.waitForTimeout(1800);
  await shot('4b-chapter-teach'); await scroll('chapter-teach');
  await p.locator('#device .zm-mode button[data-m=learn]').click();
  await zoomFrames('#device [data-crumb="1"]', 'z4-chapter-course');
  await shot('5-course-back');
  await zoomFrames('#device [data-crumb="0"]', 'z5-course-learn');
  await shot('6-learn-back');
  await zoomFrames('#device [data-crumb="0"]', 'z6-learn-home');
  await shot('7-home-back'); await scroll('home-back', true);
  // chapter 2, a lesson wipe, chapter -> learn directly
  await zoomFrames('#device .zm-learn', '', false);
  await zoomFrames('#device [data-zoom-key="geometry"] .zm-tg', '', false);
  await zoomFrames('#device [data-zoom-key="ch-2"] .zm-tg', '', false);
  await shot('8-chapter2'); await scroll('chapter2');
  await p.locator('#device .zm-ol').click();
  await p.waitForTimeout(1200); await shot('8b-wipe');
  await p.waitForTimeout(5000);
  await zoomFrames('#device [data-crumb="0"]', '', false);
  await shot('9-chapter-learn'); await scroll('chapter-learn', true);
  await p.close();
}
await b.close();
console.log(errs.length ? errs.join('\n') : 'no errors');
