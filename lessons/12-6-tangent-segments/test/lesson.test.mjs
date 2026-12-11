import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = join(here, '..', 'shared');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the quote is looked up by folder name; "../shared/src/ch6.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch12l6-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '12-6-tangent-segments');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 38;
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// the text as read on screen: KaTeX's hidden MathML copy is left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function keys(page, sel, key, n) {
  await page.locator(sel).first().focus();
  for (let i = 0; i < n; i++) await page.keyboard.press(key);
  await page.waitForTimeout(150);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); }
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(150);
}
// the handle P walks through spots (world coordinates), starting where it sits
async function walk(page, spots) { for (let i = 1; i < spots.length; i++) await dragWorld(page, spots[i - 1], spots[i]); }
const SPOTS = {
  'drag-p': [[4.4, 0], [3.2, 2.4], [-1.8, 2.6], [2.8, -2.6]],
  'c10-drag': [[4.4, 0], [3.6, 2.2], [-2, 1.8], [1.2, -2.4]],
  'tan-drag': [[2.4, 1.68], [2.4, 0.6], [2.4, 2.4], [2.4, 1.2]],
};
async function explore(page, id) {
  if (!SPOTS[id]) throw new Error(`no explore for ${id}`);
  return walk(page, SPOTS[id]);
}
const OPT = { 'eclipse-guess': ['always', 'sym'], 'hl-guess': ['hl', 'sas'], 'c10-guess': ['semi', 'perp'], 'tan-guess': ['en', 'yn'], 'your-turn': ['p16', 'pcant'] };
async function answer(page, id, wrong) {
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}



