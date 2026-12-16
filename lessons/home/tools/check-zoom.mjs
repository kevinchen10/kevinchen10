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
  // the game card: two buttons side by side, "Try version 1" and "Try version 2", inside the card and the screen
  const card = await dev.evaluate(d => {
    const c = d.querySelector('.zm-game')?.getBoundingClientRect(), dr = d.getBoundingClientRect();
    const bs = [...d.querySelectorAll('.zm-game button')].map(b => { const r = b.getBoundingClientRect(); return { text: b.textContent.trim(), l: r.left, r: r.right, t: r.top, h: r.height }; });
    return { bs, cl: c?.left, cr: c?.right, dr: dr.right };
  });
  const [v1, v2] = card.bs;
  const sideBySide = card.bs.length === 2 && v1.text === 'Try version 1' && v2.text === 'Try version 2' && Math.abs(v1.t - v2.t) < 1 && v1.r <= v2.l && v1.l >= card.cl - 0.5 && v2.r <= Math.min(card.cr, card.dr) + 0.5 && v1.h >= 44 && v2.h >= 44;
  console.log(`${f} game card: ${card.bs.map(b => `"${b.text}" ${Math.round(b.l)}-${Math.round(b.r)}`).join(', ')}`);
  if (!sideBySide) errs.push(`${f}: the game card's two buttons are not "Try version 1" and "Try version 2" side by side inside the card (${JSON.stringify(card)})`);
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
  // back home: each game button wipes with the zero matrix and asks for its own version (the playground's toast says which)
  await zoomFrames('#device [data-crumb="0"]', '', false);
  for (const [i, want] of [[0, /, version 1$/], [1, /No\. \d+$/]]) {
    await p.locator('#device .zm-game button').nth(i).click();
    await p.waitForTimeout(700);
    const zeros = await dev.evaluate(d => d.querySelectorAll('svg[data-q-overlay]').length);
    await p.waitForTimeout(2600);
    const t = await p.textContent('#toast');
    if (!zeros || !want.test(t.trim())) errs.push(`${f}: "Try version ${i + 1}" (zero matrix ${zeros}, toast "${t}")`);
    await p.waitForTimeout(3500);
  }
  await p.close();
}
await b.close();
console.log(errs.length ? errs.join('\n') : 'no errors');
process.exitCode = errs.length ? 1 : 0;
