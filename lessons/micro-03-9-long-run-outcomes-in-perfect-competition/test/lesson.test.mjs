import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const NAME = 'micro-03-9-long-run-outcomes-in-perfect-competition';
// the quote is looked up by folder name, so the temporary build folder is named like the lesson; its scripts are reached
// through a symlinked src and a copy of the config whose kit path points at the real kit
const tmp = join(mkdtempSync(join(tmpdir(), 'micro9-')), NAME);
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(tmp, '..', 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null, scripts: cfg.scripts.filter((s) => !/summary/.test(s)) }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 30;
const ORDER = ['quote', 'demand-up', 'hook-guess', 'run-lengths', 'one-farm-supply', 'hundred-guess', 'industry-supply', 'market-eq', 'firm-profit', 'entry-guess',
  'shift-guess', 'stop-guess', 'stepper', 'lr-eq', 'firm-shrinks', 'back-to-hook', 'demand-shift', 'entry-again', 'lrs', 'resolve', 'flatter', 'cost-slopes',
  'same-mc', 'min-atc', 'efficient', 'grapes', 'your-turn', 'your-turn-why', 'takeaway', 'teaser'];
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(250); };
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
// KaTeX writes its text twice (a hidden MathML copy) and pads words with zero-width marks; read what a person reads
const caption = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\u200b\u2060]/g, '').replace(/\s+/g, ' ').trim(); });
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await labels(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
async function tapWorld(page, a) {
  const p = await page.evaluate((x) => window.scene.cam.toScreen(x), a);
  await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(200);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await at(o.page, id);
  await pickOpt(o.page, opt);
  return o;
}
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  assert.deepEqual(beats.map((b) => b.id), ORDER);
  for (const b of beats) {
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Long-Run Outcomes in Perfect Competition');
  assert.equal(await page.title(), 'Long-Run Outcomes in Perfect Competition');
  await ctx.close();
});

// the course book's name, its authors, its publisher and its numbering, built from character codes so no plain text names them
const code = (...n) => String.fromCharCode(...n);
const FORBIDDEN = new RegExp([code(107, 114, 117, 103, 109, 97, 110), code(119, 101, 108, 108, 115), code(109, 97, 114, 103, 97, 114, 101, 116, 32, 114, 97, 121),
  code(97, 110, 100, 101, 114, 115, 111, 110), code(119, 111, 114, 116, 104, 32, 112, 117, 98), '\\bb' + code(102, 119) + '\\b',
  'exercise \\d', 'page \\d', 'module \\d', 'figure \\d+\\.\\d', 'table \\d+\\.\\d', 'section \\d', code(115, 101, 108, 101, 110, 97)].join('|'), 'i');
