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
// the lesson builds in a temp folder named like it (the quote is looked up by folder name); ../shared/src/micro.js is kept reachable
const tmpRoot = mkdtempSync(join(tmpdir(), 'micro38-'));
const tmp = join(tmpRoot, 'micro-03-8-graphing-perfect-competition');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(tmpRoot, 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const ORDER = ['quote', 'price-drop', 'hook-guess', 'at-18', 'height', 'total-guess', 'rect', 'rect-formula', 'at-10', 'loss-guess', 'loss-rect', 'drag-profit',
  'break-even', 'below-14', 'fixed-stays', 'variable-goes', 'close-guess', 'avc-curve', 'shutdown-drag', 'shutdown-card', 'exactly-10', 'resolve', 'confess', 'sunk',
  'supply-guess', 'supply-curve', 'parks', 'exit', 'entry', 'two-prices', 'your-turn', 'your-turn-why', 'takeaway', 'teaser'];
const BEATS = ORDER.length;
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 90000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(200);
}
const world = (page, p) => page.evaluate((x) => window.scene.cam.toScreen(x), p);
async function dragWorld(page, a, b) {
  const [p, q] = [await world(page, a), await world(page, b)];
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
async function tapWorld(page, a) { const p = await world(page, a); await page.mouse.click(p[0], p[1]); }
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await at(o.page, id);
  await pickOpt(o.page, opt);
  return o;
}
const captionOf = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​\u2060]+/g, ' ').replace(/ ([,.;:])/g, '$1').trim(); });
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
// every KaTeX label and HUD cell on stage as plain text without spaces
const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML + document.getElementById('world').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.deepEqual(beats.map((b) => b.id), ORDER);
  assert.equal(beats.length, 34);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Graphing Perfect Competition');
  assert.equal(await page.title(), 'Graphing Perfect Competition');
  await ctx.close();
});

// the book, its authors and its numbering are built from character codes, never spelled in plain text
const FORBIDDEN = new RegExp([[107, 114, 117, 103, 109, 97, 110], [109, 97, 114, 103, 97, 114, 101, 116, 32, 114, 97, 121], [114, 111, 98, 105, 110, 32, 119, 101, 108, 108, 115],
  [119, 111, 114, 116, 104, 32, 112, 117, 98], [98, 102, 119]].map((c) => String.fromCharCode(...c)).join('|') + '|module \\d|table \\d|figure \\d|exercise \\d|section \\d|page \\d', 'i');

test('no visible text names the book, its authors or its numbering, and nothing errors', async () => {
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
    const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    for (let i = 0; i < ids.length; i++) {
      await goTo(page, i); await settle(page); await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        for (const o of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id}/${o} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('first-timer order: one confession, no vague directions, US spelling, no slashes for "per"', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 1);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|favour|programme/i);
  assert.doesNotMatch(all, /\/case|\/bushel|\/pie/);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[ids.length - 1], 'teaser');
  await at(page, 'takeaway');
  const t = await bodyText(page);
  for (const s of ['(P', 'Break-even price', 'Shut-down price', 'supply curve']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});


test('the opening guess is held and judged in resolve, whichever way it was answered', async () => {
  for (const pick of ['grow', 'shut']) {
    const o = await guessWith(LAPTOP, 'hook-guess', pick);
    assert.match(await captionOf(o.page), /Saved/);
    await goTo(o.page, await idx(o.page, 'resolve')); await settle(o.page); await o.page.waitForTimeout(1200);
    assert.match(await bodyText(o.page), /Keep growing, even at a loss/);
    assert.match(await captionOf(o.page), /loses \$8.*\$14/);
    assert.deepEqual(o.errors, []);
    await o.ctx.close();
  }
});

