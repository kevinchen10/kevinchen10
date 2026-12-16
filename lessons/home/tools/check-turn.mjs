// Checks the turn card (home/site/turn.js) on the built site (dist/quantl, from build-site.mjs), served by
// python3 -m http.server: on an upright phone, Learn, its timeline and every lesson ask to be turned sideways.
//   node lessons/home/tools/check-turn.mjs [lesson|site ...]
// Prints an ok/FAIL line per check; exits 1 if any fails.
import path from 'node:path';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';
import { adsOn, stubGoogle } from './ads-stub.mjs';
import { startPuzzle, screen } from './daily-solve.mjs';

const parts = process.argv.slice(2).length ? process.argv.slice(2) : ['lesson', 'site'];
const REPO = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const DIST = path.join(REPO, 'dist/quantl');
const ADS_ON = adsOn(DIST);
const LESSON = 'learn/03-2-the-protractor-postulate/';

const port = await new Promise(res => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => res(p)); }); });
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1', '--directory', DIST], { stdio: 'ignore' });
const BASE = `http://127.0.0.1:${port}/`;
for (let i = 0; i < 50; i++) { try { await fetch(BASE); break; } catch (e) { await new Promise(r => setTimeout(r, 100)); } }

const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); console.log(`${cond ? '  ok  ' : '  FAIL'} ${msg}`); };
const browser = await chromium.launch();
const errors = [];
const UP = { width: 390, height: 844 }, SIDE = { width: 844, height: 390 };
const PHONE = { viewport: UP, screen: UP, isMobile: true, hasTouch: true };
const PHONE_SIDE = { viewport: SIDE, screen: UP, isMobile: true, hasTouch: true };
const LAPTOP = { viewport: { width: 1280, height: 640 } };
const SMALL = { viewport: { width: 375, height: 667 }, screen: { width: 375, height: 667 }, isMobile: true, hasTouch: true };
async function open(opts, url, init) {
  const ctx = await browser.newContext(opts);
  if (ADS_ON) await stubGoogle(ctx);
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${url}: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`${url}: ${m.text()}`); });
  if (init) await page.addInitScript(init);
  await page.goto(BASE + url);
  await page.waitForTimeout(900);
  return { ctx, page };
}
const card = page => page.evaluate(() => {
  const c = document.getElementById('qt-card'); if (!c) return { shown: false, state: 'none', dir: '', angle: NaN, cap: '', text: '' };
  const r = c.getBoundingClientRect();
  return { shown: r.width > 0 && r.height > 0 && getComputedStyle(c).display !== 'none', state: c.dataset.state, dir: c.dataset.dir, angle: +c.dataset.angle,
    cap: (document.getElementById('qt-cap') || {}).textContent || '', text: c.textContent };
});
const shown = async page => !!(await card(page))?.shown;
// a reading from the motion sensor: the phone turned `deg` in the plane of its screen (positive: counter-clockwise),
// held upright (beta 90 - tilt back), so that atan2(-cos(beta) sin(gamma), sin(beta)) = deg
const tilt = (page, deg) => page.evaluate(d => {
  // with beta = 90 - d and gamma = -90 (or +90 for a clockwise turn): -cos(beta) sin(gamma) = sin(d) and sin(beta) = cos(d)
  const a = Math.abs(d), beta = 90 - a, gamma = d >= 0 ? -90 : 90;
  window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta, gamma }));
}, deg);

