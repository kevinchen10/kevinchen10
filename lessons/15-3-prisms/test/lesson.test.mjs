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
const base = mkdtempSync(join(tmpdir(), 'ch15l3-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '15-3-prisms');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 37;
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
  assert.equal(beats[1].id, 'postpile');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Prisms');
  assert.equal(await page.title(), 'Prisms');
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

test('the column: the held guess is saved, then judged at the end with 18 edges', async () => {
  for (const [opt, re] of [['e18', /^You said 18, and it is 18\. The column is a right hexagonal prism: 6 edges around each base and 6 lateral edges/], ['e12', /^It has 18\. The column is a right hexagonal prism/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'edges-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    assert.match(await bodyText(page), /\b18\b/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the slide: a copy of R on top gets its own reason; the leaning prism is oblique and pentagonal, not hexagonal', async () => {
  const a = await guessWith(LAPTOP, 'slide-q', 'copy');
  assert.match(await captionOf(a.page), /does arrive on top as a copy, but every point traces a segment on the way/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'name-q', 'obl6');
  assert.match(await captionOf(b.page), /count a base’s sides: five, not six\. An oblique pentagonal prism/);
  await b.ctx.close();
  const c = await guessWith(LAPTOP, 'lateral-q', 'rect');
  assert.match(await captionOf(c.page), /^Upright, yes; leaning, its corners aren’t right angles/);
  await c.ctx.close();
});

test('tilt: R and the top face both read 6.09; Continue opens only after ℓ stands upright and leans again', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'tilt')); await settle(page); await page.waitForTimeout(300);
  const r0 = await readout(page);
  assert.match(r0, /areaofR=6\.09/);
  assert.match(r0, /topface=6\.09/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="top"]', '[data-spot="upright"]');
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /upright: done · leaning again: not yet/);
  await dragSel(page, '[data-handle="top"]', '[data-spot="lean"]');
  assert.match(await readout(page), /topface=6\.09/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^However .* leans, the top face is .* slid along .*: the same shape as .*, and the same area\./);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the label and the pattern: a hexagon label is explained; the pattern folds into a right hexagonal prism; total 6s² + 3s²√3 ≈ 11.2 s²', async () => {
  const a = await guessWith(LAPTOP, 'label-q', 'hex');
  assert.match(await captionOf(a.page), /^The hexagons are the box’s bases, and the label doesn’t cover them/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'fold-q', 'cube');
  assert.match(await captionOf(b.page), /^A cube has six square faces and nothing else/);
  await b.ctx.close();
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'total-sum')); await settle(page); await page.waitForTimeout(400);
  assert.match(await captionOf(page), /is 3, so the total area is .*about 11\.2 times the area/);
  const t = await readout(page);
  assert.match(t, /lateralarea=6s2/);
  assert.match(t, /onebase=23s2​?√?3|onebase=2\s*3s2/);
  assert.match(t, /totalarea=6s2\+3s23/);
  assert.match(t, /≈11\.2s2/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: 4 is Ollie’s answer and gets its own explanation and a red cross; 5 is right; the four triangles follow', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'f4');
  assert.match(await captionOf(a.page), /^That’s Ollie’s answer\. A prism needs 2 bases, and triangle bases give 3 lateral faces: 2 \+ 3 = 5\. Alice is right/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'f5');
  assert.match(await captionOf(page), /^Yes, 5\./);
  assert.ok(!(await red(page)), 'no red on a right pick');
  assert.match(await bodyText(page), /5\s+faces/);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^Ollie’s 4 counts only one base\. Four triangles can close a solid/);
  assert.match(await bodyText(page), /4\s+faces/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, the cards with their names, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  const order = ['postpile', 'edges-q', 'column', 'par-edges', 'need', 'setup', 'slide-q', 'line-l', 'recipe', 'prism-def', 'tilt', 'bases', 'lateral-q',
    'lateral-faces', 'lateral-edges', 'right-oblique', 'name-q', 'column-name', 'cube-prism', 'matches', 'label-q', 'lateral-def', 'pattern', 'fold-q',
    'lat-area', 'hex-how', 'hex-split', 'hex-area', 'hex-simplify', 'total', 'total-sum', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];
  for (let i = 1; i < order.length; i++) before(order[i - 1], order[i]);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['prism-def', 'Prism (definition)'], ['lateral-def', 'Lateral area, total area (definitions)']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser has the booth', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['A prism is a polygonal region slid along a line', 'lateral faces are parallelograms', 'Total area']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /22 people into a telephone booth/);
  assert.match(await bodyText(page), /22 people\?/);
  assert.match(await bodyText(page), /telephone booth|phone booth/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
