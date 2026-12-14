// Checks one lesson's summary end to end. Usage: node lessons/shared/summary-check.mjs lessons/<dir> [--no-build]
//   1. builds the lesson (unless --no-build)
//   2. the data fits the lesson (QSummary.validate in the page: beat ids, order, steps, colors, guesses)
//   3. every choice question the lesson asks has a guesses entry, and every option key it names is in the lesson's source
//   4. every part card has a thumbnail
//   5. the words: no banned text, no UK spelling
//   6. in Learn and Teach, on a phone, a phone held sideways and a laptop: it opens at the end, plays its intro, shows no
//      console errors, and no two buttons overlap and nothing scrolls sideways, at the top, middle and bottom
// Screenshots of each go to <dir>/shots/summary/ (not committed) for a person to look at. Exit 1 on any problem.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { chromium, VIEWPORTS, noHScroll } from './test/helpers.mjs';
import { BANNED, ukSpellings } from './lint.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), dir = resolve(args.find((a) => !a.startsWith('--')) || '');
const problems = [], note = (m) => problems.push(m);
if (!existsSync(join(dir, 'src/summary.js'))) { console.error(`summary-check: ${dir}/src/summary.js is missing`); process.exit(1); }
if (!args.includes('--no-build')) execFileSync('node', [join(here, 'build.mjs'), dir], { stdio: 'pipe' });

// the data, read without a browser, for the word and source checks
const ctx = { window: {} }; ctx.window.window = ctx.window;
vm.runInNewContext(readFileSync(join(dir, 'src/summary.js'), 'utf8'), ctx);
const d = ctx.window.LESSON_SUMMARY || {};
const src = readdirSync(join(dir, 'src')).filter((f) => f.endsWith('.js') && !f.startsWith('summary')).map((f) => readFileSync(join(dir, 'src', f), 'utf8')).join('\n');
for (const g of d.guesses || []) for (const k of Object.keys(g.opts || {})) if (!src.includes(`'${k}'`) && !src.includes(`"${k}"`) && !src.includes(`\`${k}\``)) note(`guesses: option key "${k}" of "${g.beat}" is not in the lesson's source`);
const words = [d.key, ...(d.keep || []), ...(d.parts || []).map((p) => p.title), ...(d.strip || []).flatMap((s) => [s.value, s.label]), ...(d.guesses || []).flatMap((g) => [g.q, ...Object.values(g.opts || {})]), d.hero && d.hero.svg].filter(Boolean).map((s) => String(s).replace(/<[^>]+>/g, ' '));
for (const w of words) {
  const m = w.match(BANNED); if (m) note(`banned text "${m[0]}" in "${w.slice(0, 80)}"`);
  for (const f of ukSpellings(w)) note(`UK spelling "${f.word}" (US: ${f.us})`);
  if (/I have to confess/i.test(w)) note('"I have to confess" belongs in the lesson, not the summary');
}