test('total-guess: every pick explains the $18, and the profit rectangle then shows $18.00', async () => {
  for (const [opt, re] of [['t18', /5 × \$3\.60 = \$18.*\$90.*\$72/], ['t360', /\$3\.60 is the profit on one bushel.*5 × \$3\.60 = \$18/], ['t90', /\$90 is total revenue.*\$72.*\$18/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'total-guess', opt);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'rect');
  await o.page.waitForTimeout(800);
  await hasL(o.page, '$18.00');
  await o.ctx.close();
});

test('loss-guess: every pick explains the $14 loss, and the loss rectangle shows -$14.00', async () => {
  for (const [opt, re] of [['l14', /^Right.*\$4\.67 on each of 3 bushels.*\$30.*\$44/], ['l467', /\$4\.67 is the loss on one bushel/], ['l12', /\$14 is ATC's lowest point.*3 bushels.*\$14\.67/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'loss-guess', opt);
    assert.match(await captionOf(page), re);
    assert.equal(await red(page), false, 'no red without markWrong');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'loss-rect');
  await o.page.waitForTimeout(800);
  await hasL(o.page, '−$14.00');
  await o.ctx.close();
});

// the price handle sits on the dollar axis at world x = 0; the world height of a price is P / 4
const yOf = (p) => p / 4;
test('drag-profit: Continue stays locked until the learner has released in each zone; the counter fills', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'drag-profit');
  assert.ok(await nextLocked(o.page));
  assert.match(await bodyText(o.page), /profit ○ +break-even ○ +loss ○/);
  await dragWorld(o.page, [0, yOf(10)], [0, yOf(18)]);
  assert.match(await bodyText(o.page), /profit ● +break-even ○ +loss ○/);
  assert.ok(await nextLocked(o.page));
  await dragWorld(o.page, [0, yOf(18)], [0, yOf(14)]);
  assert.match(await bodyText(o.page), /profit ● +break-even ● +loss ○/);
  assert.ok(await nextLocked(o.page));
  await dragWorld(o.page, [0, yOf(14)], [0, yOf(12)]);
  assert.equal(await nextLocked(o.page), false);
  await o.page.waitForTimeout(1500);
  assert.match(await captionOf(o.page), /vanishes at exactly \$14/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('close-guess: every pick says the $14 rent is still owed', async () => {
  for (const [opt, re] of [['m14', /^Right.*\$14 tractor rent is still due.*\$14/], ['zero', /\$14 rent is still owed.*\$14 loss, not zero/], ['m44', /\$44 is the total cost of growing 3 bushels.*\$14 loss/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'close-guess', opt);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('shutdown-drag: three zones unlock Continue, and the chip reads "the same" at $10', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'shutdown-drag');
  assert.ok(await nextLocked(o.page));
  assert.match(await bodyText(o.page), /grow better ○ +same ○ +shut better ○/);
  await dragWorld(o.page, [0, yOf(12)], [0, yOf(13)]);
  assert.ok(await nextLocked(o.page));
  await dragWorld(o.page, [0, yOf(13)], [0, yOf(10)]);
  await hasL(o.page, 'thesame');
  assert.ok(await nextLocked(o.page));
  await dragWorld(o.page, [0, yOf(10)], [0, yOf(8)]);
  assert.equal(await nextLocked(o.page), false);
  assert.match(await bodyText(o.page), /grow better ● +same ● +shut better ●/);
  await hasL(o.page, 'shuttingdown');
  await o.page.waitForTimeout(1500);
  assert.match(await captionOf(o.page), /Above \$10, growing loses less/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('exactly-10: growing and shutting down both lose $14', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'exactly-10');
  await o.page.waitForTimeout(900);
  assert.match(await captionOf(o.page), /\$44 − \$30 = \$14, the same as shutting down/);
  await hasL(o.page, '−$14.00');
  await hasL(o.page, 'thesame');
  await o.ctx.close();
});

test('supply-guess: every pick says output is MC from $10 up and zero below', async () => {
  for (const [opt, re] of [['mc-above', /^Right.*P = MC.*below \$10.*nothing/], ['mc-all', /Below \$10 the farm doesn't follow MC/], ['atc', /Output comes from P = MC, not from ATC/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'supply-guess', opt);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: produce now, exit later is right; shutting down now gets its own explanation; wrong picks get the red cross', async () => {
  for (const [opt, re] of [['pe', /^Right.*\$15,000.*\$10,000.*exits/], ['se', /Shutting down now loses more, not less\. Next beat: why closing isn't the escape it looks like\./],
    ['ps', /Producing now is right\. But a loss year after year is a reason to leave/], ['ss', /Shutting down loses the full \$15,000.*keeps owing it/]]) {
    const o = await guessWith(LAPTOP, 'your-turn', opt);
    assert.match(await captionOf(o.page), re);
    assert.equal(await red(o.page), opt !== 'pe');
    await o.ctx.close();
  }
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'your-turn-why');
  await o.page.waitForTimeout(1500);
  assert.match(await captionOf(o.page), /Shutting down still owes \$15,000\. Producing, revenue beats variable cost by \$5,000\. With only \$6,000 fixed, it should shut down\./);
  assert.match(await bodyText(o.page), /fixed.cost.were/);
  await hasL(o.page, '$5,000');
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});

test('the supply curve beat draws a gold S and the two prices card names both prices', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'supply-curve');
  await o.page.waitForTimeout(2500);
  await hasL(o.page, 'S');
  await at(o.page, 'two-prices');
  const t = await bodyText(o.page);
  for (const s of ['Two prices to know', 'lowest ATC', 'lowest AVC']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
});