test('no visible text names the book, its authors or a figure, module or exercise number', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, FORBIDDEN);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), FORBIDDEN, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (let i = 0; i < ORDER.length; i++) {
      await goTo(page, i); await settle(page); await page.waitForTimeout(150);
      const id = ORDER[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      // the phone is the tight one (three lines): every pick is tried there; the laptop is checked before each guess
      if (vp === PHONE && await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt))]);
        for (const o of opts) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${o}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the held guess: the pick is saved at hook-guess and judged in resolve with its own words', async () => {
  for (const [opt, re] of [['back', /^Right: the price leaps to \$18 at first, but new farms bring it back to \$14/], ['stays', /^Not quite: the jump to \$18 draws new farms in/], ['higher', /^Not quite: profit draws new farms in/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-guess', opt);
    assert.match(await caption(page), /^Saved\. We'll watch the market adjust, and check your guess at the end/);
    await at(page, 'resolve');
    assert.match(await caption(page), re);
    assert.ok((await lines(page, '#caption')) <= 2, `resolve after ${opt} wraps`);
    assert.equal(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('hundred, entry and shift guesses: each pick has its own words', async () => {
  const cases = [['hundred-guess', 'q500', /^Right: each farm grows 5 bushels at \$18, so 100 farms grow 100 × 5 = 500/], ['hundred-guess', 'q5', /^5 bushels is one farm's crop/], ['hundred-guess', 'q1800', /^\$18 is the price, not a number of bushels/],
    ['entry-guess', 'enter', /^Right: free entry/], ['entry-guess', 'keep', /^Nothing stops newcomers/], ['entry-guess', 'leave', /^Farms leave when they lose money/],
    ['shift-guess', 'right', /^Right: more farms grow more bushels at every price, so S shifts right/], ['shift-guess', 'left', /^More farms means more bushels at each price/], ['shift-guess', 'none', /^S is drawn for a fixed number of farms/]];
  for (const [id, opt, re] of cases) {
    const { ctx, page, errors } = await guessWith(LAPTOP, id, opt);
    assert.match(await caption(page), re, `${id} ${opt}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('stop-guess: $14 is right, $10 is the shut-down price, any other price explains', async () => {
  for (const [to, re] of [[3.5, /^Right: entry stops at \$14, the bottom of ATC/], [2.5, /^\$10 is the shut-down price/], [4.0, /^Entry goes on while there's profit/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await at(page, 'stop-guess');
    assert.equal(await nextLocked(page), true);
    await dragWorld(page, [0, 4.5], [0, to]);
    assert.equal(await nextLocked(page), false);
    await finishGuess(page);
    assert.match(await caption(page), re, `drag to ${to}`);
    await hasL(page, '$14');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the stepper: 500, about 750 and 1,000 bushels at $18, $16 and $14; Continue waits for both stages', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'stepper');
  assert.equal(await nextLocked(page), true);
  let t = await bodyText(page);
  assert.ok(/farms=100/.test(t) && /\$18/.test(t) && /500/.test(t), t);
  assert.equal(await page.locator('[data-step="1"]').getAttribute('aria-disabled'), 'false');
  await page.locator('[data-step="1"]').click();
  await page.waitForTimeout(2600);
  t = await bodyText(page);
  assert.ok(/farms=167/.test(t) && /\$16/.test(t) && /750/.test(t) && /profit=\$8\b/.test(t), t);
  assert.equal(await nextLocked(page), true);
  await page.locator('[data-step="1"]').click();
  await page.waitForTimeout(2600);
  t = await bodyText(page);
  assert.ok(/farms=250/.test(t) && /\$14/.test(t) && /1,000/.test(t) && /profit=\$0\b/.test(t), t);
  assert.equal(await nextLocked(page), false);
  assert.match(await caption(page), /^At 167 farms the price is \$16 and profit shrinks to \$8/);
  assert.equal(await page.locator('[data-step="1"]').getAttribute('aria-disabled'), 'true');
  await page.locator('[data-step="-1"]').click();
  await page.waitForTimeout(2600);
  assert.match(await bodyText(page), /farms=167/);
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: same is right; lower gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'lower');
  assert.match(await caption(a.page), /^It does fall at first\. Next beat: why it doesn't stay down\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await at(a.page, 'your-turn-why');
  assert.match(await caption(a.page), /^Lower is tempting: the price does drop at first/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'higher');
  assert.match(await caption(b.page), /^Less demand doesn't push the price up/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'same');
  assert.match(await caption(page), /^Right: the price dips, farms lose money, some leave/);
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: the beats, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const all = JSON.stringify(await page.evaluate(() => window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|behaviour/i);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  assert.equal(ORDER[ORDER.indexOf('takeaway') + 1], 'teaser');
  await at(page, 'takeaway');
  const t = (await bodyText(page)).replace(/[\s\u200b\u2060]+/g, ' ');
  for (const s of ['industry supply is their supply curves added up', 'zero economic profit', 'flat at']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

// the gold supply overlay (the two fat lines on the farm panel) is cleared when the price line comes in, and stays gone
const goldFat = (page) => page.evaluate(() => window.scene.mobs.filter((m) => m.style && m.style.width === 6 && /^#f0ac5f$/i.test(m.style.stroke || '') && m.style.opacity > 0.01).length);
test('the gold supply overlay is gone from the farm panel from the profit beat on, and a replay matches', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'one-farm-supply');
  assert.ok((await goldFat(page)) >= 2, 'overlay shown while it is taught');
  await at(page, 'firm-profit');
  assert.equal(await goldFat(page), 0, 'overlay still on at firm-profit');
  await at(page, 'cost-slopes');
  assert.equal(await goldFat(page), 0, 'overlay back later');
  await at(page, 'one-farm-supply');
  await at(page, 'firm-profit');
  assert.equal(await goldFat(page), 0, 'replay differs');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the AP terms and the long-run supply name are in the captions, the takeaway and the guide', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const norm = (t) => t.replace(/[\s​⁠]+/g, ' ');
  await at(page, 'min-atc'); assert.match(norm(await caption(page)), /productively efficient: P = lowest ATC/);
  await at(page, 'efficient'); assert.match(norm(await caption(page)), /allocatively efficient: P = MC/);
  await at(page, 'lr-eq'); assert.match(norm(await caption(page)), /zero economic profit/);
  await at(page, 'lrs');
  assert.match(norm(await caption(page)), /That's the long-run industry supply curve, LRS\.$/);
  const learn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'lrs').guide.learn);
  assert.equal(norm(await caption(page)), norm(learn.replace(/\$\\char"24 /g, '\u0001').replace(/\$/g, '').replace(/\u0001/g, '$')));
  await at(page, 'takeaway');
  const t = norm(await bodyText(page));
  assert.ok(t.includes('productively efficient') && t.includes('allocatively efficient'));
  assert.deepEqual(errors, []);
  await ctx.close();
});
