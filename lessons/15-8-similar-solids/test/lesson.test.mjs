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
// the quote is looked up by folder name; "../shared/src/ch15.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch15l8-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '15-8-similar-solids');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 35;
// the book guard: the author's names are built from char codes, so this file never spells them out
const NAMES = [[106, 97, 99, 111, 98, 115], [104, 97, 114, 111, 108, 100]].map((c) => String.fromCharCode(...c));
const BOOK_RE = new RegExp(`${NAMES.join('|')}|exercise \\d`, 'i');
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// drag the element matching `from` onto the center of the element matching `to`, in 8 steps
async function dragSel(page, from, to) {
  const c = async (s) => { const r = await page.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const p = await c(from), q = await c(to);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
// the caption as read on screen: KaTeX's hidden MathML copy left out
const captionOf = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\u200b/g, '').trim(); });
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const readout = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, '').replace(/∘/g, '°'); }).join('|'));

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'gulliver');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Similar Solids');
  assert.equal(await page.title(), 'Similar Solids');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = BOOK_RE;
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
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
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt], [data-pick]')].map((e) => e.dataset.opt ? `[data-opt="${e.dataset.opt}"]` : `[data-pick="${e.dataset.pick}"]`));
        for (const sel of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(sel).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${sel}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});




// the arrows of a stepper: tap the right one
const more = async (page) => { await page.locator('[data-step="1"]').first().click(); await page.waitForTimeout(300); };