/* ------------------------------------------------------------------ lessons */
if (parts.includes('lesson')) {
  console.log('lessons');
  {
    const { ctx, page } = await open(PHONE, LESSON + '?mode=learn');
    const c = await card(page);
    ok(c?.shown && c.state === 'swing', `lesson upright phone: card shows (state ${c?.state})`);
    ok(c && /Turn your phone sideways\./.test(c.cap), `lesson upright phone, no sensor: caption "${c?.cap}"`);
    ok(c && /Can.t turn\? Keep it upright/.test(c.text) && /‹ QuantL home/.test(c.text), 'the card has the keep-upright and home links');
    const href = await page.evaluate(() => document.getElementById('qt-home')?.href);
    ok(href === BASE || href === BASE + '#/', `home link goes to the site root (${href})`);
    ok(!/NaN/.test(c?.text || 'NaN'), 'no NaN on the card');
    // the sensor
    await tilt(page, 30); await page.waitForTimeout(150);
    let s = await card(page);
    ok(s.state === 'follow' && Math.abs(s.angle - 30) <= 2 && s.dir === 'ccw', `sensor follows: ${s.state} ${s.angle}° ${s.dir}`);
    ok(/the protractor measures it/.test(s.cap), `caption with the sensor: "${s.cap}"`);
    await tilt(page, -40); await page.waitForTimeout(150);
    s = await card(page);
    ok(s.state === 'follow' && Math.abs(s.angle - 40) <= 2 && s.dir === 'cw', `the other way mirrors: ${s.state} ${s.angle}° ${s.dir}`);
    await page.evaluate(() => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: null, beta: null, gamma: null })));
    await page.waitForTimeout(150);
    s = await card(page);
    ok(!/NaN/.test(s.text) && Math.abs(s.angle - 40) <= 2, `a reading with no numbers is ignored (${s.angle}°)`);
    for (let i = 0; i < 9; i++) { await tilt(page, 88); await page.waitForTimeout(200); }
    s = await card(page);
    ok(s.state === 'hint' && /Rotation lock on\? Switch it off, or keep it upright\./.test(s.cap), `rotation-lock hint after 1.6 s at 88°: ${s.state} "${s.cap}"`);
    await ctx.close();
  }
  {
    // a phone lying flat (on a desk, or held over a face in bed) has no turn in the plane of its screen to read: its readings
    // swing wildly from small tilts, so they are ignored, and the card keeps its swing and never claims rotation lock
    const { ctx, page } = await open(PHONE, LESSON + '?mode=learn');
    for (let i = 0; i < 12; i++) {
      const [beta, gamma] = [[1, 3], [2, -4], [0.5, 0.5], [-3, 6]][i % 4];
      await page.evaluate(([b, g]) => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta: b, gamma: g })), [beta, gamma]);
      await page.waitForTimeout(200);
    }
    const s = await card(page);
    ok(s.state === 'swing' && /Turn your phone sideways\./.test(s.cap), `phone lying flat: readings ignored, the card swings (${s.state} "${s.cap}")`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE_SIDE, LESSON + '?mode=learn');
    ok(!(await shown(page)), 'lesson sideways phone: no card');
    // the lesson's place survives the card coming and going
    for (let i = 0; i < 3; i++) { await page.evaluate(() => document.getElementById('next').click()); await page.waitForTimeout(1500); }
    const before = await page.evaluate(() => ({ beat: document.body.dataset.beat, mode: document.body.dataset.mode }));
    await page.setViewportSize(UP); await page.waitForTimeout(700);
    ok(await shown(page), 'turned upright mid-lesson: card shows');
    await page.setViewportSize(SIDE); await page.waitForTimeout(1200);
    const after = await page.evaluate(() => ({ beat: document.body.dataset.beat, mode: document.body.dataset.mode }));
    ok(!(await shown(page)) && before.beat === after.beat && before.mode === after.mode, `turned back: no card, same beat (${before.beat}/${before.mode} → ${after.beat}/${after.mode})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(LAPTOP, LESSON + '?mode=learn');
    ok(!(await shown(page)), 'lesson laptop: no card');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(SMALL, LESSON + '?mode=learn');
    ok(!(await shown(page)), 'small phone (667 px long side): no card');
    await ctx.close();
  }
  for (const url of [LESSON + 'guide.html', 'play/', 'play/v1/', 'play/privacy.html']) {
    const { ctx, page } = await open(PHONE, url);
    const loads = await page.evaluate(() => [...document.scripts].some(s => /turn\.js/.test(s.src)));
    ok(!(await shown(page)) && !loads, `${url} upright phone: no card, no turn.js`);
    await ctx.close();
  }
  {
    // the daily puzzle is played upright: no card while it is played either (with the game ads on, the game is in the shell's frame)
    const { ctx, page } = await open(PHONE, 'play/');
    const f = page.frames().find(x => /\/play\/game\.html$/.test(x.url())) || page.mainFrame();
    const started = await startPuzzle(f).then(() => true, () => false);
    const loads = await f.evaluate(() => [...document.scripts].some(s => /turn\.js/.test(s.src)) || !!document.getElementById('qt-card'));
    ok(started && await screen(f) === 'play' && !(await shown(page)) && !loads, `play/ upright phone, the puzzle in play: no card (started ${started}, turn code ${loads})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, LESSON + '?mode=learn');
    await page.click('#qt-upright', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(400);
    ok(!(await shown(page)), 'keep upright hides the card');
    ok(await page.evaluate(() => localStorage.getItem('quantl-keep-upright')) === '1', 'and remembers it');
    await page.reload(); await page.waitForTimeout(900);
    ok(!(await shown(page)), 'still hidden after a reload');
    await page.setViewportSize(SIDE); await page.waitForTimeout(500);
    await page.setViewportSize(UP); await page.waitForTimeout(700);
    ok(await shown(page) && await page.evaluate(() => localStorage.getItem('quantl-keep-upright')) === null, 'turning sideways once clears it: the card is back upright');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, LESSON + '?mode=learn', () => {
      const no = () => { throw new Error('storage blocked'); };
      Storage.prototype.getItem = no; Storage.prototype.setItem = no; Storage.prototype.removeItem = no;
    });
    const n = errors.length;
    await page.click('#qt-upright', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(400);
    ok(!(await shown(page)) && errors.slice(n).every(e => !/turn|storage blocked/i.test(e)), 'storage that throws: keep upright still hides the card, no errors from it');
    await ctx.close();
  }
  {
    const { ctx, page } = await open({ ...PHONE, reducedMotion: 'reduce' }, LESSON + '?mode=learn');
    const c = await card(page);
    ok(c?.shown && c.state === 'still' && c.angle === 90, `reduced motion: a still card at 90° (${c?.state} ${c?.angle})`);
    await ctx.close();
  }
}