test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `${b.id} twice`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'eclipse');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Tangent Segments');
  assert.equal(await page.title(), 'Tangent Segments');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess and explore', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const wrong of [false, true]) {
      const { ctx, page, errors } = await open(vp, '?mode=learn');
      const n = await page.evaluate(() => window.LESSON.beats.length);
      for (let i = 0; i < n; i++) {
        await goTo(page, i);
        const m = await settle(page);
        await page.waitForTimeout(150);
        const id = await page.evaluate(() => document.body.dataset.beatId);
        if (!wrong) assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
        if (m === 'asking') {
          await answer(page, id, wrong);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after (${wrong ? 'wrong' : 'right'}): ${await text(page, '#caption')}`);
        } else if (m === 'exploring') {
          if (wrong) continue;
          await explore(page, id);
          await page.waitForTimeout(300);
          if (await nextLocked(page)) await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true', null, { timeout: 10000 }).catch(() => {});
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});


test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['hl-guess', 'sas', /^S\.A\.S\. needs the angle between the two sides/], ['hl-guess', 'aa', /^A\.A\. gives the same shape, not the same size/],
    ['c10-guess', 'perp', /^On the bisector the angle changes/], ['c10-guess', 'line', /^On line OP the angle is flat or zero/],
    ['tan-guess', 'yn', /^YN is the hypotenuse/], ['tan-guess', 'one', /^Only YE is 1/],
    ['your-turn', 'pcant', /^It seems we need to know where B and C are, but we don’t/], ['your-turn', 'p24', /^24 counts an 8 three times/],
    ['eclipse-guess', 'sym', /^Lining up doesn’t matter/, 'eclipse-back'],
    ['eclipse-guess', 'never', /^They’re always equal/, 'eclipse-back']];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re, judged] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      // the hook's guess is held: it is judged near the end, in eclipse-back
      if (judged) { await goTo(page, await idx(page, judged)); await settle(page); await page.waitForTimeout(200); }
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the held guess: eclipse-guess says it is saved and reveals nothing; eclipse-back judges it', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'eclipse-guess')); await settle(page);
  await page.locator('[data-opt="always"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /^Saved\. Your guess waits in its box/);
  await goTo(page, await idx(page, 'eclipse-back')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /^Right: equal for every point outside every circle/);
  assert.ok(await page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting “can’t be found” gets its own explanation and a red cross; 16 gets a check; the next beats show p = AD + AE = 8 + 8 = 16', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="pcant"]').click();
  await finishGuess(page);
  assert.equal(await text(page, '#caption'), 'It seems we need to know where B and C are, but we don’t: equal tangent segments let the sides trade lengths. Here’s how.');
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return screen(page); };
  assert.match(await at('your-turn-why'), /p\s*=\s*AB\s*\+\s*BD\s*\+\s*CE\s*\+\s*CA/);
  assert.match(await at('your-turn-sum'), /p\s*=\s*AD\s*\+\s*AE/);
  const t = await at('your-turn-16');
  assert.match(t, /p\s*=\s*8\s*\+\s*8\s*=\s*16/);
  assert.match(t, /perimeter\s*=\s*16\.00/, 'the live perimeter reads 16.00 after F slides');
  assert.match(await text(page, '#caption'), /We never needed to know where B and C are/);
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="p16"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 16, wherever BC touches/);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers on screen: EA = EC = 8.03, EB = ED = 2.21; tan Y = EN/1 = EN', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const vals = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop().replace(/∘/g, '°')]; })));
  await goTo(page, await idx(page, 'tan-tmt')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /tan\s*Y\s*=\s*(EN\s*1|1\s*EN)\W*=\s*EN/);
  await goTo(page, await idx(page, 'eclipse-back')); await settle(page); await page.waitForTimeout(300);
  const v = await vals();
  assert.deepEqual([v.ea, v.ec, v.eb, v.ed], ['8.03', '8.03', '2.21', '2.21']);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the drags: PA = PB wherever P goes, EN = tan Y wherever N goes, and Continue waits for three spots', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const vals = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop().replace(/∘/g, '°')]; })));
  await goTo(page, await idx(page, 'drag-p')); assert.equal(await settle(page), 'exploring');
  let v = await vals();
  assert.equal(v.pa, '3.92'); assert.equal(v.pb, '3.92');
  await walk(page, SPOTS['drag-p'].slice(0, 3));
  await page.waitForTimeout(300);
  v = await vals();
  assert.equal(v.pa, v.pb); assert.notEqual(v.pa, '3.92');
  assert.equal(await nextLocked(page), true, 'two spots keep Continue locked');
  await walk(page, SPOTS['drag-p'].slice(2));
  await page.waitForTimeout(400);
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /^PA and PB match everywhere/);
  await goTo(page, await idx(page, 'tan-drag')); assert.equal(await settle(page), 'exploring');
  v = await vals();
  assert.deepEqual([v.deg, v.en, v.tan], ['35°', '0.700', '0.700']);
  await walk(page, SPOTS['tan-drag']);
  await page.waitForTimeout(400);
  v = await vals();
  assert.equal(v.en, v.tan); assert.equal(v.en, '0.500');
  assert.equal(await nextLocked(page), false);
  await goTo(page, await idx(page, 'c10-drag')); assert.equal(await settle(page), 'exploring');
  await walk(page, SPOTS['c10-drag']);
  await page.waitForTimeout(400);
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, need before idea before the step, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['quote', 'eclipse', 'shadow', 'partial', 'tangent-segs', 'eclipse-guess', 'simplest', 'tseg-need', 'tseg-idea', 'tseg-radii', 'hl-guess', 'tseg-do',
    'tseg-card', 'drag-p', 'c9-need', 'c9-idea', 'c9-why', 'c9-do', 'c10-need', 'c10-guess', 'c10-mid', 'c10-do', 'c10-join', 'c10-why', 'c10-tangent', 'c10-drag',
    'two-meanings', 'en-tangent', 'tan-guess', 'tan-tmt', 'tan-drag', 'your-turn', 'your-turn-why', 'your-turn-sum', 'your-turn-16', 'eclipse-back', 'takeaway', 'teaser'];
  assert.deepEqual(ids, order);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre|labelled/i);
  for (const s of ['tangent segment', 'external point', 'Tangent Segments Theorem', 'Tangent Radius Theorem', 'Converse of the Tangent Radius Theorem', 'Semicircle Corollary', 'HL']) assert.ok(all.includes(s), `names ${s}`);
  // each new word is defined in the beat where it first appears
  assert.match(g['tangent-segs'].learn, /\*tangent segments\*/);
  assert.match(g.simplest.learn, /\*external point\*/);
  // the proof's idea is a question before the radii are drawn
  assert.match(g['tseg-idea'].learn, /\?/);
  assert.doesNotMatch(g['tseg-idea'].learn, /Tangent Radius Theorem/);
  assert.doesNotMatch(g['tseg-idea'].learn, /radius|radii|line from the center/, 'the idea beat does not name its answer');
  // exactly one your-turn beat; this lesson takes nothing back, so no confession
  assert.equal(ids.filter((id) => id === 'your-turn').length, 1);
  assert.doesNotMatch(all, /I have to confess/);
  await ctx.close();
});

test('a takeaway beat states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('eclipse-back'));
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /From a point outside a circle, the two tangent segments are equal/);
  assert.match(t, /perpendicular to radius OP at P/);
  assert.match(t, /circle with diameter OP crosses circle O at the points of contact/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
