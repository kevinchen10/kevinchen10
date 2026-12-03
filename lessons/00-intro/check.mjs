// Walk every beat of the lesson in both modes at four viewports, the way a learner would:
// guesses by real taps, explores by real drags of the house, Continue by real clicks.
// A last pass drives the whole lesson in teaching mode with Page Down only (a presentation clicker).
// Usage: node check.mjs [--vp=phone,laptop125] [--mode=learn,teach] [--no-shots] [--no-keys]
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, VIEWPORTS, noHScroll } from '../shared/test/helpers.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
const vps = arg('vp', Object.keys(VIEWPORTS).join(',')).split(',');
const modes = arg('mode', 'learn,teach').split(',');
const shots = !process.argv.includes('--no-shots');
const keysPass = !process.argv.includes('--no-keys');

execFileSync('node', [join(root, '..', 'shared', 'build.mjs'), root], { stdio: 'inherit' });
const browser = await chromium.launch();

// where a learner taps for each guess beat, in kilometers on the island
const TAPS = { 'where-circles': [2.3, 3.2], 'spotter-guess': [4.5, 3], 'surfer-guess': [4.5, 3], 'your-turn': [0.4, 0.25] };
// the guesses a learner who gets it wrong makes: a circle guess far from C, a spotter guess near corner B, the beach middle on "your turn"
const WRONG_TAPS = { 'where-circles': [0.5, 2.5], 'spotter-guess': [11.5, 0.3], 'surfer-guess': [1, 0.5], 'your-turn': [6, 0.3] };
const ISLAND = [[0, 0], [12, 0], [6, 6 * Math.sqrt(3)]]; // the island's corners, in kilometers
const PINS = [[3, 2], [8.5, 1.5], [6, 7]];