const url = pathToFileURL(join(dir, 'index.html')).href;
const out = join(dir, 'shots/summary'); mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const SIZES = { phone: VIEWPORTS.phone, phoneSide: VIEWPORTS.phoneSideBar, laptop125: VIEWPORTS.laptop125, laptop150: VIEWPORTS.laptop150 };
let first = true, checkAsks = false;
for (const [name, vp] of Object.entries(SIZES)) for (const mode of ['learn', 'teach']) {
  const c = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, ...(vp.screen ? { screen: vp.screen } : {}) });
  const page = await c.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(`${url}?mode=${mode}`);
  const where = `${name} ${mode}`;
  try { await page.waitForFunction(() => window.player && 'summary' in window.player, null, { timeout: 15000 }); } catch (e) { note(`${where}: the lesson did not start`); await c.close(); continue; }
  if (!(await page.evaluate(() => !!window.player.summary))) { note(`${where}: the summary did not mount (see the console error: ${errors.join(' | ').slice(0, 400)})`); await c.close(); break; }
  if (first) {
    first = false;
    const info = await page.evaluate(() => ({ thumbs: Object.keys(window.LESSON_SUMMARY_THUMBS || {}) }));
    for (const p of d.parts || []) if (!info.thumbs.includes(p.beat)) note(`thumbnail missing for part "${p.title}" (${p.beat}): run node lessons/shared/summary-thumbs.mjs`);
    // which beats ask a choice: the beats whose ask() answers with a key (a string) as the lesson replays to the end
    await page.evaluate(() => {
      const p = window.player, mk = p.makeCtx.bind(p); window.__choiceAsks = new Set();
      p.makeCtx = (j, ...rest) => {
        const ctx = mk(j, ...rest), ask = ctx.ask;
        ctx.ask = (w, o = {}) => { const v = Promise.resolve(ask.call(ctx, w, o)); v.then((x) => { if (typeof x === 'string' || typeof o.default === 'string') window.__choiceAsks.add(p.beats[j].id); }, () => {}); return v; };
        return ctx;
      };
    });
    checkAsks = true;
  }
  // play to the end with the right answer for every guess, except the first, which is wrong when it can be
  await page.evaluate((gs) => { const p = window.player; gs.forEach((g, i) => { const keys = Object.keys(g.opts); const wrong = keys.find((k) => k !== g.right); p.state[g.beat] = Object.assign(p.state[g.beat] || {}, { guess: i === 0 && wrong ? wrong : g.right }); }); p.goTo(p.beats.length - 1); }, d.guesses || []);
  try { await page.waitForFunction(() => { const s = document.getElementById('summary'); return s && !s.hidden; }, null, { timeout: 20000 }); } catch (e) { note(`${where}: the summary did not open at the end`); await c.close(); continue; }
  if (checkAsks) {
    checkAsks = false;
    const asks = await page.evaluate(() => [...window.__choiceAsks]);
    const covered = new Set((d.guesses || []).map((g) => g.beat));
    const missing = asks.filter((id) => !covered.has(id));
    if (missing.length) note(`these beats ask a choice but have no guesses entry: ${missing.join(', ')}`);
    console.log(`choice questions found: ${asks.length} (${asks.join(', ')})`);
  }
  const anim = await page.evaluate(() => document.getElementById('summary').getAnimations({ subtree: true }).length);
  if (anim < 5) note(`${where}: the intro did not play (${anim} animations)`);
  await page.waitForTimeout(500); await page.screenshot({ path: join(out, `${name}-${mode}-intro.png`) });
  await page.evaluate(() => document.querySelector('.qs-body').click()); await page.waitForTimeout(200);
  for (const f of [0, 0.5, 1]) {
    await page.evaluate((f) => { const b = document.querySelector('.qs-body'); b.scrollTop = (b.scrollHeight - b.clientHeight) * f; }, f);
    const o = await page.evaluate(() => {
      const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && !e.closest('[hidden]') && e.offsetParent !== null; };
      const clip = (e) => { const r = e.getBoundingClientRect(), sc = e.closest('.qs-body'); if (!sc) return r; const q = sc.getBoundingClientRect(); return { left: Math.max(r.left, q.left), right: Math.min(r.right, q.right), top: Math.max(r.top, q.top), bottom: Math.min(r.bottom, q.bottom) }; };
      const bs = [...document.querySelectorAll('#summary button, #summary a')].filter(vis), res = [];
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        if (bs[i].contains(bs[j]) || bs[j].contains(bs[i])) continue;
        const a = clip(bs[i]), b = clip(bs[j]);
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) res.push(`${bs[i].className}|${bs[j].className}`);
      }
      const clipped = [...document.querySelectorAll('#summary .qs-key, #summary .qs-keep li, #summary .qs-card b')].filter((e) => e.scrollWidth > e.clientWidth + 2).map((e) => e.textContent.slice(0, 30));
      const box = document.querySelector('.qs-body').getBoundingClientRect();
      for (const c of document.querySelectorAll('#summary .qs-ledger td, #summary .qs-next')) { const r = c.getBoundingClientRect(); if (r.width && (r.right > box.right - 8 + 0.5 || c.scrollWidth > c.clientWidth + 1)) clipped.push(c.textContent.trim().slice(0, 30)); }
      return { res, clipped };
    });
    for (const x of o.res) note(`${where} (scrolled ${f}): buttons overlap: ${x}`);
    for (const x of o.clipped) note(`${where}: text cut off: "${x}"`);
    if (!(await noHScroll(page))) note(`${where}: scrolls sideways`);
    if (f !== 0.5) await page.screenshot({ path: join(out, `${name}-${mode}-${f ? 'end' : 'top'}.png`) });
  }
  for (const e of errors) note(`${where}: console: ${e.slice(0, 200)}`);
  await c.close();
}
await browser.close();
if (problems.length) { console.log([...new Set(problems)].map((p) => 'problem: ' + p).join('\n')); console.log(`summary-check: ${new Set(problems).size} problems`); process.exit(1); }
console.log(`summary-check: ok (screenshots in ${out})`);
