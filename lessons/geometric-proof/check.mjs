// Walk every beat of the lesson at each viewport, make each guess, and check the page.
// Usage: node check.mjs [--vp=phone,laptop125] [--from=0] [--until=99] [--no-shots]
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, root, VIEWPORTS, openPage, noHScroll } from './test/helpers.mjs';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith(`--${k}=`)); return a ? a.split('=')[1] : d; };
const vps = arg('vp', Object.keys(VIEWPORTS).join(',')).split(',');
const from = +arg('from', 0), until = +arg('until', 999);
const shots = !process.argv.includes('--no-shots');

execFileSync('node', [join(root, 'build.mjs')], { stdio: 'inherit' });
const browser = await chromium.launch();
let failures = 0;
const captionLines = (page) => page.evaluate(() => {
  const c = document.querySelector('#caption .cap'); if (!c) return 0;
  const lh = parseFloat(getComputedStyle(document.getElementById('caption')).lineHeight);
  return Math.round(c.getBoundingClientRect().height / lh);
});
const mode = (page) => page.evaluate(() => document.body.dataset.mode);
const settle = async (page) => {
  for (let k = 0; k < 200; k++) {
    const m = await mode(page);
    if (m === 'done' || m === 'asking' || m === 'exploring') return m;
    if (m === 'running') await page.evaluate(() => document.getElementById('next').click());
    await page.waitForTimeout(40);
  }
  throw new Error('beat never settled');
};
for (const name of vps) {
  const vp = VIEWPORTS[name];
  const { ctx, page, errors } = await openPage(browser, 'index.html', vp, () => { try { localStorage.clear(); } catch (e) {} });
  const dir = join(root, 'shots', name);
  mkdirSync(dir, { recursive: true });
  await page.waitForFunction(() => window.player && window.LESSON);
  const n = await page.evaluate(() => window.LESSON.length);
  const problems = [];
  if (from > 0) await page.evaluate((i) => { window.player.goTo(i); }, from);
  for (let i = from; i < Math.min(n, until + 1); i++) {
    await page.waitForFunction((b) => +document.body.dataset.beat === b, i);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    const tag = `${String(i).padStart(2, '0')}-${id}`;
    let m = await settle(page);
    if (m === 'asking') {
      const dis = await page.evaluate(() => document.getElementById('next').disabled);
      if (!dis) problems.push(`${tag}: Continue not locked before a guess`);
      await page.waitForTimeout(700);
      const askLines = await captionLines(page);
      if (askLines > 3) problems.push(`${tag} (question): caption is ${askLines} lines`);
      if (shots) await page.screenshot({ path: join(dir, `${tag}-ask.png`) });
      await page.evaluate((b) => { const g = window.player.gate; g.widget.setDraft(window.LESSON[b].testDraft); }, i);
      await page.evaluate(() => document.getElementById('next').click());
      m = await settle(page);
    }
    if (m === 'exploring') {
      const dis = await page.evaluate(() => document.getElementById('next').disabled);
      if (!dis) problems.push(`${tag}: Continue not locked while exploring`);
      await page.waitForTimeout(500);
      if (shots) await page.screenshot({ path: join(dir, `${tag}-explore.png`) });
      await page.evaluate(() => window.player.gate.spec.autoComplete());
      await page.evaluate(() => document.getElementById('next').click());
      m = await settle(page);
    }
    await page.waitForTimeout(900);
    const lines = await captionLines(page);
    if (lines > 3) problems.push(`${tag}: caption is ${lines} lines`);
    if (!(await noHScroll(page))) problems.push(`${tag}: horizontal scroll`);
    if (shots) await page.screenshot({ path: join(dir, `${tag}.png`) });
    if (i < n - 1 && i < until) await page.evaluate(() => document.getElementById('next').click());
  }
  for (const e of errors) problems.push(`page error: ${e}`);
  console.log(`${name}: ${problems.length ? 'FAIL' : 'ok'} (${Math.min(n, until + 1) - from} beats)`);
  for (const p of problems) console.log('  - ' + p);
  failures += problems.length;
  await ctx.close();
}
await browser.close();
process.exit(failures ? 1 : 0);