const state = (page) => page.evaluate(() => document.body.dataset.mode);
const beatNo = (page) => page.evaluate(() => +document.body.dataset.beat);
const locked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const nextState = (page) => page.evaluate(() => document.getElementById('next').dataset.state);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 25000 });
const linesOf = (page, sel) => page.evaluate((s) => {
  const el = document.querySelector(s), c = el && el.querySelector('.cap');
  if (!c) return 0;
  return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight));
}, sel);
// the text box must lie inside the viewport and, while the island is on screen, must not cover it
const misplaced = (page, sel, island) => page.evaluate(([s, isl]) => {
  const el = document.querySelector(s), c = el && el.querySelector('.cap');
  if (!c || !c.textContent.trim()) return '';
  const r = c.getBoundingClientRect();
  if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) return 'outside the screen';
  if (isl) {
    const pts = isl.map((q) => window.scene.cam.toScreen(q));
    const x0 = Math.min(...pts.map((q) => q[0])), x1 = Math.max(...pts.map((q) => q[0]));
    const y0 = Math.min(...pts.map((q) => q[1])), y1 = Math.max(...pts.map((q) => q[1]));
    if (r.left < x1 && r.right > x0 && r.top < y1 && r.bottom > y0) return 'covers the island';
  }
  return '';
}, [sel, island ? ISLAND : null]);
const textOf = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
async function tapWorld(page, p, touch) {
  const [x, y] = await page.evaluate((q) => window.scene.cam.toScreen(q), p);
  if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
}
// a real click (or finger tap) in the middle of the Continue zone
async function clickNext(page, touch) {
  const r = await page.evaluate(() => { const b = document.getElementById('next').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
  if (touch) await page.touchscreen.tap(r[0], r[1]); else await page.mouse.click(r[0], r[1]);
}
async function dragHouse(page, to) {
  const from = await page.evaluate(() => { const e = document.querySelector('#stage [aria-label="Drag the house"]'); const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
  const [tx, ty] = await page.evaluate((q) => window.scene.cam.toScreen(q), to);
  await page.mouse.move(from[0], from[1]);
  await page.mouse.down();
  await page.mouse.move((from[0] + tx) / 2, (from[1] + ty) / 2, { steps: 4 });
  await page.mouse.move(tx, ty, { steps: 4 });
  await page.mouse.up();
}

// One full walk. `keys` drives Continue with Page Down only (and checks it never skips a locked beat).
async function walk({ mode, name, keys, wrong }) {
  const vp = VIEWPORTS[name], phone = !!vp.isMobile;
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const problems = [], errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(pathToFileURL(join(root, 'index.html')).href + `?mode=${mode}`);
  await page.waitForFunction(() => window.player && window.LESSON);
  const touch = !!vp.hasTouch;
  const taps = wrong ? WRONG_TAPS : TAPS;
  let shotOn = !wrong; // a wrong-guess walk only photographs the guess beats
  const dir = join(root, 'shots', mode, name);
  if (shots && !keys) mkdirSync(dir, { recursive: true });
  const shot = (tag) => (shots && !keys && shotOn ? page.screenshot({ path: join(dir, `${tag}${wrong ? '-wrong' : ''}.png`) }) : null);
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const advance = async (i) => {
    if (keys) await page.keyboard.press('PageDown'); else await clickNext(page, touch);
    if (i + 1 < n) await page.waitForFunction((b) => +document.body.dataset.beat === b, i + 1, { timeout: 5000 });
  };
  const checkText = async (tag, what, onIsland) => {
    const sub = await linesOf(page, '#caption'), dirn = await linesOf(page, '#direction');
    if (mode === 'learn') {
      if (sub > (phone ? 3 : 2)) problems.push(`${tag} ${what}: subtitle is ${sub} lines`);
      if (dirn) problems.push(`${tag} ${what}: direction line shown in learning mode`);
      const bad = await misplaced(page, '#caption', onIsland);
      if (bad) problems.push(`${tag} ${what}: subtitle ${bad}`);
    } else {
      if (dirn > (phone ? 2 : 1)) problems.push(`${tag} ${what}: direction is ${dirn} lines`);
      if (sub || (await textOf(page, '#caption'))) problems.push(`${tag} ${what}: subtitle shown in teaching mode`);
      const bad = await misplaced(page, '#direction', onIsland);
      if (bad) problems.push(`${tag} ${what}: direction ${bad}`);
    }
    if (!(await noHScroll(page))) problems.push(`${tag} ${what}: horizontal scroll`);
  };
  const islandAt = await page.evaluate(() => window.LESSON.beats.findIndex((b) => b.id === 'island'));
  for (let i = 0; i < n; i++) {
    shotOn = !wrong;
    const onIsland = i >= islandAt;
    await page.waitForFunction((b) => +document.body.dataset.beat === b, i, { timeout: 5000 });
    const id = await page.evaluate(() => document.body.dataset.beatId);
    const tag = `${String(i + 1).padStart(2, '0')}-${id}`; // numbered like the teacher's guide
    await settle(page);
    let m = await state(page);
    if (m === 'asking') {
      shotOn = true;
      if (!(await locked(page))) problems.push(`${tag}: Continue not locked before a guess`);
      await page.waitForTimeout(700);
      await checkText(tag, 'question', onIsland);
      await shot(`${tag}-ask`);
      if (keys) { await page.keyboard.press('PageDown'); await page.waitForTimeout(150); if ((await beatNo(page)) !== i) problems.push(`${tag}: Page Down skipped an unanswered guess`); }
      if (!taps[id]) { problems.push(`${tag}: no tap defined for this guess`); break; }
      await tapWorld(page, taps[id], touch);
      await page.waitForTimeout(150);
      if (await locked(page)) problems.push(`${tag}: Continue still locked after tapping a guess`);
      if ((await nextState(page)) !== 'check') problems.push(`${tag}: next zone does not read "check" after a tap`);
      await shot(`${tag}-guess`);
      if (keys) await page.keyboard.press('PageDown'); else await clickNext(page, touch);
      await page.waitForFunction(() => document.body.dataset.mode !== 'asking', null, { timeout: 5000 });
      await settle(page);
    } else if (m === 'exploring') {
      if (!(await locked(page))) problems.push(`${tag}: Continue not locked while exploring`);
      await page.waitForTimeout(500);
      if (!/pins 0 of 3/.test(await page.evaluate(() => document.body.innerText))) problems.push(`${tag}: "pins 0 of 3" not on screen`);
      await checkText(tag, 'explore', onIsland);
      shotOn = !wrong;
      await shot(`${tag}-explore`);
      if (keys) { await page.keyboard.press('PageDown'); await page.waitForTimeout(150); if ((await beatNo(page)) !== i) problems.push(`${tag}: Page Down skipped the explore`); }
      for (let k = 0; k < PINS.length; k++) {
        await dragHouse(page, PINS[k]);
        await page.waitForTimeout(250); // enough for the lock checks; the caption is still fading in
        const isLast = k === PINS.length - 1;
        if ((await locked(page)) !== !isLast) problems.push(`${tag}: after ${k + 1} pin(s) Continue should be ${isLast ? 'open' : 'locked'}`);
        const screenText = await page.evaluate(() => document.body.innerText);
        if (!new RegExp(`pins ${k + 1} of 3`).test(screenText)) problems.push(`${tag}: "pins ${k + 1} of 3" not on screen`);
        const sayText = await textOf(page, mode === 'learn' ? '#caption' : '#direction');
        if (isLast && !/continue|arrow|next/i.test(sayText + ' ' + (await textOf(page, '#direction')))) problems.push(`${tag}: nothing says you can continue`);
        await checkText(tag, `pin ${k + 1}`, onIsland);
        if (k === 0) { await page.waitForTimeout(950); await shot(`${tag}-pin1`); }
      }
      await page.waitForTimeout(950);
      await shot(`${tag}-ready`);
      if (i === n - 1) break;
      await advance(i); // leaving an explore moves straight on to the next beat
      continue;
    }
    await page.waitForTimeout(900);
    await checkText(tag, 'done', onIsland);
    await shot(tag);
    if (i < n - 1) await advance(i);
  }
  for (const e of errors) problems.push(`page error: ${e}`);
  await ctx.close();
  return { problems, n };
}

let failures = 0;
const report = (label, r) => {
  console.log(`${label}: ${r.problems.length ? 'FAIL' : 'ok'} (${r.n} beats)`);
  for (const p of r.problems) console.log('  - ' + p);
  failures += r.problems.length;
};
for (const mode of modes) for (const name of vps) {
  try { report(`${mode} ${name}`, await walk({ mode, name, keys: false })); }
  catch (e) { failures++; console.log(`${mode} ${name}: FAIL\n  - ${e.message.split('\n')[0]}`); }
}
if (modes.includes('learn')) for (const name of vps) {
  try { report(`learn ${name} (wrong guesses)`, await walk({ mode: 'learn', name, keys: false, wrong: true })); }
  catch (e) { failures++; console.log(`learn ${name} (wrong guesses): FAIL\n  - ${e.message.split('\n')[0]}`); }
}
if (keysPass) for (const name of vps) {
  try { report(`teach mode by Page Down ${name}`, await walk({ mode: 'teach', name, keys: true })); }
  catch (e) { failures++; console.log(`teach mode by Page Down ${name}: FAIL\n  - ${e.message.split('\n')[0]}`); }
}
await browser.close();
process.exit(failures ? 1 : 0);
