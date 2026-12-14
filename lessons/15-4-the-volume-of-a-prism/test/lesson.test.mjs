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
const base = mkdtempSync(join(tmpdir(), 'ch15l4-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '15-4-the-volume-of-a-prism');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 32;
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
const captionOf = (page) => text(page, '#caption');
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
  assert.equal(beats[1].id, 'booth');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Volume of a Prism');
  assert.equal(await page.title(), 'The Volume of a Prism');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = /\x6aacobs|\x68arold|exercise \d/i;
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

test('the booth: the held guess is saved, the booth fills with 63 cubes, and the end judges 63 ÷ 22 ≈ 2.86', async () => {
  for (const [opt, re] of [['lt3', /^You said fewer than 3, and that’s right\. The booth holds 63 cubic feet, and 63 ÷ 22 is about 2\.86/], ['nine', /^The booth holds 63 cubic feet, and 63 ÷ 22 is about 2\.86: each of the 22 got fewer than 3 cubic feet/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'share-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    const t = await readout(page);
    assert.match(t, /63÷22≈2\.86/);
    assert.match(t, /V=63ft3/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await guessWith(LAPTOP, 'fill-q', 'c21');
  assert.match(await captionOf(page), /^3 · 7 = 21 fills only one slice, a wall 3 cubes wide and 7 high/);
  assert.match(await readout(page), /63cubes/);
  await goTo(page, await idx(page, 'layers')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /V=3⋅3⋅7=63/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the box 20 by 10 by 15 cm: 2 whole 10-cm cubes, V = 3,000, and V = lwh becomes V = Bh', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'not-whole')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /20 by 10 by 15 cm/);
  assert.match(await bodyText(page), /2 whole cubes/);
  const r0 = await readout(page);
  for (const s of ['20cm', '10cm', '15cm']) assert.ok(r0.includes(s), `${s} in ${r0}`);
  await goTo(page, await idx(page, 'box-calc')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /V=20⋅10⋅15=3,000/);
  assert.doesNotMatch(JSON.stringify(await page.evaluate(() => window.LESSON.beats.map((b) => b.guide))), /2\.5 by 2 by 1\.5|7\.5/);
  await goTo(page, await idx(page, 'bh')); await settle(page); await page.waitForTimeout(300);
  const t = await readout(page);
  assert.match(t, /B=lw/);
  assert.match(t, /V=Bh/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the altitude: the leaning lateral edge gets its own reason with 5.59; the altitude is 5', async () => {
  const pickSeg = async (seg) => {
    const o = await open(LAPTOP, '?mode=learn');
    await goTo(o.page, await idx(o.page, 'alt-q')); await settle(o.page);
    await o.page.locator(`[data-pick="${seg}"]`).first().click(); await finishGuess(o.page);
    return o;
  };
  const a = await pickSeg('edge');
  assert.match(await captionOf(a.page), /^That lateral edge leans, so it is longer than the height: about 5\.59/);
  const t = await readout(a.page);
  assert.match(t, /≈5\.59/);
  assert.match(t, /≈5\.22/);
  await a.ctx.close();
  const b = await pickSeg('alt');
  assert.match(await captionOf(b.page), /^Yes\. It stands straight up .* It is 5 long\./);
  await b.ctx.close();
});

test('the deck: B = 12, h = 5, V = 60 stay put; Continue opens only after leaning and straightening', async () => {
  const a = await guessWith(LAPTOP, 'push-q', 'less');
  assert.match(await captionOf(a.page), /^It may look smaller, but no card shrinks/);
  assert.match(await readout(a.page), /V=12⋅5=60/);
  await a.ctx.close();
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'push')); await settle(page); await page.waitForTimeout(300);
  const r0 = await readout(page);
  for (const s of ['B=12', 'h=5', 'V=60', 'topcardslid=0']) assert.ok(r0.includes(s), `${s} in ${r0}`);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="shear"]', '[data-spot="lean"]');
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /lean: done · straight: not yet/);
  assert.match(await readout(page), /topcardslid=1\.5/);
  await dragSel(page, '[data-handle="shear"]', '[data-spot="straight"]');
  const r1 = await readout(page);
  for (const s of ['B=12', 'h=5', 'V=60']) assert.ok(r1.includes(s), `${s} in ${r1}`);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^Leaning or straight, the deck has the same cards, the same base and the same height/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the cutting plane: both cross sections read 9 at every height; Continue opens after low and high', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'slide-plane')); await settle(page); await page.waitForTimeout(300);
  const r = async () => { const t = await readout(page); return [/leftcrosssection=([\d.]+)/.exec(t)?.[1], /rightcrosssection=([\d.]+)/.exec(t)?.[1]]; };
  assert.deepEqual(await r(), ['9', '9']);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="cut"]', '[data-spot="low"]');
  assert.deepEqual(await r(), ['9', '9']);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="cut"]', '[data-spot="high"]');
  assert.deepEqual(await r(), ['9', '9']);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^At every height the two cross sections have the same area, though one is a square and the other a triangle/);
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await guessWith(LAPTOP, 'cav-q', 'cant');
  assert.match(await captionOf(b.page), /^We can, with the deck’s idea/);
  await b.ctx.close();
  // the pair comes as the exercise gives it: no measurements, and no worked volume
  const c = await open(LAPTOP, '?mode=learn');
  const all = await c.page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /45|B = 9|area 9|legs 3 and 6/);
  for (const id of ['cav-need', 'cross-section']) {
    await goTo(c.page, await idx(c.page, id)); await settle(c.page); await c.page.waitForTimeout(300);
    assert.doesNotMatch(await readout(c.page), /B=9|(^|\|)9($|\|)/);
  }
  assert.match(await captionOf(c.page), /bases in one plane|parallel to the bases/);
  await goTo(c.page, await idx(c.page, 'box-match')); await settle(c.page); await c.page.waitForTimeout(300);
  const t = await readout(c.page);
  assert.doesNotMatch(t, /45|9⋅5/);
  assert.match(t, /V=Bh/);
  assert.match(await captionOf(c.page), /Cavalieri’s Principle the leaning prism holds/);
  assert.deepEqual(c.errors, []);
  await c.ctx.close();
});

