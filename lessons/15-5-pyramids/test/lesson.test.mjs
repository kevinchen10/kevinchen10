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
const base = mkdtempSync(join(tmpdir(), 'ch15l5-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '15-5-pyramids');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 35;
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
  assert.equal(beats[1].id, 'pyramid');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Pyramids');
  assert.equal(await page.title(), 'Pyramids');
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


test('the Great Pyramid: the held guess is saved, and the end judges one third and the space ⅔Bh', async () => {
  for (const [opt, re] of [['third', /^You said one third, and it is\. The box holds Bh, and by the Pyramid Volume Theorem the pyramid holds/], ['half', /^The pyramid fills one third of the box\. The box holds Bh/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'box-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    const t = await readout(page);
    assert.match(t, /box:V=Bh/);
    assert.match(t, /pyramid:V=31Bh/);
    await goTo(page, await idx(page, 'resolve-space')); await settle(page); await page.waitForTimeout(300);
    assert.match(await readout(page), /space=32Bh/);
    assert.match(await captionOf(page), /twice as much as the pyramid itself/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the parts: lateral faces are triangles, and the pentagonal pyramid has 5 + 5 = 10 edges', async () => {
  const a = await guessWith(LAPTOP, 'faces-q', 'para');
  assert.match(await captionOf(a.page), /^That’s a prism’s lateral face\. Here each one is a side of the base joined to the single point P: a triangle/);
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'edges-q', 'e15');
  assert.match(await captionOf(page), /^15 belongs to a pentagonal prism, which has a top base too\. This pyramid has 5 around its base and 5 up to P: 10/);
  const t = await readout(page);
  for (let k = 1; k <= 10; k++) assert.ok(t.split('|').includes(String(k)), `edge count ${k} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
  const b = await guessWith(LAPTOP, 'center-q', 'side');
  assert.match(await captionOf(b.page), /^Then the lateral edges near that side would be shorter than the rest\. With all of them equal, it lands at the center O/);
  await b.ctx.close();
});

test('the prism: three pyramids P-JKL, P-KLM and L-PMN; V = Bh becomes V = ⅓Bh', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'cut-q', 'p2');
  assert.match(await captionOf(page), /^Cut off P\u2011JKL and the rest is a pyramid on the four-sided face KLNM\. The plane through P, L and M splits it into P\u2011KLM and L\u2011PMN: three/);
  const t = await readout(page);
  for (const s of ['P-JKL', 'P-KLM', 'L-PMN']) assert.ok(t.includes(s), `${s} in ${t}`);
  await goTo(page, await idx(page, 'third')); await settle(page); await page.waitForTimeout(300);
  const u = await readout(page);
  assert.match(u, /3equalpyramids/);
  assert.match(u, /V=31Bh/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the lean: the cross section keeps its area 2.25 and V stays 12; Continue opens only after P moves far', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'lean')); await settle(page); await page.waitForTimeout(300);
  const r = async () => { const t = await readout(page); return { t, x: /crosssection.sarea=([\d.]+)/.exec(t)?.[1] }; };
  const r0 = await r();
  for (const s of ['B=9', 'h=4']) assert.ok(r0.t.includes(s), `${s} in ${r0.t}`);
  assert.ok(!/V=/.test(r0.t), `no V row before the drag: ${r0.t}`);
  assert.equal(r0.x, '2.25');
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="P"]', '[data-spot="center"]');
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /lean it far: not yet/);
  await dragSel(page, '[data-handle="P"]', '[data-spot="far"]');
  const r1 = await r();
  assert.equal(r1.x, '2.25');
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^Leaning slides each cross section sideways but keeps its area\. By Cavalieri’s Principle, the volume stays 31Bh=12/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the regular pyramid on 16 by 16: V = 1,280, PE = 17, lateral area 544', async () => {
  const a = await guessWith(LAPTOP, 'example', 'v3840');
  assert.match(await captionOf(a.page), /^256⋅15=3,840 is the box with the same base and height\. The pyramid holds a third of it: 1,280/);
  assert.match(await readout(a.page), /V=31⋅256⋅15=1,280/);
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'slant-q', 's23');
  assert.match(await captionOf(page), /^15 \+ 8 adds the legs\. △POE is a right triangle, so PE2=152\+82=289 and PE = 17/);
  const t = await readout(page);
  assert.match(t, /PE2=152\+82=289/);
  assert.match(t, /PE=17/);
  await goTo(page, await idx(page, 'lateral-area')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /4⋅21⋅16⋅17/);
  assert.match(await captionOf(page), /each is a triangle 16 wide and 17 high, so each has area ½ · 16 · 17\./);
  await goTo(page, await idx(page, 'lateral-total')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /4⋅136=544/);
  assert.match(await captionOf(page), /½ · 16 · 17 = 136, so the four together make 4 · 136 = 544: the lateral area/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: 72 gets its own explanation and a red cross; 36 is right; the height is 3, not 6', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'v72');
  assert.match(await captionOf(a.page), /^31⋅36⋅6 takes the cube’s edge as the height\. The pyramids’ vertices meet at the center, only 3 above each base: 36/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'v36');
  assert.match(await captionOf(page), /^Yes\. The cube holds 63=216, shared by six pyramids: 36/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^72 is tempting: the cube is 6 tall\. But the pyramids’ vertices meet at the cube’s center, halfway up/);
  const t = await readout(page);
  assert.match(t, /V=31⋅36⋅3=36/);
  assert.match(t, /216÷6=36/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, the cards with their names, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['pyramid', 'box-q', 'shapes', 'setup', 'recipe', 'pyr-def', 'base', 'lat-edges', 'faces-q', 'edges-q', 'alt-def', 'oblique-alt', 'regular',
    'center-q', 'vol-need', 'pjkl', 'idea', 'prism-idea', 'cut-q', 'equal', 'third', 'thm', 'lean', 'example', 'face-height', 'slant-q', 'lateral-area',
    'lateral-total', 'your-turn', 'your-turn-why', 'resolve', 'resolve-space', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['pyr-def', 'Pyramid (definition)'], ['alt-def', 'Altitude of a pyramid (definition)'], ['regular', 'Regular pyramid (definition)'],
    ['thm', 'Pyramid Volume Theorem']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser points to cones', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve-space');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['A pyramid: every point of a polygonal region', 'A regular pyramid has a regular polygon', 'Pyramid Volume Theorem']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /cone/);
  assert.match(await captionOf(page), /René Magritte/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