/* ------------------------------------------------------------------ the home app */
if (parts.includes('site')) {
  console.log('site');
  const route = page => page.evaluate(() => location.hash || '#');
  {
    const { ctx, page } = await open(PHONE, '');
    ok(!(await shown(page)), 'site home upright: no card');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, '#/learn/geometry');
    ok(await shown(page), 'site #/learn/geometry upright: card shows');
    await page.setViewportSize(SIDE); await page.waitForTimeout(600);
    ok(!(await shown(page)), 'site #/learn/geometry sideways: no card');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, '');
    await page.click('.zm-learn'); await page.waitForTimeout(400);
    await page.setViewportSize(SIDE); await page.waitForTimeout(1200);
    await page.setViewportSize(UP); await page.waitForTimeout(600);
    ok(await shown(page), 'upright on Learn after a turn: card shows');
    await page.goBack(); await page.waitForTimeout(1500);
    ok(!(await shown(page)) && (await route(page)) === '#', `back to home removes the card (${await route(page)})`);
    await ctx.close();
  }
  // the game card's buttons, upright: no turn scene, the zero matrix, then the game (each version is played upright)
  for (const [i, path] of [[0, 'play/v1/'], [1, 'play/']]) {
    const { ctx, page } = await open(PHONE, '');
    await page.locator('.zm-game .zm-play').nth(i).click(); await page.waitForTimeout(500);
    const mid = await page.evaluate(() => document.querySelectorAll('#stage > svg[data-q-overlay]').length);
    const cardMid = await shown(page);
    await page.waitForURL(u => new URL(u).pathname.endsWith('/' + path), { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1500);
    ok(mid === 1 && !cardMid && new URL(page.url()).pathname.endsWith('/' + path) && !(await shown(page)),
      `"Try version ${i + 1}" upright: the zero matrix, no card, then ${path} (${page.url()})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, '');
    await page.click('.zm-learn'); await page.waitForTimeout(500);
    ok(await shown(page) && (await route(page)) === '#', 'Learn tap upright: the scene plays over home, still on home');
    await page.setViewportSize(SIDE);
    await page.waitForTimeout(900);
    ok((await route(page)) === '#/learn' && !(await shown(page)), `turned: Learn, no card (${await route(page)})`);
    ok(await page.evaluate(() => !!document.getElementById('qt-land')), 'the landing protractor is on Learn');
    await page.waitForTimeout(3000);
    ok(await page.evaluate(() => !document.getElementById('qt-land')), 'and gone 3 s later');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, '');
    const len0 = await page.evaluate(() => history.length);
    await page.evaluate(() => { const b = document.querySelector('.zm-learn'); b.click(); setTimeout(() => b.click(), 60); });
    await page.waitForTimeout(500);
    ok(await page.evaluate(() => document.querySelectorAll('#qt-card').length) === 1, 'double tap: one scene');
    await page.setViewportSize(SIDE); await page.waitForTimeout(1500);
    ok((await page.evaluate(() => history.length)) - len0 === 1 && (await route(page)) === '#/learn', 'double tap: one history entry for #/learn');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, '');
    await page.click('.zm-learn'); await page.waitForTimeout(400);
    await page.click('#qt-upright', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(2500);
    ok((await route(page)) === '#/learn' && !(await shown(page)), `keep upright from the scene: upright Learn (${await route(page)})`);
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, '');
    await page.click('.zm-learn'); await page.waitForTimeout(400);
    await page.click('#qt-home', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(600);
    ok((await route(page)) === '#' && !(await shown(page)), 'home link from the scene: back on home, no card');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE, '');
    await page.click('.zm-learn'); await page.waitForTimeout(400);
    await page.setViewportSize(SIDE); await page.waitForTimeout(500);
    await page.setViewportSize(UP); await page.waitForTimeout(500);
    ok(await page.evaluate(() => !document.getElementById('qt-land')) && await shown(page), 'turning back during the landing: protractor gone, card shows');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(PHONE_SIDE, '');
    await page.click('.zm-learn'); await page.waitForTimeout(2500);
    ok(!(await shown(page)) && (await route(page)) === '#/learn', 'Learn tap sideways: no card, the usual move to Learn');
    await ctx.close();
  }
  {
    const { ctx, page } = await open(LAPTOP, '');
    await page.click('.zm-learn'); await page.waitForTimeout(2500);
    ok(!(await shown(page)) && (await route(page)) === '#/learn', 'laptop: Learn tap unchanged, no card');
    await ctx.close();
  }
}

ok(errors.length === 0, `no page errors${errors.length ? ':\n        ' + errors.join('\n        ') : ''}`);
await browser.close();
server.kill();
console.log(fails.length ? `\n${fails.length} FAILED` : '\nall turn checks passed');
process.exit(fails.length ? 1 : 0);