test('your turn: 144 gets its own explanation and a red cross; 1,728 is right; the layers make 144 · 12 = 1,728', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'i144');
  assert.match(await captionOf(a.page), /^144 counts the squares on one face: square inches\. The cube holds 12 layers of 144 small cubes: 1,728 cubic inches/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'i1728');
  assert.match(await captionOf(page), /^Yes\. 12 · 12 = 144/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^144 is tempting because a square foot holds 144 square inches/);
  const t = await readout(page);
  assert.match(t, /12⋅12=144/);
  assert.match(t, /V=144⋅12=1,728/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, the cards with their names, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['booth', 'unit-cube', 'volume', 'share-q', 'fill-q', 'layers', 'not-whole', 'box-post', 'box-calc', 'bh', 'oblique-need', 'alt-q', 'alt-def',
    'alt-out', 'deck', 'push-q', 'push', 'cav-need', 'cross-section', 'slide-plane', 'cav-q', 'cav-card', 'every-prism', 'box-match', 'prism-card', 'cube-vol', 'your-turn',
    'your-turn-why', 'resolve', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['box-post', 'Box Volume Postulate'], ['alt-def', 'Altitude of a prism (definition)'], ['cav-card', 'Cavalieri’s Principle'],
    ['prism-card', 'Prism Volume Postulate'], ['cube-vol', 'Cube Volume Corollary']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser has the pyramid', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['Volume counts unit cubes', 'Cavalieri’s Principle', 'Every prism, upright or leaning']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /Great Pyramid/);
  assert.match(await bodyText(page), /Great Pyramid/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