test('Gulliver\'s food: the held guess is saved, and the end gives 12³ = 1,728 and frames it', async () => {
  for (const [opt, re] of [['f1728', /^You picked 1,728, the emperor’s number\./], ['f12', /^The emperor ordered food for 1,728\./]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'food-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    assert.equal(await page.evaluate(() => document.querySelectorAll('[data-opt].revealed, [data-opt][data-right]').length), 0);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.match(await readout(page), /k3=1,728/);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    await goTo(page, await idx(page, 'resolve-fill')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), /^His body block holds 12 along, 12 across and 12 up: 1,728 copies/);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the boxes: k = 2; 8 copies of A fill B; (2l)(2w)(2h) becomes 8lwh; the wrong picks get their own reasons', async () => {
  const a = await guessWith(LAPTOP, 'double-q', 'c2');
  assert.match(await captionOf(a.page), /^Twice as long fits 2 copies along, but B is also twice as wide and twice as tall/);
  await goTo(a.page, await idx(a.page, 'ratio-k')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /k=2/);
  await goTo(a.page, await idx(a.page, 'double')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /A:V=lwh/);
  assert.match(await captionOf(a.page), /Box Volume Postulate/);
  await goTo(a.page, await idx(a.page, 'double-b')); await settle(a.page); await a.page.waitForTimeout(300);
  const t = await readout(a.page);
  assert.match(t, /A:V=lwh/);
  assert.match(t, /B:V=8lwh/);
  assert.match(t, /8=23/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'cyl-q', 'yes');
  assert.match(await captionOf(b.page), /^Shrink the wide one to the thin one’s radius and it is far too short/);
  await b.ctx.close();
});

test('grow: k = 2 shows 8 copies; Continue opens only after k = 3 and k = 4, which hold 27 and 64', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'grow')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /copiesofA=2⋅2⋅2=8/);
  assert.equal(await nextLocked(page), true);
  await more(page);
  assert.match(await readout(page), /copiesofA=3⋅3⋅3=27/);
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /k = 3: seen\s+·\s+k = 4: not yet/);
  await more(page);
  assert.match(await readout(page), /copiesofA=4⋅4⋅4=64/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /Always k3, so B has k3 times A’s volume/);
  await goTo(page, await idx(page, 'vol-thm')); await settle(page); await page.waitForTimeout(200);
  assert.ok((await bodyText(page)).includes('Similar Solids Volume Theorem'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('surface areas: 4 times for k = 2 (8 gets its own reason); 4(2lw + 2wh + 2lh); k² faces as B grows', async () => {
  const a = await guessWith(LAPTOP, 'area-q', 'a8');
  assert.match(await captionOf(a.page), /^8 is for volume, with three dimensions/);
  await goTo(a.page, await idx(a.page, 'area-net')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await captionOf(a.page), /^Laid flat, all six faces show at once/);
  let t = await readout(a.page);
  assert.match(t, /A:2lw\+2wh\+2lh/);
  assert.ok(t.split('|').includes('A') && t.split('|').includes('B'), 'the names A and B stay under the nets');
  await goTo(a.page, await idx(a.page, 'area-b')); await settle(a.page); await a.page.waitForTimeout(300);
  t = await readout(a.page);
  assert.match(t, /B:2⋅4lw\+2⋅4wh\+2⋅4lh/);
  await goTo(a.page, await idx(a.page, 'area-factor')); await settle(a.page); await a.page.waitForTimeout(300);
  t = await readout(a.page);
  assert.match(t, /B:4\(2lw\+2wh\+2lh\)/);
  assert.match(t, /4=22/);
  await a.ctx.close();
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'area-grow')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /=2⋅2=4/);
  assert.equal(await nextLocked(page), true);
  await more(page); await more(page);
  assert.match(await readout(page), /=4⋅4=16/);
  assert.equal(await nextLocked(page), false);
  await goTo(page, await idx(page, 'area-thm')); await settle(page); await page.waitForTimeout(200);
  assert.ok((await bodyText(page)).includes('Similar Solids Area Theorem'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the suit takes 12² = 144 times the cloth; 1,728 gets its own reason', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'suit-q', 'c1728');
  assert.match(await captionOf(page), /^1,728 is 123, for volume\. Cloth covers surface area/);
  assert.match(await readout(page), /k2=144/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the bones: 3² = 9 times as strong, 3³ = 27 times as heavy; the small skeleton copes better', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'heavy-q', 'same');
  assert.match(await captionOf(page), /^Strength grows 9 times, but weight 27 times/);
  const t = await readout(page);
  assert.match(t, /strength:k2=9/);
  assert.match(t, /weight:k3=27/);
  assert.match(await bodyText(page), /strength\s9,\sweight\s27/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: “the large can” gets its own explanation and a red cross; the colossal can is right; 1.5³ = 3.375 against 3', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'large');
  assert.match(await captionOf(a.page), /^The price triples while the height grows only 1\.5 times\. But food fills a volume: 1\.53=3\.375/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'colossal');
  assert.match(await captionOf(page), /^Yes\. k=12÷8=1\.5, so the colossal can holds 1\.53=3\.375 times the food/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^The trap: the height grows only 1\.5 times/);
  const t = await readout(page);
  assert.match(t, /k=12÷8=1\.5/);
  assert.match(t, /food:k3=3\.375/);
  assert.match(t, /price:72÷24=3/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, one your turn, no confession, US spelling, and a takeaway just before the teaser', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['gulliver', 'food-q', 'same-shape', 'cyl-q', 'similar-def', 'ratio-k', 'faces-sim', 'cones-sim', 'cones-not', 'double-need', 'double-q', 'double',
    'double-b', 'grow', 'vol-thm', 'suit-need', 'area-q', 'area-net', 'area-b', 'area-factor', 'area-grow', 'area-thm', 'suit-q', 'bones', 'bones-strength', 'heavy', 'heavy-q', 'cans',
    'your-turn', 'your-turn-why', 'resolve', 'resolve-fill', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => [b.id, b.guide.learn || '']));
  assert.deepEqual(g.filter(([, l]) => /your turn/i.test(l)).map(([id]) => id), ['your-turn']);
  assert.deepEqual(g.filter(([, l]) => /I have to confess/.test(l)), []);
  const all = JSON.stringify(await page.evaluate(() => window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap it\.|tap one of the three boxes|grows by|go by/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  const i = ids.indexOf('takeaway');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['Similar solids have the same shape', 'Similar Solids Area Theorem', 'Similar Solids Volume Theorem']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /great circles/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
